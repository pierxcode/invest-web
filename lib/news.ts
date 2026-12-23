// Market news, read from the synced market store (one API call refreshes the
// whole feed; per-ticker news is that same feed filtered by ticker).

import { getNewsItems } from "@/lib/market/data"

export interface NewsItem {
  id: string
  title: string
  publisher: string
  publisherLogo?: string
  url: string
  published: string
  tickers: string[]
  image?: string
  description?: string
}

export async function getMarketNews(limit = 24): Promise<NewsItem[]> {
  return (await getNewsItems()).slice(0, limit).map((n) => ({ ...n, tickers: n.tickers.slice(0, 4) }))
}

export async function getTickerNews(symbol: string, limit = 6): Promise<NewsItem[]> {
  const sym = symbol.toUpperCase()
  return (await getNewsItems())
    .filter((n) => n.tickers.includes(sym))
    .slice(0, limit)
    .map((n) => ({ ...n, tickers: n.tickers.slice(0, 4) }))
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  const diff = Date.now() - then
  const m = Math.floor(diff / 60_000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d ago`
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}
