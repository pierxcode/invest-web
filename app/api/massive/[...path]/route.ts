import { NextResponse } from "next/server"
import { COMPANIES } from "@/lib/companies"
import {
  getBars,
  getDetails,
  getNewsItems,
  getQuotesMap,
  getStoredFinancials,
  searchTickers,
  type EodQuote,
} from "@/lib/market/data"

// The iOS app was written against the Massive (Polygon) REST API. This route
// answers the same paths in the same JSON shapes, but from the synced store, so
// the app only needs its base URL changed and no API key ships inside it.
//
// Prices are end of day: `day` is the latest session, `prevDay` the one before.
// Intraday bars, analyst ratings, dividends and crypto are not stored and
// return empty results, which the app already treats as "no data".

export const dynamic = "force-dynamic"

const json = (body: unknown, maxAge = 300) =>
  NextResponse.json(body, { headers: { "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=600` } })

function snapshot(symbol: string, q: EodQuote) {
  const prev = q.prevClose ?? q.price
  const change = q.changePct != null ? q.price - q.price / (1 + q.changePct / 100) : 0
  return {
    ticker: symbol,
    todaysChange: Math.round(change * 10_000) / 10_000,
    todaysChangePerc: q.changePct ?? 0,
    day: { o: q.open ?? q.price, h: q.high ?? q.price, l: q.low ?? q.price, c: q.price, v: q.volume ?? 0 },
    prevDay: { o: prev, h: prev, l: prev, c: prev, v: 0 },
    lastTrade: { p: q.price },
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const p = "/" + path.join("/")
  const query = new URL(req.url).searchParams
  let m: RegExpMatchArray | null

  // Quotes: one symbol or a comma-separated list.
  if ((m = p.match(/^\/v2\/snapshot\/locale\/us\/markets\/stocks\/tickers\/([A-Za-z.]+)$/))) {
    const sym = m[1].toUpperCase()
    const q = (await getQuotesMap([sym]))[sym]
    return q ? json({ status: "OK", ticker: snapshot(sym, q) }) : json({ status: "NOT_FOUND", message: `No data for ${sym}` })
  }
  if (p === "/v2/snapshot/locale/us/markets/stocks/tickers") {
    const symbols = (query.get("tickers") ?? "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 250)
    const quotes = await getQuotesMap(symbols)
    return json({ status: "OK", tickers: symbols.filter((s) => quotes[s]).map((s) => snapshot(s, quotes[s])) })
  }
  if (p === "/v2/snapshot/locale/global/markets/crypto/tickers") return json({ status: "OK", tickers: [] })

  // Daily (and weekly) bars.
  if ((m = p.match(/^\/v2\/aggs\/ticker\/([A-Za-z.]+)\/range\/(\d+)\/(minute|hour|day|week|month)\/(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})$/))) {
    const sym = m[1].toUpperCase()
    const span = m[3]
    if (span === "minute" || span === "hour") return json({ status: "OK", ticker: sym, resultsCount: 0, results: [] })
    const from = Date.parse(m[4] + "T00:00:00Z")
    const to = Date.parse(m[5] + "T23:59:59Z")
    let bars = (await getBars(sym)).filter((b) => b.t >= from && b.t <= to)
    if (span === "week" || span === "month") {
      const bucket = (t: number) => {
        const d = new Date(t)
        if (span === "month") return `${d.getUTCFullYear()}-${d.getUTCMonth()}`
        return String(Math.floor((t / 86_400_000 + 3) / 7)) // weeks starting Monday
      }
      const last = new Map<string, (typeof bars)[number]>()
      for (const b of bars) last.set(bucket(b.t), b)
      bars = [...last.values()]
    }
    const limit = Math.max(1, Math.min(Number(query.get("limit") ?? 5000) || 5000, 5000))
    const results = bars.slice(-limit).map((b) => ({ t: b.t, o: b.c, h: b.c, l: b.c, c: b.c, v: 0 }))
    return json({ status: "OK", ticker: sym, resultsCount: results.length, results })
  }
  if ((m = p.match(/^\/v2\/aggs\/ticker\/([A-Za-z.]+)\/prev$/))) {
    const sym = m[1].toUpperCase()
    const q = (await getQuotesMap([sym]))[sym]
    const results = q ? [{ T: sym, o: q.open ?? q.price, h: q.high ?? q.price, l: q.low ?? q.price, c: q.price, v: q.volume ?? 0 }] : []
    return json({ status: "OK", ticker: sym, resultsCount: results.length, results })
  }

  // Search and company details.
  if (p === "/v3/reference/tickers") {
    const limit = Math.max(1, Math.min(Number(query.get("limit") ?? 20) || 20, 50))
    const found = await searchTickers(query.get("search") ?? "", limit, COMPANIES)
    return json(
      { status: "OK", results: found.map((r) => ({ ticker: r.symbol, name: r.name, market: "stocks", locale: "us", type: "CS", currency_name: "usd", active: true })) },
      3600
    )
  }
  if ((m = p.match(/^\/v3\/reference\/tickers\/([A-Za-z.]+)$/))) {
    const sym = m[1].toUpperCase()
    const d = await getDetails(sym)
    const company = COMPANIES.find((c) => c.symbol === sym)
    if (!d && !company) return json({ status: "NOT_FOUND" })
    return json(
      {
        status: "OK",
        results: {
          ticker: sym,
          name: d?.name ?? company?.name,
          market: "stocks",
          locale: "us",
          description: d?.description,
          market_cap: d?.market_cap ?? (company ? company.cap * 1e9 : undefined),
          weighted_shares_outstanding: d?.shares,
          share_class_shares_outstanding: d?.shares,
          total_employees: d?.total_employees,
          homepage_url: d?.homepage_url,
          primary_exchange: d?.primary_exchange,
          currency_name: d?.currency_name ?? "usd",
        },
      },
      3600
    )
  }

  // Financials, news; things we do not store.
  if (p === "/vX/reference/financials") {
    const sym = (query.get("ticker") ?? "").toUpperCase()
    const limit = Math.max(1, Math.min(Number(query.get("limit") ?? 4) || 4, 8))
    const periods = (await getStoredFinancials(sym)).slice(-limit).reverse() // newest first, like the API
    return json(
      {
        status: "OK",
        results: periods.map((f) => ({
          fiscal_period: f.label.split(" ")[0],
          fiscal_year: f.label.includes("'") ? "20" + f.label.split("'")[1] : "",
          financials: {
            income_statement: {
              ...(f.revenue != null ? { revenues: { value: f.revenue, unit: "USD" } } : {}),
              ...(f.netIncome != null ? { net_income_loss: { value: f.netIncome, unit: "USD" } } : {}),
              ...(f.eps != null ? { diluted_earnings_per_share: { value: f.eps, unit: "USD / shares" } } : {}),
            },
          },
        })),
      },
      3600
    )
  }
  if (p === "/v2/reference/news") {
    const sym = (query.get("ticker") ?? "").toUpperCase()
    const limit = Math.max(1, Math.min(Number(query.get("limit") ?? 10) || 10, 50))
    const items = (await getNewsItems()).filter((n) => !sym || n.tickers.includes(sym)).slice(0, limit)
    return json({
      status: "OK",
      results: items.map((n) => ({
        id: n.id,
        title: n.title,
        description: n.description,
        article_url: n.url,
        published_utc: n.published,
        image_url: n.image,
        tickers: n.tickers,
        publisher: { name: n.publisher, logo_url: n.publisherLogo },
      })),
    })
  }
  if (p.startsWith("/v2/reference/dividends") || p === "/benzinga/v1/ratings") return json({ status: "OK", results: [] }, 3600)

  return NextResponse.json({ status: "NOT_FOUND", message: "Unsupported endpoint" }, { status: 404 })
}
