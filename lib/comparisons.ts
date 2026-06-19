// Curated, high-search stock comparisons. These get pre-rendered and linked
// internally; any other /compare/{a}-vs-{b} still renders on demand (ISR).

export interface Comparison {
  a: string
  b: string
}

export const COMPARISONS: Comparison[] = [
  // Mega-cap tech rivalries
  { a: "AAPL", b: "MSFT" },
  { a: "NVDA", b: "AMD" },
  { a: "GOOGL", b: "META" },
  { a: "AMZN", b: "MSFT" },
  { a: "MSFT", b: "GOOGL" },
  { a: "NVDA", b: "AVGO" },
  { a: "AAPL", b: "GOOGL" },
  { a: "META", b: "SNAP" },
  { a: "NVDA", b: "INTC" },
  { a: "AMD", b: "INTC" },
  // EV / autos
  { a: "TSLA", b: "RIVN" },
  { a: "TSLA", b: "F" },
  { a: "F", b: "GM" },
  // Streaming / media
  { a: "NFLX", b: "DIS" },
  // Payments / fintech
  { a: "V", b: "MA" },
  { a: "PYPL", b: "SQ" },
  // Retail
  { a: "WMT", b: "COST" },
  { a: "AMZN", b: "WMT" },
  { a: "HD", b: "LOW" },
  // Beverages
  { a: "KO", b: "PEP" },
  // Banks
  { a: "JPM", b: "BAC" },
  { a: "GS", b: "MS" },
  // Pharma / health
  { a: "PFE", b: "MRK" },
  { a: "LLY", b: "NVO" },
  { a: "UNH", b: "CVS" },
  // Energy
  { a: "XOM", b: "CVX" },
  // Enterprise / cloud
  { a: "CRM", b: "ORCL" },
  { a: "ADBE", b: "CRM" },
  // Telecom
  { a: "T", b: "VZ" },
  // Semis
  { a: "TSM", b: "NVDA" },
  { a: "QCOM", b: "AVGO" },
]

export function compareSlug(a: string, b: string) {
  return `${a.toLowerCase()}-vs-${b.toLowerCase()}`
}

// Parse "aapl-vs-msft" → ["AAPL", "MSFT"]. Returns null if malformed.
export function parseCompareSlug(slug: string): [string, string] | null {
  const m = slug.toLowerCase().match(/^([a-z.]{1,6})-vs-([a-z.]{1,6})$/)
  if (!m) return null
  const a = m[1].toUpperCase()
  const b = m[2].toUpperCase()
  if (a === b) return null
  return [a, b]
}
