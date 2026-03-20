import { NextRequest, NextResponse } from 'next/server';
import { getCached, setCache } from '@/lib/cache';
import { getQuotes, getHistorical } from '@/lib/yahoo';
import { ALL_QUOTE_SYMBOLS, SECTOR_ETFS } from '@/lib/symbols';
import {
  scoreVolatility,
  scoreTrend,
  scoreMomentum,
  scoreBreadth,
  scoreMacro,
  scoreExecutionWindow,
  computeDecision,
  generateAnalysis,
} from '@/lib/scoring';
import { getUpcomingEvents } from '@/lib/events';
import { MarketSnapshot, TradingMode, SectorData } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const mode = (request.nextUrl.searchParams.get('mode') ?? 'swing') as TradingMode;
  const cacheKey = `market-data-${mode}`;

  const cached = getCached<MarketSnapshot>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    // Fetch quotes and historical data in parallel
    const [quotes, spyHistory, vixHistory] = await Promise.all([
      getQuotes([...ALL_QUOTE_SYMBOLS]),
      getHistorical('SPY', 12),
      getHistorical('^VIX', 12),
    ]);

    // Calculate scores
    const volatility = scoreVolatility(quotes, vixHistory, mode);
    const trend = scoreTrend(quotes, spyHistory, mode);
    const momentum = scoreMomentum(quotes, spyHistory, mode);
    const breadth = scoreBreadth(quotes, spyHistory, mode);
    const macro = scoreMacro(quotes, mode);

    const compositeScore = Math.round(
      volatility.weightedScore +
      trend.weightedScore +
      momentum.weightedScore +
      breadth.weightedScore +
      macro.weightedScore
    );

    const executionWindow = scoreExecutionWindow(quotes, spyHistory);
    const decision = computeDecision(compositeScore);
    const categories = { volatility, momentum, trend, breadth, macro };
    const analysis = generateAnalysis(decision, compositeScore, categories, executionWindow, mode);

    // Build ticker data
    const tickers = [...ALL_QUOTE_SYMBOLS]
      .filter(s => s !== 'RSP')
      .map(symbol => {
        const q = quotes.get(symbol);
        return {
          symbol,
          price: q?.price ?? 0,
          change: q?.change ?? 0,
          changePercent: q?.changePercent ?? 0,
        };
      });

    // Build sector data
    const sectors: SectorData[] = SECTOR_ETFS.map(s => {
      const q = quotes.get(s.symbol);
      return {
        symbol: s.symbol,
        name: s.name,
        changePercent: q?.changePercent ?? 0,
        price: q?.price ?? 0,
      };
    });

    const events = getUpcomingEvents(7);

    const spyQuote = quotes.get('SPY');
    const marketOpen = spyQuote?.marketState === 'REGULAR';

    const snapshot: MarketSnapshot = {
      timestamp: Date.now(),
      mode,
      decision,
      compositeScore,
      executionWindow,
      categories,
      tickers,
      sectors,
      events,
      analysis,
      marketOpen,
    };

    setCache(cacheKey, snapshot, 30000);

    return NextResponse.json(snapshot);
  } catch (error) {
    console.error('Market data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
