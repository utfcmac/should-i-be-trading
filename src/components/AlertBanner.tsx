'use client';

import { MarketEvent } from '@/lib/types';

interface AlertBannerProps {
  events: MarketEvent[];
}

export default function AlertBanner({ events }: AlertBannerProps) {
  const imminent = events.filter(e => e.daysUntil >= 0 && e.daysUntil <= 2);
  if (imminent.length === 0) return null;

  const isToday = imminent.some(e => e.daysUntil === 0);

  return (
    <div className={`${isToday ? 'bg-red-500/20 border-red-500/40' : 'bg-amber-500/15 border-amber-500/30'} border-b px-4 py-2 flex items-center gap-3`}>
      <span className={`text-xs ${isToday ? 'animate-pulse' : ''}`}>
        {isToday ? '🔴' : '⚠️'}
      </span>
      <div className="flex items-center gap-4 overflow-x-auto">
        {imminent.map((event, i) => (
          <span key={i} className={`text-[11px] font-mono whitespace-nowrap ${isToday ? 'text-red-300' : 'text-amber-300'}`}>
            {event.name}
            {event.daysUntil === 0 ? ' — TODAY' : ` — in ${event.daysUntil}d`}
            <span className="text-slate-500 ml-1">({event.date})</span>
          </span>
        ))}
      </div>
    </div>
  );
}
