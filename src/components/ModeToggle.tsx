'use client';

import { TradingMode } from '@/lib/types';

interface ModeToggleProps {
  mode: TradingMode;
  onChange: (mode: TradingMode) => void;
}

export default function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="inline-flex rounded-md border border-slate-700 bg-[#0a0e17] overflow-hidden">
      <button
        onClick={() => onChange('swing')}
        className={`px-4 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
          mode === 'swing'
            ? 'bg-blue-600/80 text-white'
            : 'text-slate-500 hover:text-slate-300'
        }`}
      >
        Swing
      </button>
      <button
        onClick={() => onChange('day')}
        className={`px-4 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors border-l border-slate-700 ${
          mode === 'day'
            ? 'bg-blue-600/80 text-white'
            : 'text-slate-500 hover:text-slate-300'
        }`}
      >
        Day
      </button>
    </div>
  );
}
