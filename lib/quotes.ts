// Server-side quote lookup: symbol -> price, read from the synced market store.

import { getPriceMap } from "@/lib/market/data"

export async function getQuotes(symbols: string[]): Promise<Record<string, number>> {
  return getPriceMap(symbols.slice(0, 500))
}
