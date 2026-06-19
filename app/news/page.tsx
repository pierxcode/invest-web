import type { Metadata } from "next"
import { ArrowUpRight, MessageCircle, ArrowBigUp } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { getRedditFeed, redditTimeAgo } from "@/lib/reddit"
import { IconNews } from "@/components/nav-icons"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Community — Invest",
  description: "What retail investors are talking about — the hottest posts from investing subreddits.",
}

function fmtScore(n: number) {
  return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n)
}

export default async function NewsPage() {
  const posts = await getRedditFeed()

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <IconNews size={22} />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">The community</h1>
            <p className="text-sm text-muted-foreground">Trending across r/stocks, r/investing, r/wallstreetbets &amp; r/StockMarket.</p>
          </div>
        </div>

        {posts.length === 0 ? (
          <p className="text-muted-foreground">Couldn&apos;t load the feed right now — check back shortly.</p>
        ) : (
          <div className="space-y-2.5">
            {posts.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="group flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
              >
                {p.thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.thumb} alt="" className="hidden h-16 w-16 shrink-0 rounded-lg object-cover sm:block" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-medium text-foreground/80">r/{p.subreddit}</span>
                    {p.flair && <span className="rounded-md bg-vercel-blue/15 px-1.5 py-0.5 text-vercel-blue">{p.flair}</span>}
                    <span>{redditTimeAgo(p.created)}</span>
                  </div>
                  <p className="text-sm font-semibold leading-snug text-foreground">{p.title}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><ArrowBigUp size={14} className="text-success" /> {fmtScore(p.score)}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={12} /> {fmtScore(p.comments)}</span>
                    <span className="ml-auto inline-flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">Open <ArrowUpRight size={11} /></span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        <p className="mt-6 text-center text-[11px] text-muted-foreground/50">
          Posts are from Reddit and reflect community opinions — not investment advice.
        </p>
      </div>
    </main>
  )
}
