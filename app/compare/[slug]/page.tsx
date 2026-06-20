import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { CompanyLogo } from "@/components/company-logo"
import { CompareChart } from "@/components/compare-chart"
import { getStockSummary, type StockSummary } from "@/lib/stock-data"
import { COMPARISONS, compareSlug, parseCompareSlug } from "@/lib/comparisons"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: compareSlug(c.a, c.b) }))
}

// ─── Formatters ───────────────────────────────────────────────────────────────
function fmtPrice(n: number | null) {
  return n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function fmtCap(n: number | null) {
  if (!n) return "—"
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T"
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + "B"
  return "$" + (n / 1e6).toFixed(0) + "M"
}
function fmtPct(n: number | null) {
  return n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`
}
function fmtPe(n: number | null) {
  return n == null ? "—" : n.toFixed(1)
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const parsed = parseCompareSlug(slug)
  if (!parsed) return { title: "Compare Stocks | Invest" }
  const [a, b] = parsed
  const canonical = `https://stocksimulator.io/compare/${compareSlug(a, b)}`
  const title = `${a} vs ${b}: Which Stock Is the Better Buy? | Invest`
  const description = `${a} vs ${b} — compare live price, market cap, P/E, 1-year return, and Invest's Buy/Hold/Sell signal side by side. Then practice trading both risk-free with €1,000,000 in virtual cash.`
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title, description },
  }
}

// ─── Comparison helpers ─────────────────────────────────────────────────────────
const verdictRank = { Buy: 2, Hold: 1, Sell: 0 } as const

function Cell({ value, win }: { value: string; win: boolean }) {
  return (
    <td className={`px-4 py-3 text-center tabular-nums ${win ? "font-bold text-success" : "text-foreground"}`}>
      {value}
    </td>
  )
}

export default async function ComparePage({ params }: PageProps) {
  const { slug } = await params
  const parsed = parseCompareSlug(slug)
  if (!parsed) notFound()
  const [symA, symB] = parsed

  const [a, b] = await Promise.all([getStockSummary(symA), getStockSummary(symB)])
  if (!a || !b) notFound()

  // Winner per metric (null = tie / not comparable).
  const capWin = a.marketCap != null && b.marketCap != null ? (a.marketCap > b.marketCap ? "a" : a.marketCap < b.marketCap ? "b" : null) : null
  const peWin = a.pe != null && b.pe != null ? (a.pe < b.pe ? "a" : a.pe > b.pe ? "b" : null) : null // lower P/E = cheaper
  const retWin = a.ret1y != null && b.ret1y != null ? (a.ret1y > b.ret1y ? "a" : a.ret1y < b.ret1y ? "b" : null) : null
  const sigWin = verdictRank[a.verdict] > verdictRank[b.verdict] ? "a" : verdictRank[a.verdict] < verdictRank[b.verdict] ? "b" : null
  const scoreWin = a.score > b.score ? "a" : a.score < b.score ? "b" : null

  const stronger = scoreWin === "a" ? a : scoreWin === "b" ? b : null
  const verdictLine = stronger
    ? `Based on Invest's signal, ${stronger.name} (${stronger.symbol}) currently has the stronger Buy/Hold/Sell rating of the two — a ${stronger.verdict.toLowerCase()} versus ${(stronger === a ? b : a).verdict.toLowerCase()} for ${(stronger === a ? b : a).symbol}.`
    : `Invest's signal rates ${a.symbol} and ${b.symbol} evenly right now — both score similarly on trend, momentum, and valuation.`

  const rows: { label: string; av: string; bv: string; win: "a" | "b" | null }[] = [
    { label: "Price", av: fmtPrice(a.price), bv: fmtPrice(b.price), win: null },
    { label: "Day change", av: fmtPct(a.changePct), bv: fmtPct(b.changePct), win: a.changePct != null && b.changePct != null ? (a.changePct > b.changePct ? "a" : a.changePct < b.changePct ? "b" : null) : null },
    { label: "Market cap", av: fmtCap(a.marketCap), bv: fmtCap(b.marketCap), win: capWin as "a" | "b" | null },
    { label: "P/E ratio", av: fmtPe(a.pe), bv: fmtPe(b.pe), win: peWin as "a" | "b" | null },
    { label: "1-year return", av: fmtPct(a.ret1y), bv: fmtPct(b.ret1y), win: retWin as "a" | "b" | null },
    { label: "Invest signal", av: a.verdict, bv: b.verdict, win: sigWin as "a" | "b" | null },
  ]

  const faqs = [
    {
      q: `Is ${a.symbol} or ${b.symbol} the better stock to buy?`,
      a: `${verdictLine} Remember that Invest's signal is a data-driven snapshot for learning, not financial advice — the best way to understand the difference is to add both to a watchlist and practice trading them with virtual cash.`,
    },
    {
      q: `Which is bigger, ${a.symbol} or ${b.symbol}?`,
      a: capWin
        ? `${(capWin === "a" ? a : b).name} is the larger company by market capitalisation (${fmtCap((capWin === "a" ? a : b).marketCap)} vs ${fmtCap((capWin === "a" ? b : a).marketCap)}).`
        : `${a.symbol} and ${b.symbol} are similar in size by market capitalisation.`,
    },
    {
      q: `Can I practice trading ${a.symbol} and ${b.symbol} for free?`,
      a: `Yes. Invest is a free stock market simulator — you start with €1,000,000 in virtual cash and can buy and sell both ${a.symbol} and ${b.symbol} at live market prices, with no real money and no risk. It runs in your browser and as a free iOS app.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Markets", item: "https://stocksimulator.io/market" },
          { "@type": "ListItem", position: 2, name: `${a.symbol} vs ${b.symbol}`, item: `https://stocksimulator.io/compare/${compareSlug(symA, symB)}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "WebPage",
        name: `${a.symbol} vs ${b.symbol} stock comparison`,
        dateModified: new Date().toISOString(),
        url: `https://stocksimulator.io/compare/${compareSlug(symA, symB)}`,
      },
    ],
  }

  // Related comparisons that share a ticker with this one.
  const related = COMPARISONS.filter((c) => {
    const s = compareSlug(c.a, c.b)
    if (s === compareSlug(symA, symB)) return false
    return [c.a, c.b].includes(symA) || [c.a, c.b].includes(symB)
  }).slice(0, 6)

  const Side = ({ s }: { s: StockSummary }) => (
    <Link href={`/stocks/${s.symbol}`} className="group flex flex-1 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-5 text-center transition-colors hover:border-zinc-700">
      <CompanyLogo symbol={s.symbol} size={48} />
      <p className="mt-1 text-lg font-bold text-white">{s.symbol}</p>
      <p className="line-clamp-1 text-xs text-muted-foreground">{s.name}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{fmtPrice(s.price)}</p>
      <span className={`text-sm font-semibold tabular-nums ${(s.changePct ?? 0) >= 0 ? "text-success" : "text-danger"}`}>{fmtPct(s.changePct)}</span>
    </Link>
  )

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link href="/market" className="hover:text-foreground">Markets</Link>
          <span className="mx-1.5">/</span>
          <span className="text-foreground">{a.symbol} vs {b.symbol}</span>
        </nav>

        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {a.symbol} vs {b.symbol}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{verdictLine}</p>

        {/* Two-up header */}
        <div className="mt-8 flex items-stretch gap-3">
          <Side s={a} />
          <div className="flex items-center text-sm font-bold text-muted-foreground">vs</div>
          <Side s={b} />
        </div>

        {/* Combined 1-year chart */}
        {(a.series.length > 1 || b.series.length > 1) && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5">
            <CompareChart a={{ symbol: a.symbol, series: a.series }} b={{ symbol: b.symbol, series: b.series }} />
          </div>
        )}

        {/* Comparison table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-white/[0.02]">
                <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Metric</th>
                <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-foreground">{a.symbol}</th>
                <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-foreground">{b.symbol}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.label} className={i % 2 ? "bg-white/[0.01]" : ""}>
                  <td className="px-4 py-3 text-left text-muted-foreground">{r.label}</td>
                  <Cell value={r.av} win={r.win === "a"} />
                  <Cell value={r.bv} win={r.win === "b"} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Higher market cap, higher 1-year return, lower P/E, and a stronger signal are highlighted. Data is for learning, not financial advice.
        </p>

        {/* CTA */}
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-lg font-semibold text-white">Can&apos;t decide? Trade both — risk-free.</p>
          <p className="mt-1 text-sm text-muted-foreground">Start with €1,000,000 in virtual cash and practice buying {a.symbol} and {b.symbol} at live prices.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href={`/stocks/${a.symbol}`} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90">
              Trade {a.symbol} <ArrowRight size={15} />
            </Link>
            <Link href={`/stocks/${b.symbol}`} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-transparent px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-zinc-700">
              Trade {b.symbol} <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">{a.symbol} vs {b.symbol}: FAQ</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related comparisons */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">More comparisons</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <Link
                  key={compareSlug(c.a, c.b)}
                  href={`/compare/${compareSlug(c.a, c.b)}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:border-zinc-700"
                >
                  <div className="flex -space-x-2">
                    <CompanyLogo symbol={c.a} size={32} />
                    <CompanyLogo symbol={c.b} size={32} />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                    {c.a} <span className="text-muted-foreground">vs</span> {c.b}
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
