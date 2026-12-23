// Algorithmic forecast model for a stock. Derives an expected 12-month return
// and volatility from historical price behavior, then builds bear / base / bull
// price targets. Educational only — explicitly NOT financial advice. The model
// is deliberately dampened toward a long-run market baseline so projections stay
// believable rather than extrapolating a wild trend forever.

import { getFinancials } from "./financials"
import { computeRating } from "./rating"
import { COMPANIES } from "./companies"
import { getBars, getDetails, getQuotesMap } from "@/lib/market/data"

const MARKET_BASELINE = 0.08 // long-run ~8% annual drift to pull projections toward

export interface Forecast {
  symbol: string
  name: string
  sector?: string
  price: number | null
  hi52: number | null
  lo52: number | null
  ret1m: number | null
  ret6m: number | null
  ret1y: number | null
  ret5y: number | null
  expReturnPct: number | null // expected 12-month return %
  volPct: number | null // annualized volatility %
  base: number | null // 12-month base-case target
  bull: number | null
  bear: number | null
  base3y: number | null // 3-year base-case target
  verdict: "Buy" | "Hold" | "Sell"
  score: number
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

export async function getForecast(symbol: string): Promise<Forecast | null> {
  const sym = symbol.toUpperCase()
  const company = COMPANIES.find((c) => c.symbol === sym)

  const [d, bars, quotes, financials] = await Promise.all([
    getDetails(sym),
    getBars(sym),
    getQuotesMap([sym]),
    getFinancials(sym),
  ])
  if (!d && !company) return null

  const closes = bars.map((b) => b.c)
  const price = quotes[sym]?.price ?? (closes.length ? closes[closes.length - 1] : null)

  const name = d?.name ?? company?.name ?? sym

  const perf = (days: number): number | null => {
    if (price == null || closes.length <= days) return null
    const past = closes[closes.length - 1 - days]
    return past > 0 ? ((price - past) / past) * 100 : null
  }

  // 52-week range.
  const yearAgo = Date.now() - 365 * 86400000
  const yr = bars.filter((b) => b.t >= yearAgo)
  const hi52 = yr.length ? Math.max(...yr.map((b) => b.c)) : null
  const lo52 = yr.length ? Math.min(...yr.map((b) => b.c)) : null

  // Daily log returns → annualized drift + volatility.
  let expReturnPct: number | null = null
  let volPct: number | null = null
  let base: number | null = null
  let bull: number | null = null
  let bear: number | null = null
  let base3y: number | null = null

  if (price != null && closes.length >= 60) {
    const rets: number[] = []
    for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i] / closes[i - 1]))
    const mean = rets.reduce((a, b) => a + b, 0) / rets.length
    const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length
    const sd = Math.sqrt(variance)

    const histAnnual = Math.exp(mean * 252) - 1 // annualized historical return
    const vol = sd * Math.sqrt(252)

    // Dampen the historical trend toward the market baseline, then clamp to a
    // sane band so no single name forecasts a moonshot or a wipeout.
    const expReturn = clamp(0.45 * histAnnual + 0.55 * MARKET_BASELINE, -0.18, 0.4)

    expReturnPct = expReturn * 100
    volPct = vol * 100

    base = price * (1 + expReturn)
    const spread = price * Math.min(vol, 0.6) * 0.85 // cap vol's contribution
    bull = base + spread
    bear = Math.max(price * 0.5, base - spread)
    base3y = price * (1 + expReturn) ** 3
  }

  // Rating (reuses the same engine as the stock page).
  const epsSeq = financials.map((f) => f.eps).filter((v): v is number => v != null)
  const ttmEps = epsSeq.length >= 4 ? epsSeq.slice(-4).reduce((a, b) => a + b, 0) : null
  const pe = ttmEps && ttmEps > 0 && price ? price / ttmEps : null
  const rating = computeRating({ closes, financials, pe })

  return {
    symbol: sym,
    name,
    sector: company?.sector,
    price,
    hi52,
    lo52,
    ret1m: perf(21),
    ret6m: perf(126),
    ret1y: perf(252),
    ret5y: perf(1259),
    expReturnPct,
    volPct,
    base,
    bull,
    bear,
    base3y,
    verdict: rating.verdict,
    score: rating.score,
  }
}
