export type TradingMode = 'swing' | 'day';
export type Decision = 'YES' | 'CAUTION' | 'NO';
export type Interpretation = 'bullish' | 'bearish' | 'neutral';
export type Direction = '↑' | '↓' | '→';

export interface Signal {
  name: string;
  value: number | string;
  interpretation: Interpretation;
  direction: Direction;
}

export interface CategoryScore {
  score: number;
  weight: number;
  weightedScore: number;
  label: string;
  signals: Signal[];
}

export interface TickerQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface SectorData {
  symbol: string;
  name: string;
  changePercent: number;
  price: number;
}

export interface MarketEvent {
  name: string;
  date: string;
  daysUntil: number;
  type: 'FOMC' | 'CPI' | 'NFP' | 'OTHER';
}

export interface ExecutionWindowScore {
  score: number;
  signals: Signal[];
}

export interface MarketSnapshot {
  timestamp: number;
  mode: TradingMode;
  decision: Decision;
  compositeScore: number;
  executionWindow: ExecutionWindowScore;
  categories: {
    volatility: CategoryScore;
    momentum: CategoryScore;
    trend: CategoryScore;
    breadth: CategoryScore;
    macro: CategoryScore;
  };
  tickers: TickerQuote[];
  sectors: SectorData[];
  events: MarketEvent[];
  analysis: string;
  marketOpen: boolean;
}
