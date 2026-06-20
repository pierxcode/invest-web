"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ArrowDownRight, ExternalLink } from "lucide-react"
import { CompanyLogo } from "@/components/company-logo"
import { InvestorAvatar } from "@/components/investor-avatar"
import { getInvestor } from "@/lib/investors"
import type { FeedPost } from "@/lib/timeline"
import type { InvestorPost } from "@/lib/investor-feed"
import type { FeedItem } from "@/lib/feed-item"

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

/** A market-news / price-move post. Tapping the card body goes to the company. */
function NewsCard({ p }: { p: FeedPost }) {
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
        <Link href={`/stocks/${p.symbol}`} className="mt-1 block text-[15px] leading-relaxed text-foreground/90">{p.text}</Link>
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

/** Renders the body of an investor tweet (name/handle/time + text + $ticker). */
function InvestorBody({ p, small }: { p: InvestorPost; small?: boolean }) {
  const inv = getInvestor(p.investor)
  if (!inv) return null
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
        <Link href={`/investors/${inv.slug}`} className="font-bold text-foreground hover:underline">{inv.name}</Link>
        <span className="text-muted-foreground">@{inv.handle}</span>
        <span className="text-muted-foreground">· {ago(p.ts)}</span>
        {!small && <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{inv.style}</span>}
      </div>
      <p className="mt-1 text-[15px] leading-relaxed text-foreground/90">{p.text}</p>
      {p.symbol && (
        <Link href={`/stocks/${p.symbol}`} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground">
          <CompanyLogo symbol={p.symbol} size={16} /> ${p.symbol}
        </Link>
      )}
    </div>
  )
}

/** An investor's root tweet with its replies threaded underneath. */
function InvestorCard({ post, replies }: { post: InvestorPost; replies: InvestorPost[] }) {
  const inv = getInvestor(post.investor)
  if (!inv) return null
  return (
    <article className="border-b border-border px-4 py-4 transition-colors hover:bg-white/[0.015]">
      <div className="flex gap-3">
        <Link href={`/investors/${inv.slug}`} className="shrink-0">
          <InvestorAvatar investor={inv} size={44} />
        </Link>
        <InvestorBody p={post} />
      </div>

      {replies.length > 0 && (
        <div className="mt-3 space-y-3 border-l border-border pl-4 sm:ml-6">
          {replies.map((r) => {
            const rinv = getInvestor(r.investor)
            const parent = getInvestor((replies.find((x) => x.id === r.replyTo)?.investor) ?? post.investor)
            return (
              <div key={r.id} className="flex gap-3">
                {rinv && (
                  <Link href={`/investors/${rinv.slug}`} className="shrink-0">
                    <InvestorAvatar investor={rinv} size={32} />
                  </Link>
                )}
                <div className="min-w-0 flex-1">
                  {parent && <p className="text-xs text-muted-foreground">replying to @{parent.handle}</p>}
                  <InvestorBody p={r} small />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}

export function FeedTimeline({ items }: { items: FeedItem[] }) {
  const [range, setRange] = useState<RangeKey>("week")
  const visible = useMemo(() => {
    const ms = RANGES.find((r) => r.key === range)!.ms
    const cutoff = Date.now() - ms
    return items.filter((it) => it.ts >= cutoff)
  }, [items, range])

  return (
    <div>
      <div className="sticky top-0 z-10 border-b border-border bg-black/70 px-4 pt-3 backdrop-blur">
        <h1 className="text-xl font-bold text-white">Market feed</h1>
        <p className="mb-3 text-xs text-muted-foreground">Events from the most popular companies — and three AI investors sharing their trades.</p>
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
        visible.map((it) =>
          it.kind === "news" ? (
            <NewsCard key={it.post.id} p={it.post} />
          ) : (
            <InvestorCard key={it.post.id} post={it.post} replies={it.replies} />
          )
        )
      )}
    </div>
  )
}
