// Live market capitalisations from Polygon, cached for a day. Returns caps in
// USD billions (to match the `cap` unit on COMPANIES). Used to rank the
// /companies page and the market-page "largest companies" strip so the numbers
// stay current instead of drifting from the hardcoded seed values.

const API = process.env.POLYGON_API_KEY

async function capFor(symbol: string): Promise<number | null> {
  try {
    const r = await fetch(`https://api.polygon.io/v3/reference/tickers/${symbol}?apiKey=${API}`, {
      next: { revalidate: 86400 },
    })
    if (!r.ok) return null
    const d = (await r.json())?.results
    const cap = d?.market_cap
    return typeof cap === "number" && cap > 0 ? cap / 1e9 : null
  } catch {
    return null
  }
}

// Concurrency-limited so a 500-symbol ranking page doesn't fire 500 requests at
// once (the daily fetch cache means this only actually hits Polygon once a day).
export async function getLiveCaps(symbols: string[], concurrency = 24): Promise<Record<string, number>> {
  const out: Record<string, number> = {}
  for (let i = 0; i < symbols.length; i += concurrency) {
    const batch = symbols.slice(i, i + concurrency)
    const caps = await Promise.all(batch.map(capFor))
    batch.forEach((s, j) => {
      if (caps[j] != null) out[s] = caps[j] as number
    })
  }
  return out
}
