import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { CompanyLogo } from "@/components/company-logo"
import { getForecast } from "@/lib/forecast"
import { ScenarioRange } from "@/components/scenario-range"
import { COMPANIES } from "@/lib/companies"

export const revalidate = 3600

const BASE = "https://stocksimulator.io"

interface PageProps {
  params: Promise<{ symbol: string }>
}

// Pre-render the largest ~120; the rest render on demand and cache (ISR).
export function generateStaticParams() {
  return [...COMPANIES].sort((a, b) => b.cap - a.cap).slice(0, 120).map((c) => ({ symbol: c.symbol }))
}

const fmt = (n: number | null) => (n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
const pct = (n: number | null) => (n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`)
const fromPrice = (target: number | null, price: number | null) =>
  target == null || price == null || price === 0 ? null : ((target - price) / price) * 100

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()
  const company = COMPANIES.find((c) => c.symbol === symbol)
  // Light fetch via the forecast (cached) for the name; fall back to the list.
  const name = company?.name ?? symbol
  const year = new Date().getFullYear()
  const canonical = `${BASE}/stocks/${symbol}/forecast`
  const title = `${name} (${symbol}) Stock Forecast & Price Prediction ${year}–${year + 1} | Invest`
  const description = `${symbol} stock forecast: data-driven 12-month price targets (bear, base, bull), Invest's Buy/Hold/Sell signal, and historical performance. Educational, not financial advice — then practice trading ${symbol} risk-free.`
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function ForecastPage({ params }: PageProps) {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()
  const f = await getForecast(symbol)
  if (!f) notFound()

  const year = new Date().getFullYear()
  const asOf = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  const VIcon = f.verdict === "Buy" ? TrendingUp : f.verdict === "Sell" ? TrendingDown : Minus
  const vTone = f.verdict === "Buy" ? "text-success" : f.verdict === "Sell" ? "text-danger" : "text-muted-foreground"

  const hasTargets = f.base != null && f.bull != null && f.bear != null

  // Entity + outlook sentence (built to be quotable by AI answers).
  const outlook =
    hasTargets && f.price != null
      ? `Based on ${f.name}'s historical trend and volatility, Invest's model projects a 12-month base-case price target of about ${fmt(f.base)} for ${symbol} — roughly ${pct(fromPrice(f.base, f.price))} from the current ${fmt(f.price)} — within a range of ${fmt(f.bear)} (bear) to ${fmt(f.bull)} (bull). Invest's signal currently rates ${symbol} a ${f.verdict}.`
      : `${f.name} (${symbol}) is tracked by Invest's Buy/Hold/Sell signal, which currently rates it a ${f.verdict}. Live price and a full forecast appear once enough trading history is available.`

  const scenarios = [
    { key: "Bull case", target: f.bull, tone: "up" as const, note: "Momentum and conditions stay favorable." },
    { key: "Base case", target: f.base, tone: "mid" as const, note: "The trend continues at a measured pace." },
    { key: "Bear case", target: f.bear, tone: "down" as const, note: "Conditions weaken or the trend reverses." },
  ]

  const perfRows = [
    { label: "1 month", v: f.ret1m },
    { label: "6 months", v: f.ret6m },
    { label: "1 year", v: f.ret1y },
    { label: "5 years", v: f.ret5y },
  ].filter((r) => r.v != null)

  const faqs = [
    {
      q: `What is the ${symbol} stock forecast for ${year}–${year + 1}?`,
      a: hasTargets
        ? `Invest's model projects a 12-month base-case target of around ${fmt(f.base)} for ${symbol} (${pct(fromPrice(f.base, f.price))} from ${fmt(f.price)}), with a bull case near ${fmt(f.bull)} and a bear case near ${fmt(f.bear)}. These are algorithmic projections from historical price behavior, not guarantees.`
        : `Invest tracks ${symbol} with a live Buy/Hold/Sell signal (currently ${f.verdict}). A full price projection appears once sufficient trading history is available.`,
    },
    {
      q: `Will ${symbol} stock go up?`,
      a: `No one can know for certain. Invest's signal weighs ${symbol}'s trend, momentum and valuation and currently reads ${f.verdict}${f.ret1y != null ? `, after ${f.ret1y >= 0 ? "gaining" : "falling"} ${Math.abs(f.ret1y).toFixed(0)}% over the past year` : ""}. The best way to test a thesis is to trade it risk-free in a simulator first.`,
    },
    {
      q: `Is ${symbol} a good long-term investment?`,
      a: `That depends on your goals and risk tolerance. ${f.base3y != null && f.price != null ? `For context, extending the base-case trend gives a rough 3-year target near ${fmt(f.base3y)} for ${symbol}. ` : ""}This is educational information, not financial advice — practice with virtual cash to learn how ${symbol} behaves before investing real money.`,
    },
    {
      q: `Can I practice trading ${symbol} for free?`,
      a: `Yes. Invest is a free stock market simulator — start with €1,000,000 in virtual cash and buy or sell ${symbol} at live market prices, with no real money and no risk. It runs in your browser and as a free iOS app.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Markets", item: `${BASE}/market` },
          { "@type": "ListItem", position: 2, name: `${symbol}`, item: `${BASE}/stocks/${symbol}` },
          { "@type": "ListItem", position: 3, name: "Forecast", item: `${BASE}/stocks/${symbol}/forecast` },
        ],
      },
      { "@type": "FAQPage", mainEntity: faqs.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
      {
        "@type": "WebPage",
        name: `${f.name} (${symbol}) stock forecast`,
        dateModified: new Date().toISOString(),
        url: `${BASE}/stocks/${symbol}/forecast`,
        about: { "@type": "Corporation", name: f.name, tickerSymbol: symbol },
      },
    ],
  }

  // Related forecasts: same-sector peers.
  const peers = f.sector
    ? COMPANIES.filter((c) => c.sector === f.sector && c.symbol !== symbol).slice(0, 5)
    : []

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <Link href={`/stocks/${symbol}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> {symbol} overview
        </Link>

        {/* Hero */}
        <div className="flex items-start gap-4">
          <CompanyLogo symbol={symbol} size={52} />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {symbol} Stock Forecast &amp; Price Prediction
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{f.name} · {year}–{year + 1} outlook · as of {asOf}</p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-muted-foreground">{outlook}</p>

        {/* Current + signal */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Current price</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{fmt(f.price)}</p>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Invest signal</p>
            <p className={`mt-1 flex items-center gap-1 text-lg font-semibold ${vTone}`}><VIcon size={16} /> {f.verdict}</p>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">12-mo expected</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{pct(f.expReturnPct)}</p>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Volatility</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{f.volPct == null ? "—" : `${f.volPct.toFixed(0)}%`}</p>
          </div>
        </div>

        {/* Scenarios */}
        {hasTargets && (
          <section className="mt-10">
            <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">12-month price targets</h2>
            <p className="mb-4 text-sm text-muted-foreground">Algorithmic scenarios from {symbol}&apos;s historical trend and volatility.</p>
            {f.price != null && (
              <div className="mb-4 rounded-2xl border border-border bg-card p-5">
                <ScenarioRange price={f.price} bear={f.bear!} base={f.base!} bull={f.bull!} />
              </div>
            )}
            <div className="space-y-3">
              {scenarios.map((s) => {
                const chg = fromPrice(s.target, f.price)
                const tone = s.tone === "up" ? "text-success" : s.tone === "down" ? "text-danger" : "text-foreground"
                const bar = s.tone === "up" ? "bg-success" : s.tone === "down" ? "bg-danger" : "bg-white/40"
                return (
                  <div key={s.key} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2 w-2 rounded-full ${bar}`} />
                        <span className="text-sm font-semibold text-foreground">{s.key}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold tabular-nums text-foreground">{fmt(s.target)}</span>
                        <span className={`ml-2 text-sm font-semibold tabular-nums ${tone}`}>{pct(chg)}</span>
                      </div>
                    </div>
                    <p className="mt-1.5 pl-[18px] text-xs text-muted-foreground">{s.note}</p>
                  </div>
                )
              })}
            </div>
            {f.base3y != null && (
              <p className="mt-3 text-sm text-muted-foreground">
                Longer term, extending the base-case trend gives a rough 3-year target near{" "}
                <span className="font-semibold text-foreground">{fmt(f.base3y)}</span>.
              </p>
            )}
          </section>
        )}

        {/* Historical performance */}
        {perfRows.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">How {symbol} has performed</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {perfRows.map((r) => (
                <div key={r.label} className="rounded-xl border border-border bg-card px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{r.label}</p>
                  <p className={`mt-1 text-base font-semibold tabular-nums ${(r.v ?? 0) >= 0 ? "text-success" : "text-danger"}`}>{pct(r.v)}</p>
                </div>
              ))}
            </div>
            {f.hi52 != null && f.lo52 != null && (
              <p className="mt-3 text-sm text-muted-foreground">52-week range: {fmt(f.lo52)} – {fmt(f.hi52)}.</p>
            )}
          </section>
        )}

        {/* Disclaimer */}
        <div className="mt-8 rounded-xl border border-border bg-white/[0.02] p-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">How this forecast works:</span> targets are generated by an
            algorithm from {symbol}&apos;s historical price trend and volatility, dampened toward a long-run market
            average. They are illustrative and for <span className="font-semibold text-foreground">educational purposes only — not financial advice</span>.
            Markets are unpredictable and past performance does not guarantee future results.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-lg font-semibold text-white">Think the forecast is right? Test it — risk-free.</p>
          <p className="mt-1 text-sm text-muted-foreground">Practice trading {symbol} with €1,000,000 in virtual cash at live prices.</p>
          <Link href={`/stocks/${symbol}`} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90">
            Trade {symbol} <ArrowRight size={15} />
          </Link>
        </div>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">{symbol} forecast: FAQ</h2>
          <div className="space-y-3">
            {faqs.map((q) => (
              <details key={q.q} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">{q.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{q.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related forecasts */}
        {peers.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">More {f.sector} forecasts</h2>
            <div className="flex flex-wrap gap-2">
              {peers.map((p) => (
                <Link key={p.symbol} href={`/stocks/${p.symbol}/forecast`} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground">
                  <CompanyLogo symbol={p.symbol} size={18} /> {p.symbol} forecast
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
