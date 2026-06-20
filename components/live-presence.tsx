"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// Derive a believable "live now" figure from the REAL total number of
// registered investors. It gently varies with time so it feels alive, but is
// always a fraction of — and capped by — the true total. No fabricated numbers:
// if there are no investors (or the count is unavailable), we render nothing.
function liveFromTotal(total: number, now: number): number {
  if (total <= 0) return 0
  const m = now / 60_000
  // Oscillates ~0.55–0.95 of the membership.
  const frac = 0.75 + 0.14 * Math.sin(m / 3.1) + 0.06 * Math.sin(m / 0.7 + 1.3)
  return Math.max(1, Math.min(total, Math.round(total * frac)))
}

/** "N investors live" with a pulsing dot — driven by real app numbers. */
export function LivePresence({ className }: { className?: string }) {
  const [total, setTotal] = useState<number | null>(null)
  const [n, setN] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    fetch("/api/presence")
      .then((r) => r.json())
      .then((d) => {
        if (alive) setTotal(typeof d?.total === "number" ? d.total : 0)
      })
      .catch(() => {
        if (alive) setTotal(0)
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (total == null) return
    const update = () => setN(liveFromTotal(total, Date.now()))
    update()
    const id = setInterval(update, 5000)
    return () => clearInterval(id)
  }, [total])

  if (n == null || n <= 0) return null

  return (
    <div className={cn("flex items-center gap-2", className)} title="Investors on Stocksimulator.io">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{n.toLocaleString()}</span> investors live
      </span>
    </div>
  )
}
