// Quarterly fundamentals (revenue + EPS) from Polygon's Stock Financials.
// Cached for a day — fundamentals only change on earnings.

const API = process.env.POLYGON_API_KEY

export interface FinancialPeriod {
  label: string // e.g. "Q2 '25"
  revenue: number | null
  eps: number | null
}

interface RawFinancial {
  fiscal_period?: string
  fiscal_year?: string | number
  financials?: {
    income_statement?: {
      revenues?: { value?: number }
      diluted_earnings_per_share?: { value?: number }
      basic_earnings_per_share?: { value?: number }
    }
  }
}

export async function getFinancials(symbol: string): Promise<FinancialPeriod[]> {
  if (!API) return []
  try {
    const r = await fetch(
      `https://api.polygon.io/vX/reference/financials?ticker=${symbol}&timeframe=quarterly&limit=9&order=desc&sort=period_of_report_date&apiKey=${API}`,
      { next: { revalidate: 86_400 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { results?: RawFinancial[] }
    const periods = (j.results ?? [])
      .map((row): FinancialPeriod => {
        const inc = row.financials?.income_statement ?? {}
        const fp = row.fiscal_period ?? ""
        const fy = String(row.fiscal_year ?? "").slice(-2)
        const rev = inc.revenues?.value
        const eps = inc.diluted_earnings_per_share?.value ?? inc.basic_earnings_per_share?.value
        return {
          label: fy ? `${fp} '${fy}` : fp,
          revenue: typeof rev === "number" ? rev : null,
          eps: typeof eps === "number" ? eps : null,
        }
      })
      .filter((p) => p.revenue != null || p.eps != null)
    // API returns newest-first; reverse to chronological and keep the last 8.
    return periods.reverse().slice(-8)
  } catch {
    return []
  }
}
