import type { Metadata } from "next"
import Link from "next/link"
import { getTimeline } from "@/lib/timeline"
import { FeedSidebar } from "@/components/feed-sidebar"
import { FeedTimeline } from "@/components/feed-timeline"
import { CompanyLogo } from "@/components/company-logo"

export const revalidate = 1800

const URL = "https://stocksimulator.io/feed"

export const metadata: Metadata = {
  title: "Market Feed — What's Happening in Stocks Today | Invest",
  description:
    "A live, beginner-friendly feed of the most significant events across the biggest public companies — earnings, deals, product news, and big price moves, explained simply.",
  alternates: { canonical: URL },
  openGraph: { title: "Market Feed — Invest", description: "Significant events from the most popular companies, explained for beginners.", url: URL, type: "website" },
}

export default async function FeedPage() {
  const posts = await getTimeline()

  // Right-rail "in the news": first unique tickers appearing in the feed.
  const seen = new Set<string>()
  const trending = posts
    .filter((p) => (seen.has(p.symbol) ? false : (seen.add(p.symbol), true)))
    .slice(0, 8)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <div className="mx-auto flex max-w-6xl">
        <FeedSidebar />

        <section className="w-full max-w-2xl flex-1 border-r border-border pb-20 sm:pb-0">
          <FeedTimeline posts={posts} />
        </section>

        <aside className="hidden w-72 shrink-0 space-y-4 p-4 lg:block">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm font-bold text-white">Practice with €1,000,000</p>
            <p className="mt-1 text-xs text-muted-foreground">Trade any stock in the feed at live prices — risk-free virtual cash.</p>
            <Link href="/market" className="mt-3 inline-block rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90">
              Start trading
            </Link>
          </div>

          {trending.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="mb-3 text-sm font-bold text-white">In the news</p>
              <div className="space-y-1">
                {trending.map((p) => (
                  <Link key={p.symbol} href={`/stocks/${p.symbol}`} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-white/[0.03]">
                    <CompanyLogo symbol={p.symbol} size={28} />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{p.name}</span>
                    <span className="text-xs text-muted-foreground">@{p.symbol}</span>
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
