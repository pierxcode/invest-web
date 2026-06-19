// Market news via Polygon's reference news endpoint (same key as everything else).

const API = process.env.POLYGON_API_KEY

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

interface RawNews {
  id: string
  title: string
  publisher?: { name?: string; logo_url?: string }
  article_url: string
  published_utc: string
  tickers?: string[]
  image_url?: string
  description?: string
}

function map(r: RawNews): NewsItem {
  return {
    id: r.id,
    title: r.title,
    publisher: r.publisher?.name ?? "Newswire",
    publisherLogo: r.publisher?.logo_url,
    url: r.article_url,
    published: r.published_utc,
    tickers: (r.tickers ?? []).slice(0, 4),
    image: r.image_url,
    description: r.description,
  }
}

export async function getMarketNews(limit = 24): Promise<NewsItem[]> {
  if (!API) return []
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/reference/news?order=desc&limit=${limit}&sort=published_utc&apiKey=${API}`,
      { next: { revalidate: 300 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { results?: RawNews[] }
    return (j.results ?? []).map(map)
  } catch {
    return []
  }
}

export async function getTickerNews(symbol: string, limit = 6): Promise<NewsItem[]> {
  if (!API) return []
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/reference/news?ticker=${symbol}&order=desc&limit=${limit}&sort=published_utc&apiKey=${API}`,
      { next: { revalidate: 600 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { results?: RawNews[] }
    return (j.results ?? []).map(map)
  } catch {
    return []
  }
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
