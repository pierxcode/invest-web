import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { CompanyLogo } from "@/components/company-logo"
import { getStockSummary } from "@/lib/stock-data"
import { COMPANIES } from "@/lib/companies"

export const revalidate = 3600

const BASE = "https://stocksimulator.io"

interface PageProps {
  params: Promise<{ symbol: string }>
}

export function generateStaticParams() {
  return [...COMPANIES].sort((a, b) => b.cap - a.cap).slice(0, 120).map((c) => ({ symbol: c.symbol }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()
  const name = COMPANIES.find((c) => c.symbol === symbol)?.name ?? symbol
  const canonical = `${BASE}/how-to-buy/${symbol}`
  const title = `How to Buy ${name} (${symbol}) Stock — Beginner's Guide | Invest`
  const description = `How to buy ${name} (${symbol}) stock step by step — what you need, how much it costs, and how to practice buying ${symbol} risk-free with €1,000,000 in virtual cash before using real money.`
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: "article", url: canonical },
    twitter: { card: "summary_large_image", title, description },
  }
}

const fmt = (n: number | null) => (n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))

export default async function HowToBuyPage({ params }: PageProps) {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()
  const s = await getStockSummary(symbol)
  if (!s) notFound()

  const asOf = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })

  const steps = [
    {
      title: `Practice buying ${symbol} risk-free first`,
      body: `Before risking real money, open Invest in your browser, search for ${symbol}, and buy it with virtual cash. You start with €1,000,000, trade at live prices, and learn exactly how an order works with zero risk.`,
    },
    {
      title: "Choose a brokerage account",
      body: `When you're ready for real money, pick a regulated broker or investing app that lists ${s.name}. Compare fees, account minimums, and whether it offers fractional shares so you can invest a fixed amount rather than buying whole shares.`,
    },
    {
      title: "Fund your account",
      body: `Deposit money via bank transfer or card. Only invest what you can afford to leave invested — ${symbol}, like any stock, can fall as well as rise.`,
    },
    {
      title: `Place your ${symbol} order`,
      body: `Search ${symbol}, choose a market order (buy at the current price) or a limit order (buy only at a price you set), enter the amount or number of shares, and confirm. At about ${fmt(s.price)} per share, you can size the order to your budget — many brokers allow fractional shares.`,
    },
    {
      title: "Track and review",
      body: `Once you own ${symbol}, monitor it and your overall mix. A simulator like Invest is a great place to keep testing new ideas and strategies alongside your real portfolio.`,
    },
  ]

  const faqs = [
    {
      q: `How do I buy ${symbol} stock?`,
      a: `To buy ${s.name} (${symbol}) stock you open a brokerage account, deposit funds, search ${symbol}, and place a market or limit order. To learn the process with no risk first, practice on Invest — a free simulator where you buy ${symbol} at live prices with €1,000,000 in virtual cash.`,
    },
    {
      q: `How much does it cost to buy ${symbol}?`,
      a: `${symbol} trades at about ${fmt(s.price)} per share${s.price ? " as of " + asOf : ""}. Many brokers now charge €0 commission and offer fractional shares, so you can start with a small fixed amount rather than the price of a whole share.`,
    },
    {
      q: `Can I buy ${symbol} stock for free?`,
      a: `You can practice buying ${symbol} completely free on Invest with virtual cash — no real money, no risk. For real investing, many commission-free brokers let you buy ${symbol} without trading fees, though the shares themselves still cost money.`,
    },
    {
      q: `Is ${symbol} a good stock to buy?`,
      a: `Invest's signal currently rates ${symbol} a ${s.verdict}${s.ret1y != null ? `, after ${s.ret1y >= 0 ? "gaining" : "falling"} ${Math.abs(s.ret1y).toFixed(0)}% over the past year` : ""}. This is educational information, not financial advice — practice trading ${symbol} first to understand how it behaves.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: `How to buy ${s.name} (${symbol}) stock`,
        description: `A beginner's step-by-step guide to buying ${symbol} stock, including how to practice risk-free first.`,
        step: steps.map((st, i) => ({ "@type": "HowToStep", position: i + 1, name: st.title, text: st.body })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Markets", item: `${BASE}/market` },
          { "@type": "ListItem", position: 2, name: symbol, item: `${BASE}/stocks/${symbol}` },
          { "@type": "ListItem", position: 3, name: `How to buy ${symbol}`, item: `${BASE}/how-to-buy/${symbol}` },
        ],
      },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  }

  const peers = s.sector ? COMPANIES.filter((c) => c.sector === s.sector && c.symbol !== symbol).slice(0, 5) : []

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <Link href={`/stocks/${symbol}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> {symbol} overview
        </Link>

        <div className="flex items-start gap-4">
          <CompanyLogo symbol={symbol} size={52} />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">How to buy {s.name} ({symbol}) stock</h1>
            <p className="mt-1 text-sm text-muted-foreground">A beginner&apos;s guide · {symbol} ≈ {fmt(s.price)} · as of {asOf}</p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          Buying {s.name} stock takes five simple steps. The smartest first move is to practice with virtual cash so you
          understand exactly how an order works before any real money is involved — Invest&apos;s signal currently rates{" "}
          {symbol} a <span className="font-semibold text-foreground">{s.verdict}</span>.
        </p>

        {/* Steps */}
        <section className="mt-8 space-y-4">
          {steps.map((st, i) => (
            <div key={i} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">{i + 1}</span>
              <div>
                <h2 className="text-base font-semibold text-foreground">{st.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{st.body}</p>
              </div>
            </div>
          ))}
        </section>

        {/* CTA */}
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-lg font-semibold text-white">Practice buying {symbol} now — free</p>
          <p className="mt-1 text-sm text-muted-foreground">€1,000,000 in virtual cash, live prices, zero risk.</p>
          <Link href={`/stocks/${symbol}`} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90">
            Buy {symbol} with virtual cash <ArrowRight size={15} />
          </Link>
        </div>

        {/* Why practice first */}
        <section className="mt-10 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-white">Why practice before buying {symbol} for real?</h2>
          <ul className="mt-3 space-y-2">
            {[
              "Learn how market vs. limit orders behave without losing money",
              `See how volatile ${symbol} really is before committing capital`,
              "Test position sizing and a strategy you can repeat",
            ].map((t) => (
              <li key={t} className="flex gap-2.5 text-sm text-muted-foreground">
                <Check size={16} className="mt-0.5 shrink-0 text-success" /> {t}
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">How to buy {symbol}: FAQ</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related */}
        {peers.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">How to buy other {s.sector} stocks</h2>
            <div className="flex flex-wrap gap-2">
              {peers.map((p) => (
                <Link key={p.symbol} href={`/how-to-buy/${p.symbol}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground">
                  <CompanyLogo symbol={p.symbol} size={18} /> Buy {p.symbol}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
