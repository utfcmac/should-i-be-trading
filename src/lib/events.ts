import { MarketEvent } from './types';

// 2026 FOMC meeting dates (announcement dates)
const FOMC_DATES = [
  '2026-01-28', '2026-03-18', '2026-05-06', '2026-06-17',
  '2026-07-29', '2026-09-16', '2026-10-28', '2026-12-16',
];

// 2026 CPI release dates (approximate)
const CPI_DATES = [
  '2026-01-14', '2026-02-11', '2026-03-11', '2026-04-14',
  '2026-05-13', '2026-06-10', '2026-07-14', '2026-08-12',
  '2026-09-15', '2026-10-13', '2026-11-12', '2026-12-10',
];

// 2026 NFP (Non-Farm Payrolls) release dates (first Friday of month)
const NFP_DATES = [
  '2026-01-02', '2026-02-06', '2026-03-06', '2026-04-03',
  '2026-05-01', '2026-06-05', '2026-07-02', '2026-08-07',
  '2026-09-04', '2026-10-02', '2026-11-06', '2026-12-04',
];

export function getUpcomingEvents(withinDays: number = 7): MarketEvent[] {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const events: MarketEvent[] = [];

  const addEvents = (dates: string[], name: string, type: MarketEvent['type']) => {
    for (const dateStr of dates) {
      const date = new Date(dateStr + 'T00:00:00');
      const diff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (diff >= -1 && diff <= withinDays) {
        events.push({ name, date: dateStr, daysUntil: diff, type });
      }
    }
  };

  addEvents(FOMC_DATES, 'FOMC Rate Decision', 'FOMC');
  addEvents(CPI_DATES, 'CPI Report', 'CPI');
  addEvents(NFP_DATES, 'Non-Farm Payrolls', 'NFP');

  return events.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function hasImminentEvent(events: MarketEvent[]): boolean {
  return events.some(e => e.daysUntil <= 2 && e.daysUntil >= 0);
}
