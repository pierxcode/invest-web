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

export async function getLiveCaps(symbols: string[]): Promise<Record<string, number>> {
  const entries = await Promise.all(symbols.map(async (s) => [s, await capFor(s)] as const))
  const out: Record<string, number> = {}
  for (const [s, c] of entries) if (c != null) out[s] = c
  return out
}
