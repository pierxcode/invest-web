// Geopolitics & macro headlines via Google News RSS (public, no key).

export interface GeoItem {
  title: string
  url: string
  source: string
  published: number
}

export async function getGeoNews(limit = 8): Promise<GeoItem[]> {
  const q = encodeURIComponent("geopolitics OR economy OR Federal Reserve OR markets stocks")
  try {
    const r = await fetch(`https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; investapp/1.0)" },
      next: { revalidate: 600 },
    })
    if (!r.ok) return []
    const xml = await r.text()
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? []
    const out: GeoItem[] = []
    for (const block of items.slice(0, limit + 4)) {
      const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""
      const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ""
      const source = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "Google News"
      const pub = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? ""
      const title = decode(rawTitle).replace(new RegExp(`\\s*-\\s*${escapeReg(decode(source))}\\s*$`), "").trim()
      if (!title || !link) continue
      out.push({ title, url: link.trim(), source: decode(source), published: pub ? Date.parse(pub) : Date.now() })
    }
    return out.slice(0, limit)
  } catch {
    return []
  }
}

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim()
}

function escapeReg(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function geoTimeAgo(ms: number): string {
  const m = Math.floor((Date.now() - ms) / 60_000)
  if (m < 60) return `${Math.max(1, m)}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
