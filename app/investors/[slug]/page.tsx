import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight, ArrowDownRight, Check } from "lucide-react"
import { INVESTORS, getInvestor, INVESTOR_STARTING_BALANCE } from "@/lib/investors"
import { getStocks } from "@/lib/market"
import { getTimeline } from "@/lib/timeline"
import { getInvestorEngagement } from "@/lib/investor-feed"
import { FeedSidebar } from "@/components/feed-sidebar"
import { InvestorAvatar } from "@/components/investor-avatar"
import { CompanyLogo } from "@/components/company-logo"

export const revalidate = 1800

const BASE = "https://stocksimulator.io"

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return INVESTORS.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const inv = getInvestor(slug)
  if (!inv) return { title: "Investor — Invest" }
  const canonical = `${BASE}/investors/${slug}`
  const title = `${inv.name} (@${inv.handle}) — ${inv.style} | Invest`
  return {
    title,
    description: `${inv.bio} See ${inv.name}'s simulated portfolio, every trade and the thinking behind it.`,
    alternates: { canonical },
    openGraph: { title, description: inv.bio, url: canonical, type: "profile" },
  }
}

const actionTone = (a: string) =>
  a === "Bought" || a === "Added" ? "bg-success/15 text-success" : a === "Sold" || a === "Trimmed" ? "bg-danger/15 text-danger" : "bg-white/10 text-muted-foreground"

export default async function InvestorPage({ params }: PageProps) {
  const { slug } = await params
  const inv = getInvestor(slug)
  if (!inv) notFound()

  const [holdings, news] = await Promise.all([
    getStocks(inv.holdings.map((h) => ({ symbol: h.symbol, name: h.symbol }))),
    getTimeline(),
  ])
  const { tweets: posts } = await getInvestorEngagement(
    news.map((p) => ({ id: p.id, symbol: p.symbol, text: p.text })),
    Date.now()
  )
  const holdingBy = new Map(inv.holdings.map((h) => [h.symbol, h]))
  const priceBy = new Map(holdings.map((s) => [s.symbol, s.price]))
  const invested = inv.holdings.reduce((sum, h) => sum + h.shares * (priceBy.get(h.symbol) ?? 0), 0)
  const totalValue = inv.cash + invested
  const totalReturn = totalValue - INVESTOR_STARTING_BALANCE
  const returnPct = (totalReturn / INVESTOR_STARTING_BALANCE) * 100
  const ret = totalReturn >= 0
  const eur = (n: number) => "€" + Math.round(n).toLocaleString("en-US")
  const myPosts = posts.filter((p) => p.investor === slug && !p.replyTo).slice(0, 4)
  const fmtDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" })

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: { "@type": "Person", name: inv.name, alternateName: `@${inv.handle}`, description: inv.bio },
  }

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto flex max-w-6xl">
        <FeedSidebar />

        <section className="w-full max-w-2xl flex-1 border-r border-border pb-20 sm:pb-0">
          {/* Header */}
          <div className="px-5 pt-6">
            <div className="flex items-start gap-4">
              <InvestorAvatar investor={inv} size={64} />
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-bold text-white">{inv.name}</h1>
                <p className="text-sm text-muted-foreground">@{inv.handle}</p>
                <span className="mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-black" style={{ background: inv.color }}>
                  {inv.style}
                </span>
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">{inv.bio}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{inv.thesis}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {inv.strategy.map((s) => (
                <li key={s} className="flex gap-2 text-sm text-muted-foreground">
                  <Check size={15} className="mt-0.5 shrink-0" style={{ color: inv.color }} /> {s}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] text-muted-foreground/60">
              {inv.name} is a fictional AI investor for learning. Simulated portfolio · not financial advice.
            </p>
          </div>

          {/* Portfolio */}
          <div className="mt-8 px-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">Portfolio</h2>

            {/* €1,000,000 account summary */}
            <div className="mb-3 rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Total value</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums text-white">{eur(totalValue)}</p>
                </div>
                <span className={`flex items-center gap-1 text-sm font-semibold tabular-nums ${ret ? "text-success" : "text-danger"}`}>
                  {ret ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  {ret ? "+" : ""}{eur(totalReturn)} ({ret ? "+" : ""}{returnPct.toFixed(2)}%)
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Started with €1,000,000 like every investor · {eur(invested)} invested · {eur(inv.cash)} cash
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border">
              {holdings.map((s, i) => {
                const up = (s.changePercent ?? 0) >= 0
                const h = holdingBy.get(s.symbol)
                const value = h && s.price != null ? h.shares * s.price : null
                return (
                  <Link key={s.symbol} href={`/stocks/${s.symbol}`} className={`block px-4 py-3 transition-colors hover:bg-white/[0.03] ${i < holdings.length - 1 ? "border-b border-border" : ""}`}>
                    <div className="flex items-center gap-3">
                      <CompanyLogo symbol={s.symbol} size={32} />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{s.symbol}</p>
                        <p className="text-xs text-muted-foreground">{h?.shares.toLocaleString("en-US")} shares</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums text-foreground">{value != null ? eur(value) : "—"}</p>
                        <p className={`flex items-center justify-end gap-0.5 text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                          {s.changePercent != null && (up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />)}
                          {s.changePercent != null ? `${up ? "+" : ""}${s.changePercent.toFixed(1)}%` : "—"}
                        </p>
                      </div>
                    </div>
                    <p className="mt-1.5 pl-[44px] text-xs leading-relaxed text-muted-foreground">{h?.thesis}</p>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Journal / timeline */}
          <div className="mt-8 px-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">Trade journal</h2>
            <div className="space-y-3">
              {inv.journal.map((e, i) => (
                <div key={i} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
                  <div className="flex flex-col items-center pt-0.5">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${actionTone(e.action)}`}>{e.action}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      {e.symbol && (
                        <Link href={`/stocks/${e.symbol}`} className="flex items-center gap-1.5 font-semibold text-foreground hover:underline">
                          <CompanyLogo symbol={e.symbol} size={18} /> {e.symbol}
                        </Link>
                      )}
                      <span className="text-xs text-muted-foreground">· {fmtDate(e.daysAgo)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest posts */}
          {myPosts.length > 0 && (
            <div className="mt-8 px-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">Latest posts</h2>
              <div className="space-y-3">
                {myPosts.map((p) => (
                  <div key={p.id} className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-[15px] leading-relaxed text-foreground/90">{p.text}</p>
                    {p.symbol && (
                      <Link href={`/stocks/${p.symbol}`} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">
                        <CompanyLogo symbol={p.symbol} size={16} /> ${p.symbol}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 px-5">
            <Link href="/feed" className="text-sm text-muted-foreground transition-colors hover:text-foreground">← Back to the feed</Link>
          </div>
        </section>

        <aside className="hidden w-72 shrink-0 space-y-4 p-4 lg:block">
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="mb-3 text-sm font-bold text-white">Other AI investors</p>
            <div className="space-y-3">
              {INVESTORS.filter((x) => x.slug !== slug).map((x) => (
                <Link key={x.slug} href={`/investors/${x.slug}`} className="flex items-center gap-3 transition-opacity hover:opacity-80">
                  <InvestorAvatar investor={x} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{x.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{x.style}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
