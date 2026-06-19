"use client"

import { useEffect, useState } from "react"
import { Sparkles, Calendar, Rocket, TrendingUp, Flag, Newspaper } from "lucide-react"

interface TimelineEvent {
  date: string
  title: string
  detail: string
  kind: "milestone" | "product" | "earnings" | "market"
}
interface UpcomingEvent {
  when: string
  title: string
  detail: string
}
interface Insight {
  timeline: TimelineEvent[]
  upcoming: UpcomingEvent[]
}

const kindIcon = {
  milestone: Flag,
  product: Rocket,
  earnings: TrendingUp,
  market: Newspaper,
} as const

export default function StockInsight({ symbol }: { symbol: string }) {
  const [data, setData] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    fetch(`/api/stock-insight/${symbol}`)
      .then((r) => r.json())
      .then((j: Insight) => {
        if (alive) setData(j)
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [symbol])

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5 flex items-center gap-2">
        <Sparkles size={14} className="text-muted-foreground" />
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
          {symbol} timeline &amp; what&apos;s next
        </p>
        <span className="ml-auto rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          AI overview
        </span>
      </div>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-white/[0.05]" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-1/3 animate-pulse rounded bg-white/[0.05]" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && data && (
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Timeline */}
          <ol className="relative space-y-5 border-l border-border pl-6">
            {data.timeline.map((e, i) => {
              const Icon = kindIcon[e.kind] ?? Newspaper
              return (
                <li key={i} className="relative">
                  <span className="absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                    <Icon size={12} />
                  </span>
                  <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                    {e.date}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">{e.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{e.detail}</p>
                </li>
              )
            })}
          </ol>

          {/* Upcoming */}
          <div>
            <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Calendar size={13} className="text-muted-foreground" /> Upcoming catalysts
            </p>
            <div className="space-y-2.5">
              {data.upcoming.map((u, i) => (
                <div key={i} className="rounded-xl border border-border bg-white/[0.02] p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{u.title}</p>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                      {u.when}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{u.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
