'use client';

import { Decision, CategoryScore } from '@/lib/types';

interface HeroPanelProps {
  decision: Decision;
  compositeScore: number;
  executionScore: number;
  categories: {
    volatility: CategoryScore;
    momentum: CategoryScore;
    trend: CategoryScore;
    breadth: CategoryScore;
    macro: CategoryScore;
  };
  mode: string;
}

const decisionColors = {
  YES: { bg: 'bg-green-500', text: 'text-green-400', border: 'border-green-500/30' },
  CAUTION: { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/30' },
  NO: { bg: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30' },
};

const positionLabel = {
  YES: { text: 'FULL', sub: 'Press risk' },
  CAUTION: { text: 'HALF', sub: 'A+ setups only' },
  NO: { text: 'MINIMAL', sub: 'Preserve capital' },
};

const categoryIcons: Record<string, string> = {
  Volatility: '⚡',
  Trend: '📈',
  Breadth: '📊',
  Momentum: '🚀',
  Macro: '🏛',
};

function MiniScore({ category }: { category: CategoryScore }) {
  const color = category.score >= 70 ? 'text-green-400' : category.score >= 40 ? 'text-amber-400' : 'text-red-400';
  const barColor = category.score >= 70 ? 'bg-green-500' : category.score >= 40 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="flex flex-col items-center gap-1 min-w-[80px]">
      <span className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
        <span>{categoryIcons[category.label] ?? ''}</span>
        {category.label}
      </span>
      <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${category.score}%` }} />
      </div>
      <span className={`text-xl font-mono font-bold ${color}`}>{category.score}</span>
    </div>
  );
}

export default function HeroPanel({ decision, compositeScore, categories, mode }: HeroPanelProps) {
  const dc = decisionColors[decision];
  const pos = positionLabel[decision];
  const scoreColor = compositeScore >= 80 ? '#00ff41' : compositeScore >= 60 ? '#ffbf00' : '#ff0040';

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progress = (compositeScore / 100) * circumference;

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Decision + Score */}
        <div className="flex items-center gap-5 flex-shrink-0">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest">Decision</span>
            <div className={`${dc.bg} px-5 py-1.5 rounded text-white font-mono font-black text-xl tracking-wider`}>
              {decision}
            </div>
            <span className="text-[9px] text-slate-600 capitalize">{mode} Trading</span>
          </div>

          <div className="relative">
            <svg width={90} height={90} className="-rotate-90">
              <circle cx={45} cy={45} r={radius} fill="none" stroke="#1e293b" strokeWidth={5} />
              <circle
                cx={45} cy={45} r={radius} fill="none"
                stroke={scoreColor} strokeWidth={5} strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-mono font-bold" style={{ color: scoreColor }}>{compositeScore}</span>
              <span className="text-[8px] text-slate-500">/ 100</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-16 w-px bg-slate-800 flex-shrink-0" />

        {/* Mini category scores */}
        <div className="flex items-center gap-4 flex-1 justify-center">
          <MiniScore category={categories.volatility} />
          <MiniScore category={categories.trend} />
          <MiniScore category={categories.breadth} />
          <MiniScore category={categories.momentum} />
          <MiniScore category={categories.macro} />
        </div>

        {/* Divider */}
        <div className="h-16 w-px bg-slate-800 flex-shrink-0" />

        {/* Position Size */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0 min-w-[100px]">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest">Position Size</span>
          <span className={`text-xl font-mono font-bold ${dc.text}`}>{pos.text}</span>
          <span className="text-[9px] text-slate-600">{pos.sub}</span>
        </div>
      </div>
    </div>
  );
}
