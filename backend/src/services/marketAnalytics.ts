import { round2 } from "./calculationEngine.js";

export interface PricePoint {
  date: string | Date;
  closePrice: number;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  volume?: number | bigint;
}

export interface MarketAnalyticsResult {
  symbol: string;
  companyName: string;
  currentPrice: number;
  annualizedReturnPct: number;
  volatilityPct: number;
  maxDrawdownPct: number;
  movingAverage50: number | null;
  movingAverage200: number | null;
  currentPE: number | null;
  dataPointsCount: number;
  firstDate: string;
  lastDate: string;
  disclaimer: string;
}

/**
 * Computes deterministic statistics over historical price data
 */
export function calculateStockAnalytics(
  symbol: string,
  companyName: string,
  prices: PricePoint[],
  currentPE: number | null = 22.4
): MarketAnalyticsResult {
  if (!prices || prices.length < 2) {
    return {
      symbol,
      companyName,
      currentPrice: prices[0]?.closePrice ?? 0,
      annualizedReturnPct: 0,
      volatilityPct: 0,
      maxDrawdownPct: 0,
      movingAverage50: null,
      movingAverage200: null,
      currentPE,
      dataPointsCount: prices.length,
      firstDate: prices[0]?.date ? new Date(prices[0].date).toISOString().split("T")[0] : "",
      lastDate: prices[0]?.date ? new Date(prices[0].date).toISOString().split("T")[0] : "",
      disclaimer: "Historical analytics are descriptive statistical metrics and do NOT constitute financial advice or investment recommendations.",
    };
  }

  // Ensure chronological order
  const sorted = [...prices].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const currentPrice = last.closePrice;

  // 1. Annualized Return (CAGR)
  const firstDate = new Date(first.date);
  const lastDate = new Date(last.date);
  const diffDays = Math.max(1, (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));
  const years = diffDays / 365.25;

  let annualizedReturn = 0;
  if (years > 0 && first.closePrice > 0) {
    annualizedReturn = Math.pow(last.closePrice / first.closePrice, 1 / years) - 1;
  }

  // 2. Volatility (Annualized Standard Deviation of Daily Returns)
  const dailyReturns: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1].closePrice;
    const curr = sorted[i].closePrice;
    if (prev > 0) {
      dailyReturns.push((curr - prev) / prev);
    }
  }

  let volatility = 0;
  if (dailyReturns.length > 1) {
    const mean = dailyReturns.reduce((sum, r) => sum + r, 0) / dailyReturns.length;
    const variance =
      dailyReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) /
      (dailyReturns.length - 1);
    const dailyStdDev = Math.sqrt(variance);
    // Annualize with sqrt(252 trading days)
    volatility = dailyStdDev * Math.sqrt(252);
  }

  // 3. Max Drawdown
  let peak = sorted[0].closePrice;
  let maxDrawdown = 0;
  for (const point of sorted) {
    if (point.closePrice > peak) {
      peak = point.closePrice;
    }
    const drawdown = peak > 0 ? (peak - point.closePrice) / peak : 0;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }

  // 4. Moving Averages
  const calcSMA = (period: number): number | null => {
    if (sorted.length < period) return null;
    const slice = sorted.slice(sorted.length - period);
    const sum = slice.reduce((acc, curr) => acc + curr.closePrice, 0);
    return round2(sum / period);
  };

  const movingAverage50 = calcSMA(50);
  const movingAverage200 = calcSMA(200);

  return {
    symbol,
    companyName,
    currentPrice: round2(currentPrice),
    annualizedReturnPct: round2(annualizedReturn * 100),
    volatilityPct: round2(volatility * 100),
    maxDrawdownPct: round2(maxDrawdown * 100),
    movingAverage50,
    movingAverage200,
    currentPE,
    dataPointsCount: sorted.length,
    firstDate: firstDate.toISOString().split("T")[0],
    lastDate: lastDate.toISOString().split("T")[0],
    disclaimer: "Historical analytics are descriptive statistical metrics and do NOT constitute financial advice or investment recommendations.",
  };
}