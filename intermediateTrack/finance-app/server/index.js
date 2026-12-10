import express from 'express';
import cors from 'cors';
import { DEFAULT_INDICES, RANGE_CONFIG } from './indices.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

/**
 * Fetches and normalizes chart data from Yahoo Finance for a single symbol.
 */
async function fetchYahooChart(symbol, rangeKey = '1d', metaOverride = {}) {
  const config = RANGE_CONFIG[rangeKey] ?? RANGE_CONFIG['1d'];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=${config.yahooRange}&interval=${config.interval}`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; OpenSlavaFinanceDashboard/1.0)',
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Yahoo Finance returned HTTP ${response.status} for ${symbol}`);
  }

  const payload = await response.json();
  const result = payload?.chart?.result?.[0];
  const apiError = payload?.chart?.error;

  if (apiError) {
    throw new Error(apiError.description || `Symbol not found: ${symbol}`);
  }

  if (!result || !result.meta) {
    throw new Error(`No chart data available for ${symbol}`);
  }

  const meta = result.meta;
  const timestamps = result.timestamp ?? [];
  const closes = result.indicators?.quote?.[0]?.close ?? [];

  const points = [];
  for (let i = 0; i < timestamps.length; i += 1) {
    const close = closes[i];
    if (typeof close === 'number' && Number.isFinite(close)) {
      const tsMs = timestamps[i] * 1000;
      points.push({
        timestamp: tsMs,
        date: new Date(tsMs).toISOString(),
        close: Number(close.toFixed(2)),
      });
    }
  }

  const latestClose =
    typeof meta.regularMarketPrice === 'number'
      ? meta.regularMarketPrice
      : points[points.length - 1]?.close ?? 0;

  const basePrice =
    rangeKey === '1d'
      ? meta.chartPreviousClose ?? meta.previousClose ?? points[0]?.close ?? latestClose
      : points[0]?.close ?? meta.chartPreviousClose ?? latestClose;

  const change = Number((latestClose - basePrice).toFixed(2));
  const changePercent =
    basePrice > 0 ? Number(((change / basePrice) * 100).toFixed(2)) : 0;

  return {
    symbol: meta.symbol || symbol,
    name: metaOverride.name || meta.shortName || meta.longName || symbol,
    region: metaOverride.region || meta.exchangeName || 'Market',
    color: metaOverride.color || '#0ea5e9',
    currency: meta.currency || 'USD',
    price: Number(latestClose.toFixed(2)),
    previousClose: Number(basePrice.toFixed(2)),
    change,
    changePercent,
    points,
    fetchedAt: new Date().toISOString(),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'finance-proxy' });
});

app.get('/api/indices', async (req, res) => {
  const range = typeof req.query.range === 'string' ? req.query.range : '1d';
  if (!RANGE_CONFIG[range]) {
    res.status(400).json({ error: `Unsupported range: ${range}. Use 1d, 7d, or 3mo.` });
    return;
  }

  try {
    const results = await Promise.allSettled(
      DEFAULT_INDICES.map((index) => fetchYahooChart(index.symbol, range, index))
    );

    const quotes = [];
    const errors = [];

    results.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        quotes.push(result.value);
      } else {
        errors.push({
          symbol: DEFAULT_INDICES[idx].symbol,
          message: result.reason?.message || 'Failed to fetch quote',
        });
      }
    });

    if (quotes.length === 0) {
      res.status(502).json({
        error: 'Unable to fetch data from Yahoo Finance for any configured index.',
        details: errors,
      });
      return;
    }

    res.json({
      range,
      quotes,
      errors,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
});

app.get('/api/quote/:symbol', async (req, res) => {
  const symbol = req.params.symbol?.trim().toUpperCase();
  const range = typeof req.query.range === 'string' ? req.query.range : '1d';

  if (!symbol) {
    res.status(400).json({ error: 'Ticker symbol is required.' });
    return;
  }

  if (!RANGE_CONFIG[range]) {
    res.status(400).json({ error: `Unsupported range: ${range}. Use 1d, 7d, or 3mo.` });
    return;
  }

  try {
    const quote = await fetchYahooChart(symbol, range);
    res.json({ range, quote });
  } catch (err) {
    const message = err instanceof Error ? err.message : `Failed to fetch ${symbol}`;
    const status = message.toLowerCase().includes('not found') || message.includes('404') ? 404 : 502;
    res.status(status).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`Finance proxy server listening on http://localhost:${PORT}`);
});
