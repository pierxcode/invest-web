import Link from "next/link"
import type { MarketStock } from "@/lib/market"
import { CompanyLogo } from "@/components/company-logo"

export interface Shortlist {
  slug: string
  name: string
  blurb: string
  stocks: MarketStock[]
}

/**
 * "Top companies in AI", "Top companies in Biotech" — the Coworksurf
 * stays-in-a-city pattern applied to themes. A shortlist someone recognises
 * gets them to a stock; a universe of 10,000 does not.
 */
export function SectorShortlists({ lists }: { lists: Shortlist[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {lists.map((l) => (
        <div key={l.slug} className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">Top companies in {l.name}</h3>
            <Link
              href={`/market/sectors/${l.slug}`}
              className="shrink-0 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              All →
            </Link>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">{l.blurb}</p>

          <div className="space-y-0.5">
            {l.stocks.map((s) => {
              const up = (s.changePercent ?? 0) >= 0
              return (
                <Link
                  key={s.symbol}
                  href={`/stocks/${s.symbol}`}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]"
                >
                  <CompanyLogo symbol={s.symbol} size={24} />
                  <span className="w-14 shrink-0 text-[13px] font-semibold text-foreground">{s.symbol}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{s.name}</span>
                  {s.changePercent != null ? (
                    <span className={`shrink-0 text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                      {up ? "+" : ""}
                      {s.changePercent.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs text-muted-foreground">—</span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
