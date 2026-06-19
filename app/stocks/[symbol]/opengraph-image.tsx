import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = "Stock on Invest"

const API = process.env.POLYGON_API_KEY

async function getData(symbol: string) {
  let name = symbol
  let price: number | null = null
  let changePct: number | null = null
  try {
    const d = await fetch(`https://api.polygon.io/v3/reference/tickers/${symbol}?apiKey=${API}`, { next: { revalidate: 3600 } })
    name = (await d.json())?.results?.name ?? symbol
  } catch {}
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 12 * 86_400_000).toISOString().slice(0, 10)
    const r = await fetch(`https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=12&apiKey=${API}`, { next: { revalidate: 1800 } })
    const res = (await r.json())?.results as { c: number }[] | undefined
    if (res && res.length) {
      price = res[res.length - 1].c
      const prev = res.length >= 2 ? res[res.length - 2].c : null
      if (prev) changePct = ((price - prev) / prev) * 100
    }
  } catch {}
  return { name, price, changePct }
}

export default async function Image(props: { params: Promise<{ symbol: string }> }) {
  const { symbol: raw } = await props.params
  const symbol = raw.toUpperCase().slice(0, 6)
  const { name, price, changePct } = await getData(symbol)
  const up = (changePct ?? 0) >= 0

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", padding: "70px 80px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", width: 44, height: 44, borderRadius: 12, background: "#0a0a0a", border: "1px solid #1f1f1f", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700 }}>I</div>
          <div style={{ display: "flex", color: "#a1a1a1", fontSize: 28, fontWeight: 600 }}>Invest · Stock Simulator</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#a1a1a1", fontSize: 40 }}>{name}</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24, marginTop: 6 }}>
            <div style={{ display: "flex", color: "#fff", fontSize: 96, fontWeight: 800, letterSpacing: "-2px" }}>{symbol}</div>
            {price != null && <div style={{ display: "flex", color: "#fff", fontSize: 64, fontWeight: 700, marginBottom: 10 }}>${price.toFixed(2)}</div>}
            {changePct != null && (
              <div style={{ display: "flex", color: up ? "#2ed3a0" : "#ff4d4d", fontSize: 44, fontWeight: 700, marginBottom: 16 }}>
                {up ? "↑ +" : "↓ "}{changePct.toFixed(2)}%
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", color: "#71717a", fontSize: 28 }}>Practice trading {symbol} with €1,000,000 virtual cash</div>
          <div style={{ display: "flex", background: "#fff", color: "#000", fontSize: 24, fontWeight: 700, padding: "12px 24px", borderRadius: 12 }}>stocksimulator.io</div>
        </div>
      </div>
    ),
    size
  )
}
