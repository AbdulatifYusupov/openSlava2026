import { useState, type FormEvent } from 'react';
import { fetchQuoteBySymbol } from '../services/financeApi';
import type { NormalizedQuote, TimeRange } from '../types/finance';
import { SummaryCard } from './SummaryCard';
import { TrendChart } from './TrendChart';

interface CustomTickerSectionProps {
  range: TimeRange;
}

const QUICK_TICKERS = ['AAPL', 'MSFT', '^GSPC'];

export function CustomTickerSection({ range }: CustomTickerSectionProps) {
  const [symbolInput, setSymbolInput] = useState('');
  const [customQuote, setCustomQuote] = useState<NormalizedQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSymbol = async (rawSymbol: string) => {
    const trimmed = rawSymbol.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a ticker symbol (e.g. AAPL, MSFT, ^GSPC).');
      return;
    }

    setSymbolInput(trimmed);
    setLoading(true);
    setError(null);

    try {
      const response = await fetchQuoteBySymbol(trimmed, range);
      setCustomQuote(response.quote);
    } catch (err) {
      setCustomQuote(null);
      setError(
        err instanceof Error
          ? err.message
          : `Failed to fetch quote for ${trimmed}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await loadSymbol(symbolInput);
  };

  return (
    <section
      className="custom-ticker-section"
      aria-label="User-Selected Ticker Chart"
    >
      <div className="custom-ticker-header">
        <div>
          <h2>Explore Any Ticker</h2>
          <p className="section-subtitle">
            Enter a stock or index symbol (e.g., AAPL, MSFT, ^GSPC) to view its
            chart alongside the main dashboard.
          </p>
          <div className="quick-tickers" aria-label="Quick ticker presets">
            {QUICK_TICKERS.map((ticker) => (
              <button
                key={ticker}
                type="button"
                className="quick-ticker-btn"
                disabled={loading}
                onClick={() => void loadSymbol(ticker)}
              >
                {ticker}
              </button>
            ))}
          </div>
        </div>

        <form className="ticker-form" onSubmit={handleSubmit}>
          <label htmlFor="ticker-input" className="sr-only">
            Ticker symbol
          </label>
          <input
            id="ticker-input"
            type="text"
            value={symbolInput}
            onChange={(e) => setSymbolInput(e.target.value)}
            placeholder="Enter ticker (e.g. AAPL)"
            className="ticker-input"
            disabled={loading}
          />
          <button type="submit" className="ticker-submit" disabled={loading}>
            {loading ? 'Loading...' : 'Load Chart'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="status-banner status-loading" role="status">
          Loading quote for {symbolInput.trim().toUpperCase()}...
        </div>
      )}

      {error && (
        <div className="status-banner status-error" role="alert">
          {error}
        </div>
      )}

      {customQuote && !loading && (
        <div className="custom-ticker-result">
          <SummaryCard quote={customQuote} />
          <TrendChart
            quotes={[customQuote]}
            range={range}
            title={`${customQuote.name} (${customQuote.symbol})`}
            mode="absolute"
          />
        </div>
      )}
    </section>
  );
}
