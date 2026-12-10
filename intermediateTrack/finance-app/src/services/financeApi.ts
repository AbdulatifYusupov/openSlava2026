import type {
  DashboardIndicesResponse,
  SingleQuoteResponse,
  TimeRange,
} from '../types/finance';

const API_BASE = '/api';

/**
 * Fetches normalized quotes for all configured indices from the server proxy.
 */
export async function fetchIndices(
  range: TimeRange
): Promise<DashboardIndicesResponse> {
  const response = await fetch(`${API_BASE}/indices?range=${encodeURIComponent(range)}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to load market indices (${response.status})`);
  }

  return data as DashboardIndicesResponse;
}

/**
 * Fetches a single user-selected ticker symbol from the server proxy.
 */
export async function fetchQuoteBySymbol(
  symbol: string,
  range: TimeRange
): Promise<SingleQuoteResponse> {
  const cleanSymbol = symbol.trim().toUpperCase();
  if (!cleanSymbol) {
    throw new Error('Please enter a valid stock or index ticker symbol.');
  }

  const response = await fetch(
    `${API_BASE}/quote/${encodeURIComponent(cleanSymbol)}?range=${encodeURIComponent(range)}`
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || `Unable to fetch quote for "${cleanSymbol}" (${response.status})`
    );
  }

  return data as SingleQuoteResponse;
}
