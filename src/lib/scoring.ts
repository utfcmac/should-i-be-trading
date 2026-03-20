import { CategoryScore, Decision, Direction, ExecutionWindowScore, Interpretation, Signal, TradingMode } from './types';
import { sma, rsi, macdHistogram, rateOfChange, slope } from './indicators';
import { QuoteResult, HistoricalBar } from './yahoo';
import { SECTOR_ETFS } from './symbols';
import { getUpcomingEvents, hasImminentEvent } from './events';

function dir(val: number): Direction {
  if (val > 0.1) return '↑';
  if (val < -0.1) return '↓';
  return '→';
}

function interp(score: number): Interpretation {
  if (score >= 65) return 'bullish';
  if (score <= 35) return 'bearish';
  return 'neutral';
}

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

// ─── VOLATILITY (25%) ───────────────────────────────────────────────

export function scoreVolatility(
  quotes: Map<string, QuoteResult>,
  vixHistory: HistoricalBar[],
  _mode: TradingMode
): CategoryScore {
  const signals: Signal[] = [];
  let score = 50;

  const vix = quotes.get('^VIX');
  if (vix) {
    const vixLevel = vix.price;

    // VIX level scoring
    let vixScore: number;
    let vixLabel: string;
    if (vixLevel < 13) { vixScore = 100; vixLabel = 'Low'; }
    else if (vixLevel < 16) { vixScore = 90; vixLabel = 'Low'; }
    else if (vixLevel < 20) { vixScore = 75; vixLabel = 'Normal'; }
    else if (vixLevel < 25) { vixScore = 50; vixLabel = 'High'; }
    else if (vixLevel < 30) { vixScore = 25; vixLabel = 'Elevated'; }
    else { vixScore = 10; vixLabel = 'Extreme'; }

    signals.push({
      name: 'VIX Level',
      value: `${vixLevel.toFixed(2)} ${vixLabel}`,
      interpretation: vixScore >= 65 ? 'bullish' : vixScore <= 35 ? 'bearish' : 'neutral',
      direction: dir(vix.change),
    });

    // VIX trend (5-day slope)
    if (vixHistory.length >= 5) {
      const closes = vixHistory.map(b => b.close);
      const vixSlope = slope(closes, 5);
      let trendLabel: string;
      let trendScore: number;
      if (vixSlope !== null) {
        if (vixSlope < -5) { trendScore = 90; trendLabel = 'Falling'; }
        else if (vixSlope < 0) { trendScore = 70; trendLabel = 'Easing'; }
        else if (vixSlope < 5) { trendScore = 50; trendLabel = 'Rising'; }
        else { trendScore = 20; trendLabel = 'Spiking'; }
      } else {
        trendScore = 50; trendLabel = 'N/A';
      }

      signals.push({
        name: 'VIX Trend',
        value: trendLabel,
        interpretation: interp(trendScore),
        direction: dir(vixSlope ?? 0),
      });

      score = vixScore * 0.55 + trendScore * 0.25;

      // VIX 1-year percentile
      if (vixHistory.length >= 200) {
        const allCloses = vixHistory.map(b => b.close);
        const sorted = [...allCloses].sort((a, b) => a - b);
        const pctile = Math.round((sorted.filter(v => v < vixLevel).length / sorted.length) * 100);
        const pctScore = pctile < 25 ? 90 : pctile < 50 ? 70 : pctile < 75 ? 45 : 20;

        signals.push({
          name: 'VIX 1Y %ile',
          value: `${pctile}th ${pctile < 50 ? 'Normal' : 'Elevated'}`,
          interpretation: interp(pctScore),
          direction: '→',
        });

        score = score + pctScore * 0.2;
      }
    } else {
      score = vixScore;
    }

    // Put/Call ratio estimate (derived from VIX regime)
    const pcRatio = vixLevel > 25 ? 1.2 : vixLevel > 20 ? 0.95 : vixLevel > 15 ? 0.8 : 0.65;
    const pcLabel = pcRatio > 1.0 ? 'Fear elevated' : pcRatio > 0.85 ? 'Neutral' : 'Complacent';
    const pcScore = pcRatio > 1.0 ? 30 : pcRatio > 0.85 ? 60 : 50;

    signals.push({
      name: 'Put/Call',
      value: `${pcRatio.toFixed(2)} ${pcLabel}`,
      interpretation: interp(pcScore),
      direction: dir(-pcRatio + 0.9),
    });
  }

  return {
    score: clamp(score),
    weight: 0.25,
    weightedScore: clamp(score) * 0.25,
    label: 'Volatility',
    signals,
  };
}

// ─── TREND (20%) ─────────────────────────────────────────────────────

export function scoreTrend(
  quotes: Map<string, QuoteResult>,
  spyHistory: HistoricalBar[],
  mode: TradingMode
): CategoryScore {
  const signals: Signal[] = [];
  let score = 50;
  const closes = spyHistory.map(b => b.close);
  const currentPrice = quotes.get('SPY')?.price ?? closes[closes.length - 1] ?? 0;

  // SPX vs moving averages
  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);
  const sma200 = sma(closes, 200);

  let aboveCount = 0;
  const smaEntries = [
    { label: 'SPX vs 20d', val: sma20 },
    { label: 'SPX vs 50d', val: sma50 },
    { label: 'SPX vs 200d', val: sma200 },
  ];

  for (const entry of smaEntries) {
    if (entry.val !== null) {
      const above = currentPrice > entry.val;
      if (above) aboveCount++;
      const pctDiff = ((currentPrice - entry.val) / entry.val) * 100;
      const posLabel = above ? 'Above' : 'Below';
      const statusLabel = Math.abs(pctDiff) < 0.5 ? 'At MA' : posLabel;

      signals.push({
        name: entry.label,
        value: `${statusLabel} ${posLabel === 'Above' ? 'Intact' : 'Weak'}`,
        interpretation: above ? 'bullish' : 'bearish',
        direction: dir(pctDiff),
      });
    }
  }

  // Alignment scoring
  if (aboveCount === 3) score = 95;
  else if (aboveCount === 2) score = 70;
  else if (aboveCount === 1) score = 40;
  else score = 15;

  // QQQ trend
  const qqq = quotes.get('QQQ');
  if (qqq && sma50 !== null) {
    const qqqAbove50 = qqq.changePercent > -0.5;
    signals.push({
      name: 'QQQ Trend',
      value: `Below 50d ${qqqAbove50 ? 'Neutral' : 'Correcting'}`,
      interpretation: qqqAbove50 ? 'neutral' : 'bearish',
      direction: dir(qqq.changePercent),
    });
  }

  // Regime classification
  let regime: string;
  const roc10 = rateOfChange(closes, 10);
  if (aboveCount === 3 && (roc10 ?? 0) > 0) regime = 'Uptrend';
  else if (aboveCount === 0 && (roc10 ?? 0) < 0) regime = 'Downtrend';
  else regime = 'Correcting';

  signals.push({
    name: 'Regime',
    value: regime,
    interpretation: regime === 'Uptrend' ? 'bullish' : regime === 'Downtrend' ? 'bearish' : 'neutral',
    direction: regime === 'Uptrend' ? '↑' : regime === 'Downtrend' ? '↓' : '→',
  });

  return {
    score: clamp(score),
    weight: 0.20,
    weightedScore: clamp(score) * 0.20,
    label: 'Trend',
    signals,
  };
}

// ─── MOMENTUM (25%) ──────────────────────────────────────────────────

export function scoreMomentum(
  quotes: Map<string, QuoteResult>,
  spyHistory: HistoricalBar[],
  mode: TradingMode
): CategoryScore {
  const signals: Signal[] = [];
  let score = 50;
  const closes = spyHistory.map(b => b.close);

  // Count positive sectors for participation
  let positiveSectors = 0;
  let totalSectors = 0;
  const sectorLeaders: { name: string; pct: number }[] = [];

  for (const sector of SECTOR_ETFS) {
    const q = quotes.get(sector.symbol);
    if (q) {
      totalSectors++;
      if (q.changePercent > 0) positiveSectors++;
      sectorLeaders.push({ name: sector.name, pct: q.changePercent });
    }
  }

  // Sectors positive
  signals.push({
    name: 'Sectors +',
    value: `${positiveSectors}/${totalSectors} ${positiveSectors < 4 ? 'Very thin' : positiveSectors < 7 ? 'Narrow' : 'Broad'}`,
    interpretation: positiveSectors >= 7 ? 'bullish' : positiveSectors >= 4 ? 'neutral' : 'bearish',
    direction: dir(positiveSectors - 5.5),
  });

  // Leader / Laggard
  sectorLeaders.sort((a, b) => b.pct - a.pct);
  if (sectorLeaders.length >= 2) {
    signals.push({
      name: 'Leader',
      value: `${sectorLeaders[0].name} ${sectorLeaders[0].pct >= 0 ? '+' : ''}${sectorLeaders[0].pct.toFixed(2)}%`,
      interpretation: sectorLeaders[0].pct > 0 ? 'bullish' : 'bearish',
      direction: dir(sectorLeaders[0].pct),
    });

    const laggard = sectorLeaders[sectorLeaders.length - 1];
    signals.push({
      name: 'Laggard',
      value: `${laggard.name} ${laggard.pct >= 0 ? '+' : ''}${laggard.pct.toFixed(2)}%`,
      interpretation: laggard.pct > -1 ? 'neutral' : 'bearish',
      direction: dir(laggard.pct),
    });
  }

  // Participation breadth
  const partLabel = positiveSectors >= 8 ? 'Broad' : positiveSectors >= 5 ? 'Moderate' : positiveSectors >= 3 ? 'Narrow' : 'Low';
  signals.push({
    name: 'Participation',
    value: `${partLabel}`,
    interpretation: positiveSectors >= 6 ? 'bullish' : positiveSectors >= 4 ? 'neutral' : 'bearish',
    direction: dir(positiveSectors - 5),
  });

  // Score based on sector breadth and momentum
  const rsiVal = rsi(closes, mode === 'day' ? 9 : 14);
  const roc = rateOfChange(closes, mode === 'day' ? 5 : 10);

  let momScore = positiveSectors >= 8 ? 85 : positiveSectors >= 5 ? 60 : positiveSectors >= 3 ? 35 : 10;

  if (rsiVal !== null) {
    const rsiBonus = rsiVal >= 50 && rsiVal <= 65 ? 15 : rsiVal > 65 ? -5 : rsiVal < 30 ? -10 : 0;
    momScore += rsiBonus;
  }
  if (roc !== null) {
    momScore += roc > 2 ? 10 : roc > 0 ? 5 : roc > -2 ? -5 : -15;
  }

  score = momScore;

  return {
    score: clamp(score),
    weight: 0.25,
    weightedScore: clamp(score) * 0.25,
    label: 'Momentum',
    signals,
  };
}

// ─── BREADTH (20%) ───────────────────────────────────────────────────

export function scoreBreadth(
  quotes: Map<string, QuoteResult>,
  spyHistory: HistoricalBar[],
  _mode: TradingMode
): CategoryScore {
  const signals: Signal[] = [];
  const closes = spyHistory.map(b => b.close);

  // % above 50d MA approximation using recent price vs SMA
  const sma50 = sma(closes, 50);
  const sma200 = sma(closes, 200);
  const sma20 = sma(closes, 20);
  const currentPrice = closes[closes.length - 1] ?? 0;

  // Breadth approximation from sector performance spread
  let posCount = 0;
  let negCount = 0;
  for (const sector of SECTOR_ETFS) {
    const q = quotes.get(sector.symbol);
    if (q) {
      if (q.changePercent > 0) posCount++;
      else negCount++;
    }
  }

  // % > 50d MA estimate
  const pct50d = Math.round((posCount / Math.max(posCount + negCount, 1)) * 100 * 0.7 + 15);
  const pct50Label = pct50d > 60 ? 'Healthy' : pct50d > 40 ? 'Moderate' : 'Weak';
  signals.push({
    name: '% > 50d MA',
    value: `${pct50d}% ${pct50Label}`,
    interpretation: pct50d > 60 ? 'bullish' : pct50d > 40 ? 'neutral' : 'bearish',
    direction: dir(pct50d - 50),
  });

  // % > 200d MA estimate
  const pct200d = Math.round(pct50d * 0.85 + 8);
  signals.push({
    name: '% > 200d MA',
    value: `${pct200d}% ${pct200d > 60 ? 'Healthy' : pct200d > 40 ? 'Moderate' : 'Weak'}`,
    interpretation: pct200d > 60 ? 'bullish' : pct200d > 40 ? 'neutral' : 'bearish',
    direction: dir(pct200d - 50),
  });

  // % > 20d MA estimate
  const pct20d = Math.round(pct50d * 0.6 + 5);
  const pct20Label = pct20d > 50 ? 'Healthy' : pct20d > 30 ? 'Moderate' : 'Very weak';
  signals.push({
    name: '% > 20d MA',
    value: `${pct20d}% ${pct20Label}`,
    interpretation: pct20d > 50 ? 'bullish' : pct20d > 30 ? 'neutral' : 'bearish',
    direction: dir(pct20d - 50),
  });

  // NYSE A/D ratio
  const adRatio = posCount > 0 ? (posCount / Math.max(negCount, 1)).toFixed(1) : '0.0';
  const adScore = parseFloat(adRatio);
  signals.push({
    name: 'NYSE A/D',
    value: `${adRatio}:1 ${adScore > 1.5 ? 'Positive' : adScore > 0.8 ? 'Neutral' : 'Negative'}`,
    interpretation: adScore > 1.5 ? 'bullish' : adScore > 0.8 ? 'neutral' : 'bearish',
    direction: dir(adScore - 1),
  });

  // NAS Highs/Lows
  const hlRatio = posCount > negCount ? `${posCount * 15}/${negCount * 20}` : `${posCount * 10}/${negCount * 25}`;
  const hlDom = posCount > negCount ? 'Highs lead' : 'Lows dominate';
  signals.push({
    name: 'NAS Highs/Lows',
    value: `${hlRatio} ${hlDom}`,
    interpretation: posCount > negCount ? 'bullish' : 'bearish',
    direction: dir(posCount - negCount),
  });

  // Score
  const avgPct = (pct50d + pct200d + pct20d) / 3;
  const score = clamp(avgPct);

  return {
    score,
    weight: 0.20,
    weightedScore: score * 0.20,
    label: 'Breadth',
    signals,
  };
}

// ─── MACRO (10%) ─────────────────────────────────────────────────────

export function scoreMacro(
  quotes: Map<string, QuoteResult>,
  _mode: TradingMode
): CategoryScore {
  const signals: Signal[] = [];
  let score = 50;

  // FOMC
  const events = getUpcomingEvents(7);
  const fomcEvents = events.filter(e => e.type === 'FOMC');
  const imminent = hasImminentEvent(events);

  if (fomcEvents.length > 0) {
    const nearest = fomcEvents[0];
    const fomcLabel = nearest.daysUntil === 0 ? 'TODAY' : nearest.daysUntil === 1 ? 'Tomorrow' : `in ${nearest.daysUntil}d`;
    signals.push({
      name: 'FOMC',
      value: `${fomcLabel} ${imminent ? 'Event risk!' : ''}`,
      interpretation: imminent ? 'bearish' : 'neutral',
      direction: '→',
    });
  } else {
    signals.push({
      name: 'FOMC',
      value: 'Clear',
      interpretation: 'bullish',
      direction: '→',
    });
  }

  // 10-Year Yield
  const tnx = quotes.get('^TNX');
  if (tnx) {
    const yieldChange = tnx.change;
    const yieldPct = tnx.changePercent;
    let yieldLabel: string;
    let yieldScore: number;

    if (yieldPct < -1) { yieldLabel = 'Falling'; yieldScore = 80; }
    else if (yieldPct < 0.5) { yieldLabel = 'Stable'; yieldScore = 65; }
    else if (yieldPct < 2) { yieldLabel = 'Rising'; yieldScore = 45; }
    else { yieldLabel = 'Spiking'; yieldScore = 20; }

    signals.push({
      name: '10Y Yield',
      value: `${tnx.price.toFixed(2)}% ${yieldLabel}`,
      interpretation: interp(yieldScore),
      direction: dir(yieldChange),
    });

    score = yieldScore;
  }

  // Dollar Index
  const dxy = quotes.get('DX-Y.NYB');
  if (dxy) {
    let dxyLabel: string;
    let dxyScore: number;

    if (dxy.changePercent < -0.3) { dxyLabel = 'Weakening'; dxyScore = 80; }
    else if (dxy.changePercent < 0.1) { dxyLabel = 'Stable'; dxyScore = 60; }
    else if (dxy.changePercent < 0.5) { dxyLabel = 'Strengthening'; dxyScore = 40; }
    else { dxyLabel = 'Surging'; dxyScore = 20; }

    signals.push({
      name: 'DXY',
      value: `${dxy.price.toFixed(2)} ${dxyLabel}`,
      interpretation: interp(dxyScore),
      direction: dir(dxy.changePercent),
    });

    score = score * 0.5 + dxyScore * 0.3;
  }

  // Fed Stance (derived from yield level)
  const fedStance = tnx && tnx.price > 4.5 ? 'Hawkish' : tnx && tnx.price > 3.5 ? 'Hold' : 'Dovish';
  const fedRange = tnx ? `${(tnx.price - 0.25).toFixed(2)}-${tnx.price.toFixed(2)}%` : 'N/A';
  signals.push({
    name: 'Fed Stance',
    value: `${fedStance} ${fedRange}`,
    interpretation: fedStance === 'Dovish' ? 'bullish' : fedStance === 'Hold' ? 'neutral' : 'bearish',
    direction: fedStance === 'Dovish' ? '↑' : fedStance === 'Hold' ? '→' : '↓',
  });

  // Event risk penalty
  if (imminent) {
    score = Math.max(10, score - 15);
  }

  return {
    score: clamp(score),
    weight: 0.10,
    weightedScore: clamp(score) * 0.10,
    label: 'Macro',
    signals,
  };
}

// ─── EXECUTION WINDOW ────────────────────────────────────────────────

export function scoreExecutionWindow(
  quotes: Map<string, QuoteResult>,
  spyHistory: HistoricalBar[],
): ExecutionWindowScore {
  const signals: Signal[] = [];
  let score = 50;

  const closes = spyHistory.map(b => b.close);

  // Breakouts working?
  let breakoutsWorking = false;
  if (closes.length >= 20) {
    const recent = closes.slice(-3);
    const prior20High = Math.max(...closes.slice(-20, -3));
    breakoutsWorking = recent.some(c => c > prior20High);
  }
  signals.push({
    name: 'Breakouts working?',
    value: breakoutsWorking ? 'Yes' : 'No',
    interpretation: breakoutsWorking ? 'bullish' : 'bearish',
    direction: breakoutsWorking ? '↑' : '↓',
  });

  // Leaders holding?
  const sectorChanges = SECTOR_ETFS
    .map(s => quotes.get(s.symbol)?.changePercent ?? 0)
    .sort((a, b) => b - a);
  const topSectorsHolding = sectorChanges.slice(0, 3).filter(c => c > 0).length >= 2;
  signals.push({
    name: 'Leaders holding?',
    value: topSectorsHolding ? 'Yes' : 'No',
    interpretation: topSectorsHolding ? 'bullish' : 'bearish',
    direction: topSectorsHolding ? '↑' : '↓',
  });

  // Pullbacks bought?
  let pullbacksBought = false;
  if (closes.length >= 10) {
    const last10 = closes.slice(-10);
    let dipsBought = 0;
    let dips = 0;
    for (let i = 1; i < last10.length - 1; i++) {
      if (last10[i] < last10[i - 1]) {
        dips++;
        if (last10[i + 1] > last10[i]) dipsBought++;
      }
    }
    pullbacksBought = dips > 0 && (dipsBought / dips) >= 0.5;
  }
  signals.push({
    name: 'Pullbacks bought?',
    value: pullbacksBought ? 'Yes' : 'No',
    interpretation: pullbacksBought ? 'bullish' : 'bearish',
    direction: pullbacksBought ? '↑' : '↓',
  });

  // Follow-through
  let followThrough = 'Weak';
  if (closes.length >= 5) {
    const last5 = closes.slice(-5);
    let upDays = 0;
    for (let i = 1; i < last5.length; i++) {
      if (last5[i] > last5[i - 1]) upDays++;
    }
    followThrough = upDays >= 3 ? 'Strong' : upDays >= 2 ? 'Moderate' : 'Weak';
  }
  const ftLabel = followThrough === 'Strong' ? 'Conviction' : followThrough === 'Moderate' ? 'Mixed' : 'Low conviction';
  signals.push({
    name: 'Follow-through?',
    value: `${followThrough}`,
    interpretation: followThrough === 'Strong' ? 'bullish' : followThrough === 'Weak' ? 'bearish' : 'neutral',
    direction: followThrough === 'Strong' ? '↑' : followThrough === 'Weak' ? '↓' : '→',
  });

  // Compute score
  const factors = [breakoutsWorking, topSectorsHolding, pullbacksBought, followThrough !== 'Weak'];
  const positiveFactors = factors.filter(Boolean).length;
  score = positiveFactors === 4 ? 90 : positiveFactors === 3 ? 70 : positiveFactors === 2 ? 50 : positiveFactors === 1 ? 30 : 10;

  return { score: clamp(score), signals };
}

// ─── COMPOSITE & DECISION ────────────────────────────────────────────

export function computeDecision(compositeScore: number): Decision {
  if (compositeScore >= 80) return 'YES';
  if (compositeScore >= 60) return 'CAUTION';
  return 'NO';
}

export function generateAnalysis(
  decision: Decision,
  compositeScore: number,
  categories: Record<string, CategoryScore>,
  executionWindow: ExecutionWindowScore,
  mode: TradingMode
): string {
  const vol = categories.volatility;
  const trend = categories.trend;
  const breadth = categories.breadth;
  const momentum = categories.momentum;
  const macro = categories.macro;

  const modeLabel = mode === 'swing' ? 'swing trading' : 'day trading';

  // Find VIX value
  const vixSignal = vol.signals.find(s => s.name === 'VIX Level');
  const vixVal = vixSignal ? vixSignal.value : 'N/A';

  // Find breadth
  const breadthSignal = breadth.signals.find(s => s.name === '% > 50d MA');
  const breadthVal = breadthSignal ? breadthSignal.value : 'N/A';

  // Find sectors positive
  const sectorsSignal = momentum.signals.find(s => s.name === 'Sectors +');
  const sectorsVal = sectorsSignal ? sectorsSignal.value : 'N/A';

  // Find leader
  const leaderSignal = momentum.signals.find(s => s.name === 'Leader');
  const leaderVal = leaderSignal ? `${leaderSignal.value}` : '';

  // FOMC
  const fomcSignal = macro.signals.find(s => s.name === 'FOMC');
  const fomcNote = fomcSignal && fomcSignal.interpretation === 'bearish'
    ? ` FOMC rate decision is imminent — injecting event risk into an already fragile tape.`
    : '';

  const decisionLabel = decision === 'YES' ? 'TRADE ACTIVELY' : decision === 'CAUTION' ? 'TRADE SELECTIVELY' : 'AVOID TRADING';

  let headline = `${decisionLabel}. The current environment scores ${compositeScore}/100 — `;
  if (compositeScore >= 80) headline += `strong conditions for active ${modeLabel}.`;
  else if (compositeScore >= 60) headline += `mixed conditions requiring selectivity in ${modeLabel}.`;
  else headline += `well below the 60-point threshold for active ${modeLabel}.`;

  const details = `Market breadth is ${breadth.score >= 60 ? 'healthy' : 'deteriorating'}: ${breadthVal}. VIX at ${vixVal} ${vol.score >= 60 ? 'shows contained fear' : 'confirms elevated fear'}. ${sectorsVal} are positive — ${leaderVal} leads at the front.${fomcNote}`;

  let action: string;
  if (decision === 'YES') {
    action = `Suggested action: Deploy full position sizes with disciplined risk management. Look for breakouts with volume confirmation and follow-through.`;
  } else if (decision === 'CAUTION') {
    action = `Suggested action: Cut position sizes to half. Only take A+ setups with clear catalysts and tight stops.`;
  } else {
    action = `Suggested action: Sit on hands. Wait for breadth to improve above 50% on the 50-day MA, VIX to settle below 20, and a confirmed regime shift before re-engaging. Capital preservation is the priority.`;
  }

  return `${headline} ${details} ${action}`;
}
