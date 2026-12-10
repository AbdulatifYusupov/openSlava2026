import { useEffect, useState } from 'react';
import { TIME_RANGE_OPTIONS } from '../config/indices';
import { fetchIndices } from '../services/financeApi';
import type { NormalizedQuote, TimeRange } from '../types/finance';
import { CustomTickerSection } from './CustomTickerSection';
import { SummaryCard } from './SummaryCard';
import { TrendChart } from './TrendChart';

export function DashboardView() {
  const [range, setRange] = useState<TimeRange>('1d');
  const [quotes, setQuotes] = useState<NormalizedQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchIndices(range);
        if (active) {
          setQuotes(data.quotes);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load market data'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [range]);

  const activeRangeInfo =
    TIME_RANGE_OPTIONS.find((opt) => opt.value === range) ??
    TIME_RANGE_OPTIONS[0];

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Global Market Indices</h1>
          <p className="dashboard-subtitle">{activeRangeInfo.description}</p>
        </div>

        <nav className="range-tabs" aria-label="Dashboard Time Range">
          {TIME_RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`range-tab ${range === option.value ? 'active' : ''}`}
              aria-pressed={range === option.value}
              onClick={() => setRange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </nav>
      </header>

      {loading && (
        <div className="status-banner status-loading" role="status">
          Loading {activeRangeInfo.label.toLowerCase()} market data...
        </div>
      )}

      {error && (
        <div className="status-banner status-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <section
            className="summary-grid"
            aria-label={`${activeRangeInfo.label} Index Summaries`}
          >
            {quotes.map((quote) => (
              <SummaryCard key={quote.symbol} quote={quote} />
            ))}
          </section>

          <TrendChart
            quotes={quotes}
            range={range}
            title={`${activeRangeInfo.label} Comparison`}
            mode="percent"
          />
        </>
      )}

      <CustomTickerSection range={range} />
    </div>
  );
}
