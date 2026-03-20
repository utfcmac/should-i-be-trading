import { NextResponse } from 'next/server';
import { getUpcomingEvents } from '@/lib/events';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = getUpcomingEvents(14);
  return NextResponse.json(events);
}
