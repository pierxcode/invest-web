import { NextResponse } from "next/server"
import { getQuotesMap, quotesDate } from "@/lib/market/data"

// Quotes for a set of symbols, used to value the portfolio. Prices are the
// latest session's close (see lib/market), plus the day's percentage change.
// `asOf` is the session date so clients can label the price honestly.

export async function GET(req: Request) {
  const url = new URL(req.url)
  const symbols = (url.searchParams.get("symbols") ?? "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 100)

  const prices: Record<string, number> = {}
  const changes: Record<string, number> = {}
  if (symbols.length === 0) return NextResponse.json({ prices, changes })

  const [quotes, asOf] = await Promise.all([getQuotesMap(symbols), quotesDate()])
  let live = false
  for (const [sym, q] of Object.entries(quotes)) {
    prices[sym] = q.price
    if (q.changePct != null) changes[sym] = q.changePct
    if (q.live) live = true
  }
  return NextResponse.json({ prices, changes, asOf, delay: live ? "delayed" : "eod" })
}
