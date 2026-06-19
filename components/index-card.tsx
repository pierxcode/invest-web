import Link from "next/link"
import type { MarketStock } from "@/lib/market"
import { Sparkline } from "@/components/chart/sparkline"

/** Compact index/commodity card — name-prominent, with price, change, sparkline. */
export function IndexCard({ s }: { s: MarketStock }) {
  const up = (s.changePercent ?? 0) >= 0
  return (
    <Link
      href={`/stocks/${s.symbol}`}
      className="flex flex-col rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-muted-foreground">{s.name}</span>
        {s.changePercent != null && (
          <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${up ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}>
            {up ? "↗ +" : "↘ "}
            {s.changePercent.toFixed(2)}%
          </span>
        )}
      </div>
      <p className="mt-1 text-2xl font-bold tabular-nums text-white">
        {s.price != null ? `$${s.price.toFixed(2)}` : "—"}
      </p>
      <div className="mt-3">
        <Sparkline points={s.spark} up={up} width={300} height={44} className="w-full" />
      </div>
    </Link>
  )
}
