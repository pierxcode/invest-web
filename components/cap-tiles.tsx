import Link from "next/link"
import type { MarketStock } from "@/lib/market"
import { Sparkline } from "@/components/chart/sparkline"
import { CompanyLogo } from "@/components/company-logo"

export interface CapTile {
  symbol: string
  name: string
  cap: number // USD billions
  quote?: MarketStock
}

function fmtCap(b: number) {
  if (b >= 1000) return "$" + (b / 1000).toFixed(2) + "T"
  if (b >= 10) return "$" + Math.round(b) + "B"
  return "$" + b.toFixed(1) + "B"
}

/**
 * The largest companies as full market tiles — same shape as the world indices,
 * so "here's a thing and how it moved" reads one way across the page. Replaces
 * the old compact rows, which showed a cap and nothing else.
 */
export function CapTiles({ tiles }: { tiles: CapTile[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tiles.map((t, i) => {
        const change = t.quote?.changePercent ?? null
        const up = (change ?? 0) >= 0
        return (
          <Link
            key={t.symbol}
            href={`/stocks/${t.symbol}`}
            className="flex flex-col rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <CompanyLogo symbol={t.symbol} size={28} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{t.symbol}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{t.name}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                #{i + 1}
              </span>
            </div>

            <div className="mt-3">
              <Sparkline points={t.quote?.spark ?? []} up={up} width={300} height={38} className="w-full" />
            </div>

            <div className="mt-3 flex items-end justify-between gap-2">
              <span className="text-lg font-bold tabular-nums text-white">{fmtCap(t.cap)}</span>
              {change != null && (
                <span className={`text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                  {up ? "+" : ""}
                  {change.toFixed(2)}%
                </span>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
