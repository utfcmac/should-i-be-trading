import YahooFinance from 'yahoo-finance2';

export interface QuoteResult {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  marketState: string;
}

export interface HistoricalBar {
  date: Date;
  close: number;
  high: number;
  low: number;
  volume: number;
}

const yf = new YahooFinance({ suppressNotices: ['yahooSurvey', 'ripHistorical'] });

export async function getQuotes(symbols: string[]): Promise<Map<string, QuoteResult>> {
  const results = new Map<string, QuoteResult>();

  try {
    const quotes = await Promise.allSettled(
      symbols.map(s => yf.quote(s))
    );

    for (let i = 0; i < symbols.length; i++) {
      const result = quotes[i];
      if (result.status === 'fulfilled' && result.value) {
        const q = result.value as Record<string, unknown>;
        results.set(symbols[i], {
          symbol: symbols[i],
          price: (q.regularMarketPrice as number) ?? 0,
          change: (q.regularMarketChange as number) ?? 0,
          changePercent: (q.regularMarketChangePercent as number) ?? 0,
          previousClose: (q.regularMarketPreviousClose as number) ?? 0,
          marketState: (q.marketState as string) ?? 'CLOSED',
        });
      }
    }
  } catch (err) {
    console.error('Error fetching quotes:', err);
  }

  return results;
}

export async function getHistorical(
  symbol: string,
  months: number = 6
): Promise<HistoricalBar[]> {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const result = await yf.chart(symbol, {
      period1: startDate,
      period2: endDate,
      interval: '1d',
    });

    const quotes = (result as unknown as Record<string, unknown>).quotes as Array<Record<string, unknown>> | undefined;
    if (!quotes) return [];

    return quotes
      .filter(bar => bar.close != null && typeof bar.close === 'number')
      .map(bar => ({
        date: bar.date as Date,
        close: bar.close as number,
        high: (bar.high as number) ?? (bar.close as number),
        low: (bar.low as number) ?? (bar.close as number),
        volume: (bar.volume as number) ?? 0,
      }));
  } catch (err) {
    console.error(`Error fetching historical for ${symbol}:`, err);
    return [];
  }
}
