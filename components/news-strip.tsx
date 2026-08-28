import { ArrowUpRight } from "lucide-react"
import { geoTimeAgo, type GeoItem } from "@/lib/geonews"

/**
 * Six headlines, as context rather than a destination. The full News tab is off
 * the nav — this keeps the useful part of it on the page people actually land on.
 */
export function NewsStrip({ items }: { items: GeoItem[] }) {
  if (items.length === 0) return null

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {items.map((n, i) => (
        <a
          key={n.url}
          href={n.url}
          target="_blank"
          rel="noreferrer"
          className={`group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03] sm:px-5 ${
            i > 0 ? "border-t border-border" : ""
          }`}
        >
          <span className="hidden w-16 shrink-0 font-mono text-[11px] text-muted-foreground sm:block">
            {geoTimeAgo(n.published)}
          </span>
          <span className="min-w-0 flex-1 text-[13px] leading-snug text-foreground sm:truncate">{n.title}</span>
          <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:flex">
            {n.source}
            <ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </a>
      ))}
    </div>
  )
}
