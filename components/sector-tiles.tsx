import Link from "next/link"
import { SECTORS } from "@/lib/sectors"

/** Clean sector browse tiles (emoji icons), linking to sector pages. */
export function SectorTiles() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {SECTORS.map((s) => (
        <Link
          key={s.slug}
          href={`/market/sectors/${s.slug}`}
          className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-xl">
            {s.emoji}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.stocks.length} stocks</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
