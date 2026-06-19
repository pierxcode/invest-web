"use client"

import { useEffect, useState } from "react"
import { Sparkles, Calendar, Rocket, TrendingUp, Flag, Newspaper, Dot } from "lucide-react"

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
  summary: string
  highlights: string[]
  upcoming: UpcomingEvent[]
  timeline: TimelineEvent[]
}

const kindIcon = {
  milestone: Flag,
  product: Rocket,
  earnings: TrendingUp,
  market: Newspaper,
} as const

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-border bg-card p-6">{children}</div>
}

function Kicker({ icon, children, ai }: { icon?: React.ReactNode; children: React.ReactNode; ai?: boolean }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {icon}
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{children}</p>
      {ai && (
        <span className="ml-auto rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          AI overview
        </span>
      )}
    </div>
  )
}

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

  if (loading) {
    return (
      <Card>
        <Kicker icon={<Sparkles size={14} className="text-muted-foreground" />} ai>
          {symbol} overview
        </Kicker>
        <div className="space-y-2.5">
          <div className="h-3 w-full animate-pulse rounded bg-white/[0.05]" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-white/[0.04]" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.04]" />
        </div>
      </Card>
    )
  }

  if (!data) return null

  return (
    <>
      {/* 1 — Brief overview + sentiment highlights */}
      <Card>
        <Kicker icon={<Sparkles size={14} className="text-muted-foreground" />} ai>
          {symbol} overview
        </Kicker>
        <p className="text-sm leading-relaxed text-foreground/90">{data.summary}</p>
        {data.highlights.length > 0 && (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {data.highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-1.5 text-[13px] text-muted-foreground">
                <Dot size={18} className="-ml-1.5 mt-0.5 shrink-0 text-foreground/60" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* 2 — Upcoming catalysts (horizontal scroll, ~2.5 visible) */}
      {data.upcoming.length > 0 && (
        <Card>
          <Kicker icon={<Calendar size={14} className="text-muted-foreground" />}>Upcoming events</Kicker>
          <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
            {data.upcoming.map((u, i) => (
              <div
                key={i}
                className="shrink-0 basis-[78%] snap-start rounded-xl border border-border bg-white/[0.02] p-4 sm:basis-[38%]"
              >
                <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">{u.when}</span>
                <p className="mt-1.5 text-sm font-semibold text-foreground">{u.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{u.detail}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 3 — Timeline */}
      {data.timeline.length > 0 && (
        <Card>
          <Kicker icon={<Sparkles size={14} className="text-muted-foreground" />} ai>
            {symbol} timeline
          </Kicker>
          <ol className="relative space-y-5 border-l border-border pl-6">
            {data.timeline.map((e, i) => {
              const Icon = kindIcon[e.kind] ?? Newspaper
              return (
                <li key={i} className="relative">
                  <span className="absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                    <Icon size={12} />
                  </span>
                  <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{e.date}</p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">{e.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{e.detail}</p>
                </li>
              )
            })}
          </ol>
        </Card>
      )}
    </>
  )
}
