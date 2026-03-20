'use client';

import { TickerQuote } from '@/lib/types';

interface TickerBarProps {
  tickers: TickerQuote[];
  marketOpen: boolean;
  isRefreshing: boolean;
  lastUpdated: number;
  onRefresh: () => void;
}

function formatTimeAgo(ts: number): string {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.floor(seconds / 60)}m ago`;
}

const DISPLAY_LABELS: Record<string, string> = {
  'SPY': 'SPY',
  'QQQ': 'QQQ',
  '^VIX': 'VIX',
  '^TNX': 'TNX',
  'DX-Y.NYB': 'DXY',
};

export default function TickerBar({ tickers, isRefreshing, lastUpdated, onRefresh }: TickerBarProps) {
  const tickerItems = [...tickers, ...tickers];

  return (
    <div className="bg-[#080c14] border-b border-slate-800/50 overflow-hidden relative">
      <div className="flex items-center">
        {/* Refresh + timestamp */}
        <div className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 border-r border-slate-800/50 bg-[#080c14] z-10">
          <button
            onClick={onRefresh}
            className="text-slate-600 hover:text-slate-400 transition-colors"
            title="Refresh"
          >
            <svg className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <span className="text-[9px] font-mono text-slate-600">
            {isRefreshing ? 'updating' : formatTimeAgo(lastUpdated)}
          </span>
        </div>

        {/* Scrolling tickers */}
        <div className="overflow-hidden flex-1">
          <div className="flex animate-scroll hover:pause-animation whitespace-nowrap py-1.5">
            {tickerItems.map((t, i) => {
              const label = DISPLAY_LABELS[t.symbol] || t.symbol;
              return (
                <div key={`${t.symbol}-${i}`} className="flex items-center gap-1.5 px-3 flex-shrink-0">
                  <span className="text-[10px] font-mono text-slate-500 font-medium">{label}</span>
                  <span className="text-[10px] font-mono text-slate-300">{t.price.toFixed(2)}</span>
                  <span className={`text-[10px] font-mono ${t.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {t.changePercent >= 0 ? '+' : ''}{t.changePercent.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
