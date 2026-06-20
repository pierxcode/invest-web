// Lightweight per-symbol stats for the /companies list: last price, 24h %, 7d %
// and a 7-day sparkline — one daily-aggregate call per symbol, concurrency
// limited and cached daily. Resilient: missing symbols simply return nothing.

import type { ChartPoint } from "./chart/engine"

const API = process.env.POLYGON_API_KEY

export interface CompanyStat {
  price: number | null
  ch24: number | null
  ch7d: number | null
  ch1y: number | null
  spark: ChartPoint[] // last 7 days
  spark1y: ChartPoint[] // ~1 year, downsampled
}

async function statFor(symbol: string): Promise<CompanyStat | null> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 372 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=400&apiKey=${API}`,
      { next: { revalidate: 86400 } }
    )
    if (!r.ok) return null
    const bars: { t: number; c: number }[] = ((await r.json())?.results ?? []).filter((b: { c: number }) => b.c > 0)
    if (bars.length < 2) return null
    const last = bars[bars.length - 1].c
    const prev = bars[bars.length - 2].c
    const wk = bars[Math.max(0, bars.length - 6)].c // ~5 trading days back
    const yr = bars[0].c // ~1 year back

    // Downsample the full year to ≤40 points for a lightweight sparkline.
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
  } catch {
    return null
  }
}

export async function getCompanyStats(symbols: string[], concurrency = 24): Promise<Record<string, CompanyStat>> {
  const out: Record<string, CompanyStat> = {}
  for (let i = 0; i < symbols.length; i += concurrency) {
    const batch = symbols.slice(i, i + concurrency)
    const stats = await Promise.all(batch.map(statFor))
    batch.forEach((s, j) => {
      if (stats[j]) out[s] = stats[j] as CompanyStat
    })
  }
  return out
}
