// Current market capitalisations in USD billions (to match the `cap` unit on
// COMPANIES): shares outstanding x latest close, from the synced market store.
// Symbols without stored details are simply missing; callers fall back to the
// curated seed values.

import { getDetailsMany } from "@/lib/market/data"

export async function getLiveCaps(symbols: string[]): Promise<Record<string, number>> {
  const details = await getDetailsMany(symbols)
  const out: Record<string, number> = {}
  for (const [sym, d] of Object.entries(details)) {
    if (typeof d.market_cap === "number" && d.market_cap > 0) out[sym] = d.market_cap / 1e9
  }
  return out
}
