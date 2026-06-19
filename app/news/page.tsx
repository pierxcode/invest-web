import type { Metadata } from "next"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { getMarketNews, timeAgo } from "@/lib/news"
import { IconNews } from "@/components/nav-icons"

export const revalidate = 300

export const metadata: Metadata = {
  title: "News — Invest",
  description: "The latest market and stock news, with the tickers each story moves.",
}

export default async function NewsPage() {
  const news = await getMarketNews(30)
  const [lead, ...rest] = news

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <IconNews size={22} />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Market news</h1>
            <p className="text-sm text-muted-foreground">The latest headlines and the stocks they move.</p>
          </div>
        </div>

        {news.length === 0 ? (
          <p className="text-muted-foreground">No news available right now. Check back shortly.</p>
        ) : (
          <>
            {/* Lead story */}
            {lead && (
              <a
                href={lead.url}
                target="_blank"
                rel="noreferrer"
                className="group mb-5 block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-zinc-700"
              >
                <div className="grid sm:grid-cols-2">
                  {lead.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={lead.image} alt="" className="h-56 w-full object-cover sm:h-full" />
                  )}
                  <div className="p-6">
                    <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground/80">{lead.publisher}</span>
                      <span>·</span>
                      <span>{timeAgo(lead.published)}</span>
                    </div>
                    <h2 className="text-xl font-semibold leading-snug text-white">{lead.title}</h2>
                    {lead.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{lead.description}</p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      {lead.tickers.map((t) => (
                        <Link
                          key={t}
                          href={`/stocks/${t}`}
                          className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground/80 hover:bg-white/[0.1]"
                        >
                          {t}
                        </Link>
                      ))}
                      <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
                        Read <ExternalLink size={11} />
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            )}

            {/* Rest */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((n) => (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-zinc-700"
                >
                  {n.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={n.image} alt="" className="h-36 w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground/80">{n.publisher}</span>
                      <span>·</span>
                      <span>{timeAgo(n.published)}</span>
                    </div>
                    <h3 className="line-clamp-3 flex-1 text-sm font-semibold leading-snug text-white">{n.title}</h3>
                    {n.tickers.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {n.tickers.map((t) => (
                          <Link
                            key={t}
                            href={`/stocks/${t}`}
                            className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground/80 hover:bg-white/[0.1]"
                          >
                            {t}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
