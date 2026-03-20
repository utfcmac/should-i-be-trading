export const INDEX_SYMBOLS = ['SPY', 'QQQ', '^VIX', '^TNX', 'DX-Y.NYB'] as const;

export const SECTOR_ETFS = [
  { symbol: 'XLK', name: 'Technology' },
  { symbol: 'XLF', name: 'Financials' },
  { symbol: 'XLE', name: 'Energy' },
  { symbol: 'XLV', name: 'Health Care' },
  { symbol: 'XLI', name: 'Industrials' },
  { symbol: 'XLY', name: 'Cons. Disc.' },
  { symbol: 'XLP', name: 'Cons. Staples' },
  { symbol: 'XLU', name: 'Utilities' },
  { symbol: 'XLB', name: 'Materials' },
  { symbol: 'XLRE', name: 'Real Estate' },
  { symbol: 'XLC', name: 'Comm. Svcs.' },
] as const;

export const ALL_QUOTE_SYMBOLS = [
  ...INDEX_SYMBOLS,
  ...SECTOR_ETFS.map(s => s.symbol),
  'RSP', // Equal-weight S&P 500 for breadth comparison
] as const;

export const TICKER_DISPLAY = [
  { symbol: 'SPY', label: 'S&P 500' },
  { symbol: 'QQQ', label: 'NASDAQ' },
  { symbol: '^VIX', label: 'VIX' },
  { symbol: 'DX-Y.NYB', label: 'DXY' },
  { symbol: '^TNX', label: '10Y' },
  ...SECTOR_ETFS.map(s => ({ symbol: s.symbol, label: s.name })),
] as const;
