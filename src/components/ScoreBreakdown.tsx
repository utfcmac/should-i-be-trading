'use client';

import { CategoryScore, Decision } from '@/lib/types';

interface ScoreBreakdownProps {
  categories: Record<string, CategoryScore>;
  compositeScore: number;
  decision: Decision;
}

export default function ScoreBreakdown({ categories, compositeScore, decision }: ScoreBreakdownProps) {
  const entries = Object.values(categories).sort((a, b) => b.weight - a.weight);
  const scoreColor = (s: number) =>
    s >= 70 ? 'text-green-400' : s >= 40 ? 'text-amber-400' : 'text-red-400';
  const barColor = (s: number) =>
    s >= 70 ? 'bg-green-500' : s >= 40 ? 'bg-amber-500' : 'bg-red-500';
  const totalColor = compositeScore >= 80 ? 'text-green-400' : compositeScore >= 60 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0a0e17]">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
          Scoring Weights
        </span>
      </div>
      <div className="p-2.5 space-y-2 flex-1">
        {entries.map((cat) => (
          <div key={cat.label} className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-slate-500 w-[70px] flex-shrink-0">
              {cat.label}
            </span>
            <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${barColor(cat.score)}`}
                style={{ width: `${cat.score}%` }}
              />
            </div>
            <span className={`text-[10px] font-mono font-bold ${scoreColor(cat.score)} w-[20px] text-right`}>
              {cat.score}
            </span>
            <span className="text-[8px] font-mono text-slate-600 w-[28px] text-right">
              x{(cat.weight * 100).toFixed(0)}%
            </span>
          </div>
        ))}

        <div className="border-t border-slate-800 pt-2 mt-2 flex items-center justify-between">
          <span className="text-[10px] font-mono text-slate-400">TOTAL SCORE</span>
          <span className={`text-lg font-mono font-bold ${totalColor}`}>
            {compositeScore}/100
          </span>
        </div>

        {/* Legend */}
        <div className="space-y-0.5 pt-1">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-[8px] font-mono text-slate-600">80-100: YES (press risk)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span className="text-[8px] font-mono text-slate-600">60-79: CAUTION (selective)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <span className="text-[8px] font-mono text-slate-600">&lt;60: NO (preserve capital)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
