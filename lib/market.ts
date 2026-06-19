import type { ChartPoint } from "@/lib/chart/engine"

// Server-side market data for the collection page. Uses Polygon (same source as
// the stock page), with Next fetch caching so we don't hammer the API.

const API = process.env.POLYGON_API_KEY

export interface MarketStock {
  symbol: string
  name: string
  price: number | null
  changePercent: number | null
  spark: ChartPoint[]
}

const POPULAR: { symbol: string; name: string }[] = [
  { symbol: "AAPL", name: "Apple" },
  { symbol: "MSFT", name: "Microsoft" },
  { symbol: "NVDA", name: "NVIDIA" },
  { symbol: "AMZN", name: "Amazon" },
  { symbol: "GOOGL", name: "Alphabet" },
  { symbol: "META", name: "Meta Platforms" },
  { symbol: "TSLA", name: "Tesla" },
  { symbol: "AMD", name: "Advanced Micro Devices" },
  { symbol: "NFLX", name: "Netflix" },
  { symbol: "PLTR", name: "Palantir" },
]

interface SnapshotTicker {
  ticker: string
  todaysChangePerc?: number
  day?: { c?: number }
  prevDay?: { c?: number }
  lastTrade?: { p?: number }
}

async function fetchSnapshot(symbols: string[]): Promise<Record<string, SnapshotTicker>> {
  if (!API) return {}
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers?tickers=${symbols.join(",")}&apiKey=${API}`,
      { next: { revalidate: 60 } }
    )
    if (!r.ok) return {}
    const j = (await r.json()) as { tickers?: SnapshotTicker[] }
    const map: Record<string, SnapshotTicker> = {}
    for (const t of j.tickers ?? []) map[t.ticker] = t
    return map
  } catch {
    return {}
  }
}

async function fetchSpark(symbol: string): Promise<ChartPoint[]> {
  if (!API) return []
  const to = new Date()
  const from = new Date(to.getTime() - 40 * 86_400_000)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${fmt(from)}/${fmt(to)}?adjusted=true&sort=asc&limit=40&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { results?: { t: number; c: number }[] }
    return (j.results ?? []).map((b) => ({ t: b.t, v: b.c }))
  } catch {
    return []
  }
}

export interface Mover {
  symbol: string
  price: number | null
  changePercent: number | null
}

async function fetchMovers(direction: "gainers" | "losers"): Promise<Mover[]> {
  if (!API) return []
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/${direction}?apiKey=${API}`,
      { next: { revalidate: 120 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { tickers?: SnapshotTicker[] }
    return (j.tickers ?? [])
      .slice(0, 6)
      .map((t) => ({
        symbol: t.ticker,
        price: [t.lastTrade?.p, t.day?.c, t.prevDay?.c].find((v) => v != null && v > 0) ?? null,
        changePercent: t.todaysChangePerc ?? null,
      }))
  } catch {
    return []
  }
}

export async function getMovers(): Promise<{ gainers: Mover[]; losers: Mover[] }> {
  const [gainers, losers] = await Promise.all([fetchMovers("gainers"), fetchMovers("losers")])
  return { gainers, losers }
}

export async function getPopular(): Promise<MarketStock[]> {
  const symbols = POPULAR.map((p) => p.symbol)
  const [snap, sparks] = await Promise.all([fetchSnapshot(symbols), Promise.all(symbols.map(fetchSpark))])

  return POPULAR.map((p, i) => {
    const s = snap[p.symbol]
    const spark = sparks[i] ?? []
    const lastClose = spark.length ? spark[spark.length - 1].v : null
    const prevClose = spark.length >= 2 ? spark[spark.length - 2].v : null

    // Prefer the live snapshot; fall back to the latest daily close from the
    // aggregates (the snapshot endpoint returns zeros when the market is closed
    // or on limited plans — which is why every price was $0.00).
    const snapPrice = [s?.lastTrade?.p, s?.day?.c, s?.prevDay?.c].find((v) => v != null && v > 0) ?? null
    const price = snapPrice ?? lastClose

    const snapChange = s?.todaysChangePerc
    const changePercent =
      snapChange != null && snapChange !== 0
        ? snapChange
        : price != null && prevClose && prevClose > 0
          ? ((price - prevClose) / prevClose) * 100
          : null

    return { symbol: p.symbol, name: p.name, price, changePercent, spark }
  })
}
