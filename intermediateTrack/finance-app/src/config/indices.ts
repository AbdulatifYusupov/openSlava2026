import type { IndexConfig, TimeRange } from '../types/finance';

export const DEFAULT_INDICES: IndexConfig[] = [
  {
    symbol: '^STOXX50E',
    name: 'Euro Stoxx 50',
    region: 'Europe',
    color: '#2563eb',
  },
  {
    symbol: '^GDAXI',
    name: 'DAX',
    region: 'Germany',
    color: '#059669',
  },
  {
    symbol: '^N225',
    name: 'Nikkei 225',
    region: 'Japan',
    color: '#dc2626',
  },
  {
    symbol: '^DJI',
    name: 'Dow Jones Industrial Average',
    region: 'United States',
    color: '#7c3aed',
  },
  {
    symbol: 'URTH',
    name: 'MSCI World',
    region: 'Global',
    color: '#d97706',
  },
];

export const TIME_RANGE_OPTIONS: Array<{
  value: TimeRange;
  label: string;
  description: string;
}> = [
  {
    value: '1d',
    label: 'Current Day',
    description: 'Intraday market summary across all five global indices',
  },
  {
    value: '7d',
    label: 'Last 7 Days',
    description: 'Short-term 7-day normalized trend comparison',
  },
  {
    value: '3mo',
    label: 'Last Quarter',
    description: 'Quarterly performance comparison over the past 3 months',
  },
];
