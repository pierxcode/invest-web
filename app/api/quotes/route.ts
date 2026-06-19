import { NextResponse } from "next/server"

// Live-ish quotes for a set of symbols. Snapshot first, with a per-symbol
// previous-close fallback (snapshot returns zeros when the market's closed or
// on limited plans). Used to value the portfolio.

const API = process.env.POLYGON_API_KEY

interface SnapTicker {
  ticker: string
  todaysChangePerc?: number
  day?: { c?: number }
  prevDay?: { c?: number }
  lastTrade?: { p?: number }
}

async function prevClose(symbol: string): Promise<number | null> {
  if (!API) return null
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apiKey=${API}`,
      { next: { revalidate: 300 } }
    )
    const j = await r.json()
    return j.results?.[0]?.c ?? null
  } catch {
    return null
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const symbols = (url.searchParams.get("symbols") ?? "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 50)

  const prices: Record<string, number> = {}
  const changes: Record<string, number> = {}
  if (!API || symbols.length === 0) {
    return NextResponse.json({ prices, changes })
  }

  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers?tickers=${symbols.join(",")}&apiKey=${API}`,
      { next: { revalidate: 30 } }
    )
    const j = (await r.json()) as { tickers?: SnapTicker[] }
    for (const t of j.tickers ?? []) {
      const p = [t.lastTrade?.p, t.day?.c, t.prevDay?.c].find((v) => v != null && v > 0)
      if (p != null) prices[t.ticker] = p
      if (t.todaysChangePerc != null) changes[t.ticker] = t.todaysChangePerc
    }
  } catch {
    /* fall through to per-symbol fallback */
  }

  // Backfill any symbol the snapshot didn't price.
  const missing = symbols.filter((s) => prices[s] == null)
  await Promise.all(
    missing.map(async (s) => {
      const p = await prevClose(s)
      if (p != null) prices[s] = p
    })
  )

  return NextResponse.json({ prices, changes })
}
