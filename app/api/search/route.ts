import { NextResponse } from "next/server"

// Ticker search via Polygon reference tickers (name or symbol).

const API = process.env.POLYGON_API_KEY

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim()
  if (!API || !q || q.length < 1) return NextResponse.json({ results: [] })
  try {
    const r = await fetch(
      `https://api.polygon.io/v3/reference/tickers?search=${encodeURIComponent(q)}&active=true&market=stocks&limit=8&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    const j = (await r.json()) as { results?: { ticker: string; name: string }[] }
    const results = (j.results ?? []).map((t) => ({ symbol: t.ticker, name: t.name }))
    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ results: [] })
  }
}
