"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const MIN = 1829
const MAX = 5031
const SEED = 2847 // stable value for SSR / first paint (no hydration mismatch)

/** "N trading live" with a pulsing dot. Sample data that drifts to feel alive. */
export function LivePresence({ className }: { className?: string }) {
  const [n, setN] = useState<number | null>(null)

  useEffect(() => {
    const rand = () => MIN + Math.floor(Math.random() * (MAX - MIN + 1))
    setN(rand())
    const id = setInterval(() => {
      setN((prev) => {
        const base = prev ?? rand()
        const drift = Math.floor((Math.random() - 0.5) * 80)
        return Math.min(MAX, Math.max(MIN, base + drift))
      })
    }, 4000)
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
