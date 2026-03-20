'use client';

import { ExecutionWindowScore } from '@/lib/types';

interface ExecutionPanelProps {
  executionWindow: ExecutionWindowScore;
}

const interpColor = {
  bullish: 'text-green-400',
  bearish: 'text-red-400',
  neutral: 'text-amber-400',
};

const interpLabel: Record<string, string> = {
  bullish: 'Support',
  bearish: 'Failing',
  neutral: 'Mixed',
};

const interpLabelClass: Record<string, string> = {
  bullish: 'bg-green-500/15 text-green-400',
  bearish: 'bg-red-500/15 text-red-400',
  neutral: 'bg-amber-500/15 text-amber-400',
};

export default function ExecutionPanel({ executionWindow }: ExecutionPanelProps) {
  const scoreColor = executionWindow.score >= 70 ? 'text-green-400'
    : executionWindow.score >= 40 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0a0e17]">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
          Execution Window
        </span>
        <span className={`text-base font-mono font-bold ${scoreColor}`}>
          {executionWindow.score}
        </span>
      </div>
      <div className="p-2.5 space-y-2 flex-1">
        {executionWindow.signals.map((signal, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-slate-500">
              {signal.name}
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-mono font-medium ${interpColor[signal.interpretation]}`}>
                {signal.value}
              </span>
              <span className={`text-[8px] font-mono px-1 py-0.5 rounded ${interpLabelClass[signal.interpretation]}`}>
                {interpLabel[signal.interpretation]}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
