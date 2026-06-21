import type { Metadata } from "next"
import Link from "next/link"
import { getTimeline } from "@/lib/timeline"
import { getInvestorEngagement, likersForNews, likersForTweet, type InvestorPost, type NewsComment } from "@/lib/investor-feed"
import { INVESTORS } from "@/lib/investors"
import type { FeedItem } from "@/lib/feed-item"
import { FeedSidebar } from "@/components/feed-sidebar"
import { FeedTimeline } from "@/components/feed-timeline"
import { InvestorAvatar } from "@/components/investor-avatar"

export const revalidate = 1800

const URL = "https://stocksimulator.io/feed"

export const metadata: Metadata = {
  title: "Market Feed — What's Happening in Stocks Today | Invest",
  description:
    "A live, beginner-friendly feed of the biggest market events plus three AI investors sharing their daily trades and debating strategy — explained simply.",
  alternates: { canonical: URL },
  openGraph: { title: "Market Feed — Invest", description: "Market events and AI investors, explained for beginners.", url: URL, type: "website" },
}

export default async function FeedPage() {
  const news = await getTimeline()
  const { tweets, comments } = await getInvestorEngagement(
    news.map((p) => ({ id: p.id, symbol: p.symbol, text: p.text })),
    Date.now()
  )

  // Thread investor tweets: group replies under their root tweet.
  const byId = new Map(tweets.map((p) => [p.id, p]))
  const repliesByRoot = new Map<string, InvestorPost[]>()
  const roots: InvestorPost[] = []
  for (const p of tweets) {
    if (!p.replyTo) {
      roots.push(p)
      continue
    }
    let cur = p
    let guard = 0
    while (cur.replyTo && byId.has(cur.replyTo) && guard++ < 10) cur = byId.get(cur.replyTo)!
    const arr = repliesByRoot.get(cur.id) ?? []
    arr.push(p)
    repliesByRoot.set(cur.id, arr)
  }

  // Group investor comments under the news post they're on.
  const commentsByPost = new Map<string, NewsComment[]>()
  for (const c of comments) {
    const arr = commentsByPost.get(c.postId) ?? []
    arr.push(c)
    commentsByPost.set(c.postId, arr)
  }

  const items: FeedItem[] = [
    ...roots.map((r) => ({ kind: "investor" as const, ts: r.ts, post: r, replies: (repliesByRoot.get(r.id) ?? []).sort((a, b) => a.ts - b.ts), likers: likersForTweet(r.investor) })),
    ...news.map((p) => {
      const cmts = (commentsByPost.get(p.id) ?? []).sort((a, b) => a.ts - b.ts)
      return { kind: "news" as const, ts: p.ts, post: p, comments: cmts, likers: likersForNews(p.symbol, cmts.map((c) => c.investor)) }
    }),
  ].sort((a, b) => b.ts - a.ts)

  // Right-rail "in the news": first unique tickers in the news stream.
  const seen = new Set<string>()
  const trending = news.filter((p) => (seen.has(p.symbol) ? false : (seen.add(p.symbol), true))).slice(0, 6)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <div className="mx-auto flex max-w-6xl">
        <FeedSidebar />

        <section className="w-full max-w-2xl flex-1 border-r border-border pb-20 sm:pb-0">
          <FeedTimeline items={items} />
        </section>

        <aside className="hidden w-72 shrink-0 space-y-4 p-4 lg:block">
          {/* AI investors to follow */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="mb-3 text-sm font-bold text-white">AI investors</p>
            <div className="space-y-3">
              {INVESTORS.map((inv) => (
                <Link key={inv.slug} href={`/investors/${inv.slug}`} className="flex items-center gap-3 transition-opacity hover:opacity-80">
                  <InvestorAvatar investor={inv} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{inv.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{inv.style}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm font-bold text-white">Practice with €1,000,000</p>
            <p className="mt-1 text-xs text-muted-foreground">Trade any stock in the feed at live prices — risk-free virtual cash.</p>
            <Link href="/market" className="mt-3 inline-block rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90">
              Start trading
            </Link>
          </div>

          {trending.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="mb-2 text-sm font-bold text-white">In the news</p>
              <div className="flex flex-wrap gap-2">
                {trending.map((p) => (
                  <Link key={p.symbol} href={`/stocks/${p.symbol}`} className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                    ${p.symbol}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}
