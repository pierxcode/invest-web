import Link from "next/link"
import type { MarketStock } from "@/lib/market"
import { Sparkline } from "@/components/chart/sparkline"
import { CompanyLogo } from "@/components/company-logo"
import { Badge } from "@/components/ui/badge"

/** Uniform-height market card: logo, name, 2-line description, sparkline, price, delta. */
export function StockCard({ s }: { s: MarketStock }) {
  const up = (s.changePercent ?? 0) >= 0
  return (
    <Link
      href={`/stocks/${s.symbol}`}
      className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-zinc-700"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo symbol={s.symbol} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate font-semibold text-foreground">{s.symbol}</span>
            <span className="shrink-0 font-mono text-sm tabular-nums text-foreground">
              {s.price != null ? `$${s.price.toFixed(2)}` : "—"}
            </span>
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span className="truncate text-xs text-muted-foreground">{s.name}</span>
            {s.changePercent != null ? (
              <Badge variant={up ? "success" : "danger"} className="shrink-0">
                {up ? "+" : ""}
                {s.changePercent.toFixed(2)}%
              </Badge>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-muted-foreground">{s.desc ?? ""}</p>

      <div className="mt-auto pt-3">
        <Sparkline points={s.spark} up={up} width={300} height={44} className="w-full" />
      </div>
    </Link>
  )
}
