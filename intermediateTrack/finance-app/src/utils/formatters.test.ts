import { describe, expect, it } from 'vitest';
import type { NormalizedQuote } from '../types/finance';
import {
  calculatePeriodStats,
  formatCurrency,
  formatPercent,
  normalizeSeriesToPercent,
} from './formatters';

describe('formatters', () => {
  it('formats currency values cleanly', () => {
    expect(formatCurrency(1234.5, 'USD')).toBe('$1,234.50');
    expect(formatCurrency(Number.NaN, 'USD')).toBe('—');
  });

  it('formats percentage values with explicit sign', () => {
    expect(formatPercent(2.345)).toBe('+2.35%');
    expect(formatPercent(-1.2)).toBe('-1.20%');
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('normalizes a price series to percentage change from the first point', () => {
    const normalized = normalizeSeriesToPercent([
      { timestamp: 1, date: '2026-01-01T00:00:00.000Z', close: 100 },
      { timestamp: 2, date: '2026-01-02T00:00:00.000Z', close: 110 },
      { timestamp: 3, date: '2026-01-03T00:00:00.000Z', close: 95 },
    ]);

    expect(normalized.map((p) => p.value)).toEqual([0, 10, -5]);
  });

  it('calculates period high, low, and direction', () => {
    const quote: NormalizedQuote = {
      symbol: '^GDAXI',
      name: 'DAX',
      region: 'Germany',
      color: '#059669',
      currency: 'EUR',
      price: 19200,
      previousClose: 19000,
      change: 200,
      changePercent: 1.05,
      fetchedAt: '2026-01-03T00:00:00.000Z',
      points: [
        { timestamp: 1, date: '2026-01-01T00:00:00.000Z', close: 18950 },
        { timestamp: 2, date: '2026-01-02T00:00:00.000Z', close: 19300 },
        { timestamp: 3, date: '2026-01-03T00:00:00.000Z', close: 19200 },
      ],
    };

    expect(calculatePeriodStats(quote)).toEqual({
      high: 19300,
      low: 18950,
      isPositive: true,
    });
  });
});
