import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_INDICES } from '../config/indices';
import type { NormalizedQuote, TimeRange } from '../types/finance';
import { DashboardView } from './DashboardView';

function makeMockQuotes(range: TimeRange): NormalizedQuote[] {
  const multiplier = range === '1d' ? 1 : range === '7d' ? 1.02 : 1.08;
  return DEFAULT_INDICES.map((idx, i) => {
    const base = 1000 + i * 500;
    const price = Number((base * multiplier).toFixed(2));
    return {
      ...idx,
      currency: 'USD',
      price,
      previousClose: base,
      change: Number((price - base).toFixed(2)),
      changePercent: Number((((price - base) / base) * 100).toFixed(2)),
      fetchedAt: '2026-10-20T12:00:00.000Z',
      points: [
        { timestamp: 1760950000000, date: '2026-10-19T10:00:00.000Z', close: base },
        { timestamp: 1760960000000, date: '2026-10-20T10:00:00.000Z', close: price },
      ],
    };
  });
}

const server = setupServer(
  http.get('/api/indices', ({ request }) => {
    const url = new URL(request.url);
    const range = (url.searchParams.get('range') ?? '1d') as TimeRange;
    return HttpResponse.json({
      range,
      quotes: makeMockQuotes(range),
      errors: [],
      fetchedAt: '2026-10-20T12:00:00.000Z',
    });
  }),
  http.get('/api/quote/:symbol', ({ params, request }) => {
    const symbol = String(params.symbol).toUpperCase();
    const url = new URL(request.url);
    const range = (url.searchParams.get('range') ?? '1d') as TimeRange;

    if (symbol === 'INVALID') {
      return HttpResponse.json(
        { error: 'Symbol not found: INVALID' },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      range,
      quote: {
        symbol,
        name: `${symbol} Corp`,
        region: 'NASDAQ',
        color: '#0ea5e9',
        currency: 'USD',
        price: 225.5,
        previousClose: 220.0,
        change: 5.5,
        changePercent: 2.5,
        fetchedAt: '2026-10-20T12:00:00.000Z',
        points: [
          { timestamp: 1760950000000, date: '2026-10-19T10:00:00.000Z', close: 220.0 },
          { timestamp: 1760960000000, date: '2026-10-20T10:00:00.000Z', close: 225.5 },
        ],
      },
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('DashboardView', () => {
  it('renders all five indices and supports switching between views', async () => {
    const user = userEvent.setup();
    render(<DashboardView />);

    await waitFor(() => {
      expect(screen.getByTestId('summary-card-^STOXX50E')).toBeInTheDocument();
    });

    expect(screen.getByTestId('summary-card-^GDAXI')).toBeInTheDocument();
    expect(screen.getByTestId('summary-card-^N225')).toBeInTheDocument();
    expect(screen.getByTestId('summary-card-^DJI')).toBeInTheDocument();
    expect(screen.getByTestId('summary-card-URTH')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Last 7 Days' }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Last 7 Days Comparison' })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Last Quarter' }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Last Quarter Comparison' })
      ).toBeInTheDocument();
    });
  });

  it('loads a user-selected ticker chart and handles errors without breaking dashboard views', async () => {
    const user = userEvent.setup();
    render(<DashboardView />);

    await waitFor(() => {
      expect(screen.getByTestId('summary-card-^STOXX50E')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText('Enter ticker (e.g. AAPL)');
    await user.type(input, 'AAPL');
    await user.click(screen.getByRole('button', { name: 'Load Chart' }));

    await waitFor(() => {
      expect(screen.getByTestId('summary-card-AAPL')).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'AAPL Corp (AAPL)' })).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'INVALID');
    await user.click(screen.getByRole('button', { name: 'Load Chart' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Symbol not found: INVALID');
    });
    expect(screen.getByTestId('summary-card-^STOXX50E')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'MSFT' }));
    await waitFor(() => {
      expect(screen.getByTestId('summary-card-MSFT')).toBeInTheDocument();
    });
  });
});
