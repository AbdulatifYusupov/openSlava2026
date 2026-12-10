export type TimeRange = '1d' | '7d' | '3mo';

export interface IndexConfig {
  symbol: string;
  name: string;
  region: string;
  color: string;
}

export interface PricePoint {
  timestamp: number;
  date: string;
  close: number;
}

export interface NormalizedQuote {
  symbol: string;
  name: string;
  region: string;
  color: string;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  points: PricePoint[];
  fetchedAt: string;
}

export interface DashboardIndicesResponse {
  range: TimeRange;
  quotes: NormalizedQuote[];
  errors: Array<{ symbol: string; message: string }>;
  fetchedAt: string;
}

export interface SingleQuoteResponse {
  range: TimeRange;
  quote: NormalizedQuote;
}
