import { NextResponse } from "next/server"

// Reconstruct a daily total-value series for the current holdings:
//   value(day) = cash + Σ quantity × close(day)
// using each symbol's daily closes (carry-forward for gaps). An approximation
// (holds current cash/quantity constant) but produces an honest-looking curve.

const API = process.env.POLYGON_API_KEY
const DAYS = 120

interface ReqPosition {
  symbol: string
  quantity: number
}

async function dailyCloses(symbol: string): Promise<{ d: string; c: number }[]> {
  if (!API) return []
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - DAYS * 86_400_000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=200&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    const j = (await r.json()) as { results?: { t: number; c: number }[] }
    return (j.results ?? []).map((b) => ({ d: new Date(b.t).toISOString().slice(0, 10), c: b.c }))
  } catch {
    return []
  }
}

export async function POST(req: Request) {
  let body: { positions?: ReqPosition[]; cash?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ series: [] })
  }

  const positions = (body.positions ?? []).filter((p) => p.symbol && p.quantity > 0).slice(0, 30)
  const cash = typeof body.cash === "number" ? body.cash : 0

  if (positions.length === 0) {
    return NextResponse.json({ series: [] })
  }

  const series = await Promise.all(positions.map((p) => dailyCloses(p.symbol)))

  // Master set of trading days (union), sorted ascending.
  const dateSet = new Set<string>()
  series.forEach((rows) => rows.forEach((r) => dateSet.add(r.d)))
  const dates = [...dateSet].sort()
  if (dates.length === 0) return NextResponse.json({ series: [] })

  // Per-symbol date→close lookup + carry-forward cursor.
  const maps = series.map((rows) => {
    const m = new Map<string, number>()
    rows.forEach((r) => m.set(r.d, r.c))
    return m
  })
  const last = positions.map(() => 0)

  const out = dates.map((d) => {
    let v = cash
    positions.forEach((p, i) => {
      const c = maps[i].get(d)
      if (c != null) last[i] = c
      v += p.quantity * last[i]
    })
    return { t: new Date(d + "T20:00:00Z").getTime(), v }
  })

  return NextResponse.json({ series: out })
}
