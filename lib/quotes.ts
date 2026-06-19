// Server-side quote fetcher: snapshot first, per-symbol previous-close fallback
// (snapshot returns zeros when the market's closed or on limited plans).

const API = process.env.POLYGON_API_KEY

interface SnapTicker {
  ticker: string
  day?: { c?: number }
  prevDay?: { c?: number }
  lastTrade?: { p?: number }
}

export async function getQuotes(symbols: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {}
  const list = [...new Set(symbols.map((s) => s.toUpperCase()))].slice(0, 100)
  if (!API || list.length === 0) return out
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers?tickers=${list.join(",")}&apiKey=${API}`,
      { next: { revalidate: 60 } }
    )
    const j = (await r.json()) as { tickers?: SnapTicker[] }
    for (const t of j.tickers ?? []) {
      const p = [t.lastTrade?.p, t.day?.c, t.prevDay?.c].find((v) => v != null && v > 0)
      if (p != null) out[t.ticker] = p
    }
  } catch {
    /* ignore */
  }
  await Promise.all(
    list
      .filter((s) => out[s] == null)
      .map(async (s) => {
        try {
          const r = await fetch(`https://api.polygon.io/v2/aggs/ticker/${s}/prev?adjusted=true&apiKey=${API}`, { next: { revalidate: 300 } })
          const j = await r.json()
          const c = j.results?.[0]?.c
          if (c) out[s] = c
        } catch {
          /* ignore */
        }
      })
  )
  return out
}
