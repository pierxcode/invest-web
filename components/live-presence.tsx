"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const MIN = 1829
const MAX = 5031

// One shared "engine": a smooth deterministic function of wall-clock time, so
// every page/tab shows the SAME count at any given moment (and it drifts over
// time). No shared state needed — time is the single source of truth.
export function liveCount(now: number): number {
  const m = now / 60_000
  const v = 3430 + 900 * Math.sin(m / 6.7) + 520 * Math.sin(m / 2.3 + 1.1) + 300 * Math.sin(m / 0.83 + 2.7)
  return Math.round(Math.max(MIN, Math.min(MAX, v)))
}

const SEED = 3200 // stable value for SSR / first paint

/** "N trading live" with a pulsing dot — consistent across all pages. */
export function LivePresence({ className }: { className?: string }) {
  const [n, setN] = useState<number | null>(null)

  useEffect(() => {
    const update = () => setN(liveCount(Date.now()))
    update()
    const id = setInterval(update, 4000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className={cn("flex items-center gap-2", className)} title="People trading on Stocksimulator.io right now">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{(n ?? SEED).toLocaleString()}</span> trading live
      </span>
    </div>
  )
}
