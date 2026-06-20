// Shared, lightweight stock summary used by the /compare pages (and anywhere
// else that needs a compact snapshot without rebuilding the full stock page).
// Resilient: falls back to the curated COMPANIES list so a known top company
// always renders with at least a name + market cap.

import { getFinancials } from "./financials"
import { computeRating } from "./rating"
import { COMPANIES } from "./companies"
import type { ChartPoint } from "./chart/engine"

const API = process.env.POLYGON_API_KEY

export interface StockSummary {
  symbol: string
  name: string
  sector?: string
  price: number | null
  changePct: number | null // most-recent day change
  marketCap: number | null // in USD
  pe: number | null
  ret1y: number | null
  verdict: "Buy" | "Hold" | "Sell"
  score: number
  description?: string
  series: ChartPoint[] // ~1y of daily closes, downsampled (for compare charts)
}

async function fetchJson(url: string, revalidate: number): Promise<any | null> {
  try {
    const r = await fetch(url, { next: { revalidate } })
    if (!r.ok) return null
    return await r.json()
  } catch {
    return null
  }
}

export async function getStockSummary(symbol: string): Promise<StockSummary | null> {
  const sym = symbol.toUpperCase()
  const company = COMPANIES.find((c) => c.symbol === sym)

  const to = new Date().toISOString().slice(0, 10)
  const from = new Date(Date.now() - 5 * 365 * 86400000).toISOString().slice(0, 10)

  const [details, hist, snap, financials] = await Promise.all([
    fetchJson(`https://api.polygon.io/v3/reference/tickers/${sym}?apiKey=${API}`, 3600),
    fetchJson(`https://api.polygon.io/v2/aggs/ticker/${sym}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=2000&apiKey=${API}`, 3600),
    fetchJson(`https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers/${sym}?apiKey=${API}`, 60),
    getFinancials(sym),
  ])

  const d = details?.results
  if (!d && !company) return null

  const bars: { t: number; c: number }[] = (hist?.results ?? []).filter((b: { c: number }) => b.c > 0)
  const closes: number[] = bars.map((b) => b.c)
  const lastClose = closes.length ? closes[closes.length - 1] : null
  const t = snap?.ticker
  const live = [t?.lastTrade?.p, t?.min?.c, t?.day?.c, t?.prevDay?.c].find((v: unknown) => typeof v === "number" && (v as number) > 0) as number | undefined
  const price = live ?? lastClose

  // Day change: live vs last close, else last two closes.
  let changePct: number | null = null
  if (price != null) {
    const base = live && live !== lastClose ? lastClose : closes.length >= 2 ? closes[closes.length - 2] : null
    if (base && base > 0) changePct = ((price - base) / base) * 100
  }

  // 1-year return.
  let ret1y: number | null = null
  if (price != null && closes.length > 252) {
    const past = closes[closes.length - 1 - 252]
    if (past > 0) ret1y = ((price - past) / past) * 100
  }

  // TTM P/E.
  const epsSeq = financials.map((f) => f.eps).filter((v): v is number => v != null)
  const ttmEps = epsSeq.length >= 4 ? epsSeq.slice(-4).reduce((a, b) => a + b, 0) : null
  const pe = ttmEps && ttmEps > 0 && price ? price / ttmEps : null

  const rating = computeRating({ closes, financials, pe })

  // ~1y of closes, downsampled to ≤64 points for a lightweight compare chart.
  const lastYear = bars.slice(-252)
  const step = Math.max(1, Math.ceil(lastYear.length / 64))
  const series: ChartPoint[] = lastYear.filter((_, i) => i % step === 0).map((b) => ({ t: b.t, v: b.c }))
  if (lastYear.length && series[series.length - 1]?.t !== lastYear[lastYear.length - 1].t) {
    const last = lastYear[lastYear.length - 1]
    series.push({ t: last.t, v: last.c })
  }

  return {
    symbol: sym,
    name: d?.name ?? company?.name ?? sym,
    sector: company?.sector,
    price,
    changePct,
    marketCap: d?.market_cap ?? (company ? company.cap * 1e9 : null),
    pe,
    ret1y,
    verdict: rating.verdict,
    score: rating.score,
    description: d?.description,
    series,
  }
}
