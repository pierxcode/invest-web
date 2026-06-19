"use client"

import { Star } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"

export default function WatchButton({ symbol }: { symbol: string }) {
  const { hydrated, watchlist, toggleWatch } = usePortfolio()
  const watched = watchlist.includes(symbol)
  if (!hydrated) return null

  return (
    <button
      onClick={() => toggleWatch(symbol)}
      aria-pressed={watched}
      aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
        watched
          ? "border-warning/40 bg-warning/10 text-warning"
          : "border-border bg-card text-muted-foreground hover:text-foreground"
      }`}
    >
      <Star size={13} fill={watched ? "currentColor" : "none"} />
      {watched ? "Watching" : "Watch"}
    </button>
  )
}
