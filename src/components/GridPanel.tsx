'use client';

import { CategoryScore } from '@/lib/types';

interface GridPanelProps {
  category: CategoryScore;
}

const interpColor = {
  bullish: 'text-green-400',
  bearish: 'text-red-400',
  neutral: 'text-amber-400',
};

const interpLabel = {
  bullish: 'bg-green-500/15 text-green-400',
  bearish: 'bg-red-500/15 text-red-400',
  neutral: 'bg-amber-500/15 text-amber-400',
};

export default function GridPanel({ category }: GridPanelProps) {
  const scoreColor = category.score >= 70 ? 'text-green-400' : category.score >= 40 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0a0e17]">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
          {category.label}
        </span>
        <span className={`text-base font-mono font-bold ${scoreColor}`}>
          {category.score}
        </span>
      </div>

      {/* Signals */}
      <div className="p-2.5 space-y-1.5 flex-1">
        {category.signals.map((signal, i) => (
          <div key={i} className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-mono text-slate-500 leading-tight">
              {signal.name}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className={`text-[10px] font-mono font-medium ${interpColor[signal.interpretation]}`}>
                {signal.value}
              </span>
              {typeof signal.value === 'string' && (
                <span className={`text-[8px] font-mono px-1 py-0.5 rounded ${interpLabel[signal.interpretation]}`}>
                  {signal.interpretation === 'bullish' ? 'Healthy' : signal.interpretation === 'bearish' ? 'Weak' : 'Neutral'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
