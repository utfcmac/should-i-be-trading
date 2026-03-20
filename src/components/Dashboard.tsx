'use client';

import { useState } from 'react';
import { TradingMode } from '@/lib/types';
import { useMarketData } from '@/hooks/useMarketData';
import TickerBar from './TickerBar';
import AlertBanner from './AlertBanner';
import HeroPanel from './HeroPanel';
import ModeToggle from './ModeToggle';
import GridPanel from './GridPanel';
import SectorHeatmap from './SectorHeatmap';
import ScoreBreakdown from './ScoreBreakdown';
import ExecutionPanel from './ExecutionPanel';
import TerminalText from './TerminalText';
import LoadingSkeleton from './LoadingSkeleton';

export default function Dashboard() {
  const [mode, setMode] = useState<TradingMode>('swing');
  const { data, error, isLoading, isRefreshing, refresh } = useMarketData(mode);

  if (isLoading) return <LoadingSkeleton />;

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 font-mono text-sm mb-4">
            Failed to load market data
          </p>
          <button
            onClick={refresh}
            className="px-4 py-2 bg-slate-800 text-slate-300 rounded font-mono text-sm hover:bg-slate-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { categories } = data;

  return (
    <div className="min-h-screen bg-[#0a0e17] text-white">
      {/* Top Bar */}
      <div className="bg-[#0d1117] border-b border-slate-800 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono font-bold text-slate-200 tracking-wide">
            SHOULD I BE TRADING?
          </span>
          <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider border-l border-slate-700 pl-3">
            Market Quality Terminal
          </span>
        </div>
        <div className="flex items-center gap-4">
          <ModeToggle mode={mode} onChange={setMode} />
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${data.marketOpen ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
            <span className="text-[10px] font-mono text-slate-400 uppercase">
              {data.marketOpen ? 'LIVE' : 'CLOSED'}
            </span>
          </div>
        </div>
      </div>

      {/* Ticker Bar */}
      <TickerBar
        tickers={data.tickers}
        marketOpen={data.marketOpen}
        isRefreshing={isRefreshing}
        lastUpdated={data.timestamp}
        onRefresh={refresh}
      />

      {/* Alert Banner */}
      <AlertBanner events={data.events} />

      <div className="max-w-[1400px] mx-auto px-4 py-4 space-y-4">
        {/* Hero Panel — horizontal decision + mini scores + position size */}
        <HeroPanel
          decision={data.decision}
          compositeScore={data.compositeScore}
          executionScore={data.executionWindow.score}
          categories={categories}
          mode={mode}
        />

        {/* 5-Column Detail Grid */}
        <div className="grid grid-cols-5 gap-3">
          <GridPanel category={categories.volatility} />
          <GridPanel category={categories.trend} />
          <GridPanel category={categories.breadth} />
          <GridPanel category={categories.momentum} />
          <GridPanel category={categories.macro} />
        </div>

        {/* 3-Column Bottom Row: Execution | Sectors | Scoring */}
        <div className="grid grid-cols-3 gap-3">
          <ExecutionPanel executionWindow={data.executionWindow} />
          <SectorHeatmap sectors={data.sectors} />
          <ScoreBreakdown
            categories={categories}
            compositeScore={data.compositeScore}
            decision={data.decision}
          />
        </div>

        {/* Terminal Analysis — full width */}
        <TerminalText
          analysis={data.analysis}
          timestamp={data.timestamp}
        />

        {/* Footer */}
        <div className="flex items-center justify-between py-3 border-t border-slate-800">
          <p className="text-[9px] font-mono text-slate-700">
            Data: Yahoo Finance (delayed) | Auto-refresh: 45s | Not financial advice
          </p>
        </div>
      </div>
    </div>
  );
}
