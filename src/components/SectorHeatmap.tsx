'use client';

import { SectorData } from '@/lib/types';

interface SectorHeatmapProps {
  sectors: SectorData[];
}

export default function SectorHeatmap({ sectors }: SectorHeatmapProps) {
  const sorted = [...sectors].sort((a, b) => b.changePercent - a.changePercent);
  const maxAbs = Math.max(...sorted.map(s => Math.abs(s.changePercent)), 1);

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0a0e17]">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
          Sector Performance
        </span>
      </div>
      <div className="p-2.5 space-y-1 flex-1 overflow-y-auto">
        {sorted.map((sector) => {
          const barWidth = Math.abs(sector.changePercent) / maxAbs * 100;
          const isPositive = sector.changePercent >= 0;
          const barColor = isPositive ? 'bg-green-500/40' : 'bg-red-500/40';
          const textColor = isPositive ? 'text-green-400' : 'text-red-400';

          return (
            <div key={sector.symbol} className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-slate-500 w-[72px] truncate flex-shrink-0">
                {sector.name}
              </span>
              <div className="flex-1 h-3.5 bg-slate-800/50 rounded-sm overflow-hidden relative">
                <div
                  className={`h-full ${barColor} rounded-sm transition-all duration-500`}
                  style={{ width: `${Math.max(barWidth, 2)}%` }}
                />
              </div>
              <span className={`text-[10px] font-mono font-medium ${textColor} w-[50px] text-right flex-shrink-0`}>
                {sector.changePercent >= 0 ? '+' : ''}{sector.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
