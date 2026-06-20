import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ArrowDownRight,
  Cpu, HeartPulse, ShieldCheck, FlaskConical, Zap, Landmark, Home, ShoppingCart, Bitcoin, Leaf, Car, Wrench,
  CircuitBoard, Code2, Lock, Gamepad2, ShoppingBag, CreditCard,
} from "lucide-react"
import { INDUSTRIES, getIndustry } from "@/lib/industries"
import { getStocks, sentimentFrom } from "@/lib/market"
import { getLiveCaps } from "@/lib/market-caps"
import { compareSlug } from "@/lib/comparisons"
import { SiteNav } from "@/components/site-nav"
import { CompanyLogo } from "@/components/company-logo"

export const revalidate = 300

const BASE = "https://stocksimulator.io"
const API = process.env.POLYGON_API_KEY

const ICONS: Record<string, typeof Cpu> = {
  cpu: Cpu, health: HeartPulse, shield: ShieldCheck, flask: FlaskConical, zap: Zap, bank: Landmark,
  home: Home, cart: ShoppingCart, bitcoin: Bitcoin, leaf: Leaf, car: Car, wrench: Wrench,
  chip: CircuitBoard, code: Code2, lock: Lock, gamepad: Gamepad2, bag: ShoppingBag, card: CreditCard,
}

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ind = getIndustry(slug)
  if (!ind) return { title: "Industry — Invest" }
  const canonical = `${BASE}/market/sectors/${slug}`
  const title = `${ind.name} Stocks: Top Companies, Performance & How to Invest | Invest`
  const description = `${ind.overview} See the leading ${ind.name.toLowerCase()} stocks ranked by market cap, sector performance, and how to practice trading them risk-free.`
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title, description },
  }
}

// Sector performance from the proxy ETF's daily history.
async function getProxyPerf(symbol: string): Promise<{ r1m: number | null; r6m: number | null; r1y: number | null }> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=400&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    const closes: number[] = ((await r.json())?.results ?? []).map((b: { c: number }) => b.c).filter((c: number) => c > 0)
    const ret = (days: number) => {
      if (closes.length <= days) return null
      const past = closes[closes.length - 1 - days]
      const last = closes[closes.length - 1]
      return past > 0 ? ((last - past) / past) * 100 : null
    }
    return { r1m: ret(21), r6m: ret(126), r1y: ret(252) }
  } catch {
    return { r1m: null, r6m: null, r1y: null }
  }
}

function fmtCap(b: number) {
  if (b >= 1000) return "$" + (b / 1000).toFixed(2) + "T"
  if (b >= 10) return "$" + Math.round(b) + "B"
  return "$" + b.toFixed(1) + "B"
}
function fmtPct(n: number | null) {
  return n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`
}
function fmtPrice(n: number | null) {
  return n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params
  const ind = getIndustry(slug)
  if (!ind) notFound()

  const [stocks, liveCaps, perf] = await Promise.all([
    getStocks(ind.stocks),
    getLiveCaps(ind.stocks.map((s) => s.symbol)),
    getProxyPerf(ind.proxy),
  ])

  // Rank constituents by live market cap.
  const ranked = stocks
    .map((s) => ({ ...s, cap: liveCaps[s.symbol] ?? null }))
    .sort((a, b) => (b.cap ?? 0) - (a.cap ?? 0))

  const combinedCap = ranked.reduce((sum, s) => sum + (s.cap ?? 0), 0)
  const sentiment = sentimentFrom(stocks)
  const sentLabel = sentiment >= 66 ? "Bullish" : sentiment >= 45 ? "Neutral" : "Bearish"
  const asOf = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  const Icon = ICONS[ind.icon] ?? Cpu

  const top3 = ranked.slice(0, 3).map((s) => s.symbol)
  const leaderName = ranked[0]?.name ?? ind.name

  // Compare links between the sector's two biggest names (when available).
  const compareLeaders = ranked.slice(0, 4).flatMap((s, i, arr) =>
    i < arr.length - 1 ? [{ a: s.symbol, b: arr[i + 1].symbol }] : []
  )

  // Related sectors for internal linking.
  const related = INDUSTRIES.filter((i) => i.slug !== ind.slug).slice(0, 6)

  const faqs = [
    {
      q: `What are the best ${ind.name} stocks?`,
      a: `The largest ${ind.name.toLowerCase()} companies by market value right now include ${top3.join(", ")}. "Best" depends on your goals — Invest lets you compare each one's price, performance, and Buy/Hold/Sell signal, then practice trading them with virtual cash before risking real money.`,
    },
    {
      q: `How do I invest in ${ind.name} stocks?`,
      a: `You can invest in ${ind.name.toLowerCase()} by buying individual companies like ${top3.slice(0, 2).join(" or ")}, or by holding a sector ETF such as ${ind.proxy} for instant diversification. On Invest you can practice both approaches free, with €1,000,000 in virtual cash at live market prices.`,
    },
    {
      q: `Is ${ind.name} a good sector to invest in?`,
      a: `${ind.overview} Over the past year the ${ind.proxy} ${ind.name.toLowerCase()} benchmark is ${fmtPct(perf.r1y)}. No sector is guaranteed to rise, so many investors diversify across several — the safest way to learn how ${ind.name.toLowerCase()} behaves is to trade it in a simulator first.`,
    },
    {
      q: `Can I practice trading ${ind.name} stocks for free?`,
      a: `Yes. Invest is a free stock market simulator — start with €1,000,000 in virtual cash and buy or sell any ${ind.name.toLowerCase()} stock at live prices, with no real money and no risk. It runs in your browser and as a free iOS app.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Markets", item: `${BASE}/market` },
          { "@type": "ListItem", position: 2, name: `${ind.name} stocks`, item: `${BASE}/market/sectors/${slug}` },
        ],
      },
      {
        "@type": "ItemList",
        name: `Top ${ind.name} stocks`,
        itemListElement: ranked.map((s, i) => ({
          "@type": "ListItem", position: i + 1, name: s.name, url: `${BASE}/stocks/${s.symbol}`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      { "@type": "WebPage", name: `${ind.name} stocks`, dateModified: new Date().toISOString(), url: `${BASE}/market/sectors/${slug}` },
    ],
  }

  const Stat = ({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" | null }) => (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-semibold tabular-nums ${tone === "up" ? "text-success" : tone === "down" ? "text-danger" : "text-foreground"}`}>{value}</p>
    </div>
  )

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
        <Link href="/market" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> Markets
        </Link>

        {/* Hero */}
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-white">
            <Icon size={26} />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{ind.name} stocks</h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">{ind.overview}</p>
            <p className="mt-2 text-xs text-muted-foreground/70">Updated daily · as of {asOf}</p>
          </div>
        </div>

        {/* Sector stats */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="1-month" value={fmtPct(perf.r1m)} tone={perf.r1m == null ? null : perf.r1m >= 0 ? "up" : "down"} />
          <Stat label="6-month" value={fmtPct(perf.r6m)} tone={perf.r6m == null ? null : perf.r6m >= 0 ? "up" : "down"} />
          <Stat label="1-year" value={fmtPct(perf.r1y)} tone={perf.r1y == null ? null : perf.r1y >= 0 ? "up" : "down"} />
          <Stat label="Sentiment" value={sentLabel} tone={sentiment >= 66 ? "up" : sentiment < 45 ? "down" : null} />
          <Stat label="Leaders" value={String(ranked.length)} />
          <Stat label="Combined cap" value={fmtCap(combinedCap)} />
        </div>

        {/* Leaders table */}
        <section className="mt-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Top {ind.name} stocks by market cap</h2>
          <p className="mb-4 text-sm text-muted-foreground">The biggest {ind.name.toLowerCase()} companies — tap any to trade it with virtual cash.</p>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="hidden grid-cols-[32px_1fr_110px_90px_110px] gap-3 border-b border-border px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
              <span>#</span><span>Company</span><span className="text-right">Price</span><span className="text-right">24h</span><span className="text-right">Market cap</span>
            </div>
            {ranked.map((s, i) => {
              const up = (s.changePercent ?? 0) >= 0
              return (
                <Link key={s.symbol} href={`/stocks/${s.symbol}`} className={`grid grid-cols-[24px_1fr_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.03] sm:grid-cols-[32px_1fr_110px_90px_110px] ${i < ranked.length - 1 ? "border-b border-border" : ""}`}>
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo symbol={s.symbol} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{s.name}</p>
                      <p className="font-mono text-xs text-muted-foreground">{s.symbol}</p>
                    </div>
                  </div>
                  <span className="hidden text-right text-sm tabular-nums text-foreground sm:block">{fmtPrice(s.price)}</span>
                  <span className={`flex items-center justify-end gap-0.5 text-right text-sm font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                    {s.changePercent != null && (up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />)}
                    {fmtPct(s.changePercent)}
                  </span>
                  <span className="hidden text-right text-sm font-semibold tabular-nums text-foreground sm:block">{s.cap != null ? fmtCap(s.cap) : "—"}</span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* What drives the sector */}
        <section className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="mb-3 text-xl font-semibold tracking-tight text-white">About the {ind.name} sector</h2>
            <div className="space-y-3">
              {ind.about.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-muted-foreground">{p}</p>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">What moves {ind.name} stocks</h3>
            <ul className="space-y-2.5">
              {ind.drivers.map((d) => (
                <li key={d} className="flex gap-2.5 text-sm text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/40" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Compare leaders */}
        {compareLeaders.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Compare {ind.name} leaders</h2>
            <div className="flex flex-wrap gap-2">
              {compareLeaders.map((c) => (
                <Link key={`${c.a}-${c.b}`} href={`/compare/${compareSlug(c.a, c.b)}`} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground">
                  {c.a} vs {c.b}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* How to invest */}
        <section className="mt-12 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-semibold tracking-tight text-white">How to invest in {ind.name} stocks</h2>
          <ol className="mt-4 space-y-4">
            {[
              `Get to know the leaders. Start with the biggest names above — like ${leaderName} — and read what each company does and how its stock has performed.`,
              `Decide between single stocks and a basket. Picking one company concentrates your bet; a sector ETF like ${ind.proxy} spreads it across the whole group.`,
              `Practice before you commit. On Invest you trade ${ind.name.toLowerCase()} stocks at live prices with €1,000,000 in virtual cash — so you can test ideas with zero risk.`,
            ].map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">{i + 1}</span>
                <p className="text-sm leading-relaxed text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>
          <Link href={`/stocks/${ranked[0]?.symbol ?? top3[0]}`} className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90">
            Start practicing <ArrowRight size={15} />
          </Link>
        </section>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">{ind.name} stocks: FAQ</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related sectors */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Explore other sectors</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((r) => {
              const RIcon = ICONS[r.icon] ?? Cpu
              return (
                <Link key={r.slug} href={`/market/sectors/${r.slug}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground">
                  <RIcon size={14} /> {r.name}
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
