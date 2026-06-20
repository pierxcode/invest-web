"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ArrowDownRight, ExternalLink } from "lucide-react"
import { CompanyLogo } from "@/components/company-logo"
import type { FeedPost } from "@/lib/timeline"

const RANGES = [
  { key: "day", label: "Today", ms: 1.5 * 86400000 },
  { key: "week", label: "This week", ms: 7 * 86400000 },
  { key: "month", label: "This month", ms: 31 * 86400000 },
] as const

type RangeKey = (typeof RANGES)[number]["key"]

function ago(ts: number) {
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m`
  if (s < 86400) return `${Math.round(s / 3600)}h`
  return `${Math.round(s / 86400)}d`
}

const toneText = (t: FeedPost["tone"]) => (t === "up" ? "text-success" : t === "down" ? "text-danger" : "text-muted-foreground")
const toneChip = (t: FeedPost["tone"]) =>
  t === "up" ? "bg-success/15 text-success" : t === "down" ? "bg-danger/15 text-danger" : "bg-white/10 text-muted-foreground"

function PostCard({ p }: { p: FeedPost }) {
  return (
    <article className="flex gap-3 border-b border-border px-4 py-4 transition-colors hover:bg-white/[0.015]">
      <Link href={`/stocks/${p.symbol}`} className="shrink-0">
        <CompanyLogo symbol={p.symbol} size={44} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
          <Link href={`/stocks/${p.symbol}`} className="font-bold text-foreground hover:underline">{p.name}</Link>
          <span className="text-muted-foreground">@{p.symbol}</span>
          <span className="text-muted-foreground">· {ago(p.ts)}</span>
          <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${toneChip(p.tone)}`}>{p.category}</span>
          {p.movePct != null && (
            <span className={`flex items-center gap-0.5 text-xs font-bold tabular-nums ${toneText(p.tone)}`}>
              {p.movePct >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              {p.movePct >= 0 ? "+" : ""}{p.movePct.toFixed(1)}%
            </span>
          )}
        </div>

        <p className="mt-1 text-[15px] leading-relaxed text-foreground/90">{p.text}</p>

        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
          <Link href={`/stocks/${p.symbol}`} className="font-medium transition-colors hover:text-foreground">View {p.symbol} →</Link>
          {p.sourceUrl && (
            <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 transition-colors hover:text-foreground">
              Source <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function FeedTimeline({ posts }: { posts: FeedPost[] }) {
  const [range, setRange] = useState<RangeKey>("week")
  const visible = useMemo(() => {
    const ms = RANGES.find((r) => r.key === range)!.ms
    const cutoff = Date.now() - ms
    return posts.filter((p) => p.ts >= cutoff)
  }, [posts, range])

  return (
    <div>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 border-b border-border bg-black/70 px-4 pt-3 backdrop-blur">
        <h1 className="text-xl font-bold text-white">Market feed</h1>
        <p className="mb-3 text-xs text-muted-foreground">What&apos;s happening across the most popular companies.</p>
        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
                range === r.key ? "bg-white text-black" : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="px-4 py-16 text-center text-sm text-muted-foreground">No events in this window yet — try a wider range.</p>
      ) : (
        visible.map((p) => <PostCard key={p.id} p={p} />)
      )}
    </div>
  )
}
