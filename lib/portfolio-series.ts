// Reconstruct a daily total-value series for a set of holdings:
//   value(day) = cash + Σ quantity × close(day)
// using each symbol's daily closes (carry-forward for gaps).

import { getBarsMany } from "@/lib/market/data"

const DAYS = 365

export async function buildPortfolioSeries(
  positions: { symbol: string; quantity: number }[],
  cash: number
): Promise<{ t: number; v: number }[]> {
  const held = positions.filter((p) => p.symbol && p.quantity > 0).slice(0, 30)
  if (held.length === 0) return []

  const since = Date.now() - DAYS * 86_400_000
  const bars = await getBarsMany(held.map((p) => p.symbol))
  const series = held.map((p) =>
    (bars[p.symbol.toUpperCase()] ?? [])
      .filter((b) => b.t >= since)
      .map((b) => ({ d: new Date(b.t).toISOString().slice(0, 10), c: b.c }))
  )
  const dateSet = new Set<string>()
  series.forEach((rows) => rows.forEach((r) => dateSet.add(r.d)))
  const dates = [...dateSet].sort()
  if (dates.length === 0) return []

  const maps = series.map((rows) => {
    const m = new Map<string, number>()
    rows.forEach((r) => m.set(r.d, r.c))
    return m
  })
  const last = held.map(() => 0)

  return dates.map((d) => {
    let v = cash
    held.forEach((p, i) => {
      const c = maps[i].get(d)
      if (c != null) last[i] = c
      v += p.quantity * last[i]
    })
    return { t: new Date(d + "T20:00:00Z").getTime(), v }
  })
}
