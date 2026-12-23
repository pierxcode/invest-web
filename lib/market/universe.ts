// The symbols the sync job keeps price history and company details for:
// everything the site shows by name, most visible first (the job works through
// this list in order, so the top of it is filled first). Symbols users hold and
// symbols visitors look up are added by the sync route.

import { COMPANIES } from "@/lib/companies"
import { COMPARISONS } from "@/lib/comparisons"
import { INDUSTRIES } from "@/lib/industries"
import { INVESTORS } from "@/lib/investors"
import { MARKET_SYMBOLS } from "@/lib/market"
import { SECTORS } from "@/lib/sectors"

export function siteUniverse(): string[] {
  const companies = [...COMPANIES].sort((a, b) => b.cap - a.cap).map((c) => c.symbol)
  return [
    ...new Set([
      ...MARKET_SYMBOLS,
      ...companies.slice(0, 120),
      ...INDUSTRIES.flatMap((i) => [i.proxy, ...i.stocks.map((s) => s.symbol)]),
      ...SECTORS.flatMap((s) => s.stocks.map((x) => x.symbol)),
      ...INVESTORS.flatMap((i) => i.holdings.map((h) => h.symbol)),
      ...COMPARISONS.flatMap((c) => [c.a, c.b]),
      ...companies,
    ]),
  ]
}
