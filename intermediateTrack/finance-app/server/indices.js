export const DEFAULT_INDICES = [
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

export const RANGE_CONFIG = {
  '1d': { yahooRange: '1d', interval: '15m', label: 'Current Day' },
  '7d': { yahooRange: '7d', interval: '1h', label: 'Last 7 Days' },
  '3mo': { yahooRange: '3mo', interval: '1d', label: 'Last Quarter' },
};
