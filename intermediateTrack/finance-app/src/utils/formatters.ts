import type { NormalizedQuote, PricePoint } from '../types/finance';

/**
 * Formats a numeric price with currency symbol or code.
 */
export function formatCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) {
    return '—';
  }

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

/**
 * Formats a percentage change with an explicit + or - sign.
 */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) {
    return '0.00%';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Formats an ISO timestamp into a short readable label.
 */
export function formatShortDate(isoDate: string, includeTime = false): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  if (includeTime) {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Normalizes a price series to percentage change relative to the first point.
 * Useful for comparing indices with vastly different absolute price levels.
 */
export function normalizeSeriesToPercent(points: PricePoint[]): Array<{
  timestamp: number;
  date: string;
  value: number;
}> {
  if (points.length === 0) {
    return [];
  }

  const base = points[0].close;
  if (!Number.isFinite(base) || base === 0) {
    return points.map((p) => ({
      timestamp: p.timestamp,
      date: p.date,
      value: 0,
    }));
  }

  return points.map((p) => ({
    timestamp: p.timestamp,
    date: p.date,
    value: Number((((p.close - base) / base) * 100).toFixed(2)),
  }));
}

/**
 * Computes high, low, and spread statistics for a quote's points.
 */
export function calculatePeriodStats(quote: NormalizedQuote): {
  high: number;
  low: number;
  isPositive: boolean;
} {
  if (quote.points.length === 0) {
    return {
      high: quote.price,
      low: quote.price,
      isPositive: quote.change >= 0,
    };
  }

  const closes = quote.points.map((p) => p.close);
  return {
    high: Math.max(...closes),
    low: Math.min(...closes),
    isPositive: quote.change >= 0,
  };
}
