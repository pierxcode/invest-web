import type { FinancialPeriod } from "@/lib/financials"

export interface RatingFactor {
  label: string
  detail: string
  signal: "bull" | "bear" | "neutral"
}
export interface Rating {
  verdict: "Buy" | "Hold" | "Sell"
  score: number // -100..100
  factors: RatingFactor[]
}

/**
 * Invest's signal — a grounded Buy/Hold/Sell from real numbers (trend, momentum,
 * valuation, growth, profitability). Deterministic, no hallucination.
 */
export function computeRating(opts: {
  closes: number[]
  financials: FinancialPeriod[]
  pe?: number | null
}): Rating {
  const { closes, financials, pe } = opts
  let score = 0
  const factors: RatingFactor[] = []
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

  if (closes.length > 30) {
    const last = closes[closes.length - 1]
    const yrAgo = closes[Math.max(0, closes.length - 1 - 252)]
    if (yrAgo > 0) {
      const ch = ((last - yrAgo) / yrAgo) * 100
      score += clamp(ch / 2, -30, 30)
      factors.push({ label: "1-year trend", detail: `${ch >= 0 ? "+" : ""}${ch.toFixed(0)}%`, signal: ch > 8 ? "bull" : ch < -8 ? "bear" : "neutral" })
    }
    const ago3 = closes[Math.max(0, closes.length - 1 - 63)]
    if (ago3 > 0) {
      const ch3 = ((last - ago3) / ago3) * 100
      score += clamp(ch3 / 2, -15, 15)
      factors.push({ label: "3-month momentum", detail: `${ch3 >= 0 ? "+" : ""}${ch3.toFixed(0)}%`, signal: ch3 > 4 ? "bull" : ch3 < -4 ? "bear" : "neutral" })
    }
  }

  if (pe != null && pe > 0) {
    let s = 0
    let sig: RatingFactor["signal"] = "neutral"
    if (pe < 15) { s = 12; sig = "bull" } else if (pe < 30) { s = 4 } else if (pe < 50) { s = -6 } else { s = -12; sig = "bear" }
    score += s
    factors.push({ label: "Valuation (P/E)", detail: pe.toFixed(1), signal: sig })
  }

  const revs = financials.map((f) => f.revenue).filter((v): v is number => v != null)
  if (revs.length >= 2 && Math.abs(revs[revs.length - 2]) > 0) {
    const g = ((revs[revs.length - 1] - revs[revs.length - 2]) / Math.abs(revs[revs.length - 2])) * 100
    score += clamp(g, -15, 15)
    factors.push({ label: "Revenue growth (QoQ)", detail: `${g >= 0 ? "+" : ""}${g.toFixed(1)}%`, signal: g > 1 ? "bull" : g < -1 ? "bear" : "neutral" })
  }

  const eps = financials.map((f) => f.eps).filter((v): v is number => v != null)
  if (eps.length) {
    const last = eps[eps.length - 1]
    score += last > 0 ? 6 : -8
    factors.push({ label: "Profitability (EPS)", detail: last > 0 ? "Profitable" : "Unprofitable", signal: last > 0 ? "bull" : "bear" })
  }

  const verdict = score > 18 ? "Buy" : score < -12 ? "Sell" : "Hold"
  return { verdict, score: Math.round(score), factors }
}
