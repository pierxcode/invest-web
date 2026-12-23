// Quarterly fundamentals (revenue + EPS), read from the synced market store.
// Empty when the data plan does not include financials.

import { getStoredFinancials } from "@/lib/market/data"

export interface FinancialPeriod {
  label: string // e.g. "Q2 '25"
  revenue: number | null
  eps: number | null
}

export async function getFinancials(symbol: string): Promise<FinancialPeriod[]> {
  return getStoredFinancials(symbol)
}
