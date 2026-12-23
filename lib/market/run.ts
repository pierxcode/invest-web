// Entry point for running one sync step from a route: the site's own symbol
// list plus whatever users currently hold.

import { createClient } from "@supabase/supabase-js"
import { runSync } from "./sync"
import { siteUniverse } from "./universe"

/** Symbols users currently hold, so their portfolios can always be priced. */
async function heldSymbols(): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return []
  try {
    const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    const { data } = await db.from("positions").select("symbol").limit(5000)
    return [...new Set((data ?? []).map((p) => String(p.symbol).toUpperCase()))]
  } catch {
    return []
  }
}

export async function syncMarketData(force = false) {
  const universe = [...siteUniverse(), ...(await heldSymbols())]
  return runSync({ universe, force })
}

