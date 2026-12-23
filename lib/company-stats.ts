// Lightweight per-symbol stats for the /companies list: last price, 24h %, 7d %
// and a 7-day sparkline, computed from stored daily closes. Resilient: symbols
// without history simply return nothing.

import type { ChartPoint } from "./chart/engine"
import { getBarsMany } from "@/lib/market/data"

export interface CompanyStat {
  price: number | null
  ch24: number | null
  ch7d: number | null
  ch1y: number | null
  spark: ChartPoint[] // last 7 days
  spark1y: ChartPoint[] // ~1 year, downsampled
}

function statFrom(bars: { t: number; c: number }[]): CompanyStat | null {
  if (bars.length < 2) return null
  const last = bars[bars.length - 1].c
  const prev = bars[bars.length - 2].c
  const wk = bars[Math.max(0, bars.length - 6)].c // ~5 trading days back
  const yr = bars[0].c // ~1 year back

  // Downsample the full year to <=40 points for a lightweight sparkline.
  const step = Math.max(1, Math.ceil(bars.length / 40))
  const spark1y = bars.filter((_, i) => i % step === 0).map((b) => ({ t: b.t, v: b.c }))
  if (spark1y[spark1y.length - 1]?.t !== bars[bars.length - 1].t) {
    spark1y.push({ t: bars[bars.length - 1].t, v: last })
  }

  return {
    price: last,
    ch24: prev > 0 ? ((last - prev) / prev) * 100 : null,
    ch7d: wk > 0 ? ((last - wk) / wk) * 100 : null,
    ch1y: yr > 0 ? ((last - yr) / yr) * 100 : null,
    spark: bars.slice(-7).map((b) => ({ t: b.t, v: b.c })),
    spark1y,
  }
}

export async function getCompanyStats(symbols: string[]): Promise<Record<string, CompanyStat>> {
  const out: Record<string, CompanyStat> = {}
  const bars = await getBarsMany(symbols, 256) // ~1 year of sessions
  for (const s of symbols) {
    const stat = statFrom(bars[s.toUpperCase()] ?? [])
    if (stat) out[s] = stat
  }
  return out
}
