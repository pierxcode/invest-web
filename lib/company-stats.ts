// Lightweight per-symbol stats for the /companies list: last price, 24h %, 7d %
// and a 7-day sparkline — one daily-aggregate call per symbol, concurrency
// limited and cached daily. Resilient: missing symbols simply return nothing.

import type { ChartPoint } from "./chart/engine"

const API = process.env.POLYGON_API_KEY

export interface CompanyStat {
  price: number | null
  ch24: number | null
  ch7d: number | null
  spark: ChartPoint[]
}

async function statFor(symbol: string): Promise<CompanyStat | null> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 16 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=20&apiKey=${API}`,
      { next: { revalidate: 86400 } }
    )
    if (!r.ok) return null
    const bars: { t: number; c: number }[] = ((await r.json())?.results ?? []).filter((b: { c: number }) => b.c > 0)
    if (bars.length < 2) return null
    const last = bars[bars.length - 1].c
    const prev = bars[bars.length - 2].c
    const wk = bars[Math.max(0, bars.length - 6)].c // ~5 trading days back
    return {
      price: last,
      ch24: prev > 0 ? ((last - prev) / prev) * 100 : null,
      ch7d: wk > 0 ? ((last - wk) / wk) * 100 : null,
      spark: bars.slice(-7).map((b) => ({ t: b.t, v: b.c })),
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
