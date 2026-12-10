import type { NormalizedQuote } from '../types/finance';
import {
  calculatePeriodStats,
  formatCurrency,
  formatPercent,
} from '../utils/formatters';

interface SummaryCardProps {
  quote: NormalizedQuote;
}

export function SummaryCard({ quote }: SummaryCardProps) {
  const stats = calculatePeriodStats(quote);
  const trendClass = stats.isPositive ? 'trend-positive' : 'trend-negative';

  return (
    <article
      className="summary-card"
      data-testid={`summary-card-${quote.symbol}`}
      style={{ borderTopColor: quote.color }}
    >
      <div className="summary-card-header">
        <div>
          <span className="summary-region">{quote.region}</span>
          <h3 className="summary-name">{quote.name}</h3>
          <span className="summary-symbol">{quote.symbol}</span>
        </div>
        <span className={`summary-badge ${trendClass}`}>
          {formatPercent(quote.changePercent)}
        </span>
      </div>

      <div className="summary-price-row">
        <span className="summary-price">
          {formatCurrency(quote.price, quote.currency)}
        </span>
        <span className={`summary-change ${trendClass}`}>
          {quote.change >= 0 ? '+' : ''}
          {quote.change.toFixed(2)}
        </span>
      </div>

      <div className="summary-stats">
        <span>High: {formatCurrency(stats.high, quote.currency)}</span>
        <span>Low: {formatCurrency(stats.low, quote.currency)}</span>
      </div>
    </article>
  );
}
