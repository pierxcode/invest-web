import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ExternalLink, Users, BarChart3, ChevronRight } from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { StockCard } from '@/components/stock-card'
import { CompanyLogo } from '@/components/company-logo'
import { RecentlyViewedRecorder } from '@/components/recently-viewed'
import { getFinancials } from '@/lib/financials'
import { getPopular } from '@/lib/market'
import { getTickerNews, timeAgo } from '@/lib/news'
import { computeRating } from '@/lib/rating'
import { COMPANIES } from '@/lib/companies'
import { COMPARISONS, compareSlug } from '@/lib/comparisons'
import { topTradersFor } from '@/lib/leaders'
import { RatingCard } from './RatingCard'

// Pre-render the largest ~120 companies at build; every other ticker (the long
// tail of the 500 + anything searched) renders on demand and is then cached
// (ISR). Keeps the build fast and avoids hammering the data API at build time.
export function generateStaticParams() {
  return [...COMPANIES]
    .sort((a, b) => b.cap - a.cap)
    .slice(0, 120)
    .map((c) => ({ symbol: c.symbol }))
}
import StockChart from './StockChart'
import BuyPanel from './BuyPanel'
import WatchButton from './WatchButton'
import DonutChart from './DonutChart'
import FinancialsCharts from './FinancialsCharts'
import StockInsight from './StockInsight'

// ─── Types ────────────────────────────────────────────────────────────────────

interface TickerDetails {
  ticker: string
  name: string
  description?: string
  market_cap?: number
  total_employees?: number
  homepage_url?: string
  primary_exchange?: string
  currency_name?: string
}

interface DayAgg {
  o: number; h: number; l: number; c: number; v: number; t: number; vw?: number
}

interface PageProps {
  params: Promise<{ symbol: string }>
}

// ─── Polygon data fetchers ────────────────────────────────────────────────────

const API = process.env.POLYGON_API_KEY

async function getTickerDetails(symbol: string): Promise<TickerDetails | null> {
  try {
    const r = await fetch(`https://api.polygon.io/v3/reference/tickers/${symbol}?apiKey=${API}`, {
      next: { revalidate: 3600 },
    })
    const json = await r.json()
    return json.results ?? null
  } catch { return null }
}

async function getPrevClose(symbol: string): Promise<DayAgg | null> {
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apiKey=${API}`,
      { next: { revalidate: 300 } }
    )
    const json = await r.json()
    return json.results?.[0] ?? null
  } catch { return null }
}

async function getCandles(symbol: string): Promise<DayAgg[]> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 35 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=30&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    const json = await r.json()
    return json.results ?? []
  } catch { return [] }
}

// Longer daily history (~5y) for the interactive chart's timeframe tabs.
async function getHistory(symbol: string): Promise<DayAgg[]> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 5 * 365 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=2000&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    const json = await r.json()
    return json.results ?? []
  } catch { return [] }
}

// Live price snapshot (as of right now) to extend the chart line to the current quote.
async function getSnapshot(symbol: string): Promise<number | null> {
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers/${symbol}?apiKey=${API}`,
      { next: { revalidate: 30 } }
    )
    if (!r.ok) return null
    const j = await r.json()
    const t = j.ticker
    const cands = [t?.lastTrade?.p, t?.min?.c, t?.day?.c, t?.prevDay?.c]
    return cands.find((v) => typeof v === 'number' && v > 0) ?? null
  } catch { return null }
}

// ─── Formatters ───────────────────────────────────────────────────────────────

function fmt(n: number | undefined, dec = 2): string {
  if (n == null) return '—'
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}

function fmtBig(n: number | undefined): string {
  if (!n) return '—'
  if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T'
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B'
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M'
  return '$' + n.toLocaleString()
}

function fmtVol(n: number | undefined): string {
  if (!n) return '—'
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B'
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K'
  return n.toFixed(0)
}

// ─── SEO metadata ─────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()
  const details = await getTickerDetails(symbol)
  const company = COMPANIES.find((c) => c.symbol === symbol)
  const name = details?.name ?? company?.name
  if (!name) return { title: 'Stock Not Found' }
  const canonical = `https://stocksimulator.io/stocks/${symbol}`
  const title = `${name} (${symbol}) Stock — Price, Forecast & How to Trade | Invest`
  const description = `Is ${symbol} a buy? See ${name}'s live price, chart, financials, and Invest's Buy/Hold/Sell signal — and practice trading ${symbol} risk-free with €1,000,000 in virtual cash.`
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: `${symbol} · ${name} | Invest`, description, type: 'website', url: canonical },
    twitter: { card: 'summary_large_image', title, description },
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function StockPage({ params }: PageProps) {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()

  const [detailsRaw, prevClose, candles, history, livePrice, financials, popular, news] = await Promise.all([
    getTickerDetails(symbol),
    getPrevClose(symbol),
    getCandles(symbol),
    getHistory(symbol),
    getSnapshot(symbol),
    getFinancials(symbol),
    getPopular(),
    getTickerNews(symbol, 5),
  ])

  // Resilient fallback: for a known top-100 company, render with the curated
  // name/market-cap even if the live API hiccups (so a rate-limited build or a
  // transient outage never bakes in a 404). Unknown symbols still 404.
  const company = COMPANIES.find((c) => c.symbol === symbol)
  const details: TickerDetails | null =
    detailsRaw ?? (company ? { ticker: symbol, name: company.name, market_cap: company.cap * 1e9 } : null)

  if (!details) notFound()

  // ── Price + day-change (robust across Polygon plan limits) ───────────────────
  const closes = (history.length ? history : candles).map((c) => c.c).filter((c) => c > 0)
  const lastClose = closes.length ? closes[closes.length - 1] : undefined
  const prevDayClose = closes.length >= 2 ? closes[closes.length - 2] : undefined
  const hasLive = livePrice != null && livePrice > 0
  const price = hasLive ? livePrice : lastClose
  const baseline = hasLive && livePrice !== lastClose ? lastClose : prevDayClose
  const dayChange = price != null && baseline != null ? price - baseline : undefined
  const dayChangePct = dayChange != null && baseline ? (dayChange / baseline) * 100 : undefined
  const isUp = (dayChangePct ?? 0) >= 0

  const lastBar = history.length ? history[history.length - 1] : prevClose
  const slimCandles = candles.map((c) => ({ c: c.c, t: c.t }))

  // 52-week range (from daily history — always available).
  const yearAgo = Date.now() - 365 * 86400000
  const yrBars = history.filter((c) => c.t >= yearAgo)
  const hi52 = yrBars.length ? Math.max(...yrBars.map((c) => c.h ?? c.c)) : undefined
  const lo52 = yrBars.length ? Math.min(...yrBars.map((c) => c.l ?? c.c)) : undefined

  // Fundamentals (TTM) from quarterly financials — only shown when computable.
  const epsSeq = financials.map((f) => f.eps).filter((v): v is number => v != null)
  const revSeq = financials.map((f) => f.revenue).filter((v): v is number => v != null)
  const ttmEps = epsSeq.length >= 4 ? epsSeq.slice(-4).reduce((a, b) => a + b, 0) : null
  const ttmRev = revSeq.length >= 4 ? revSeq.slice(-4).reduce((a, b) => a + b, 0) : null
  const pe = ttmEps && ttmEps > 0 && price ? price / ttmEps : null

  const rating = computeRating({ closes, financials, pe })

  // SEO: freshness, historical performance, and an entity + verdict sentence.
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const perf = (days: number) => {
    if (closes.length <= days || price == null) return null
    const past = closes[closes.length - 1 - days]
    return past > 0 ? ((price - past) / past) * 100 : null
  }
  const ret1m = perf(21)
  const ret6m = perf(126)
  const ret1y = perf(252)
  const ret5y = perf(1260)
  const perfRows = [
    { label: '1M', value: ret1m },
    { label: '6M', value: ret6m },
    { label: '1Y', value: ret1y },
    { label: '5Y', value: ret5y },
  ].filter((r) => r.value != null)
  const seoIntro = `${details.name} (${symbol}) is a publicly traded company${details.primary_exchange ? ` listed on the ${details.primary_exchange}` : ''}. As of ${asOf}, Invest's signal rates ${symbol} a ${rating.verdict}${ret1y != null ? `, with the stock ${ret1y >= 0 ? 'up' : 'down'} ${Math.abs(ret1y).toFixed(0)}% over the past year` : ''}. You can practice trading ${symbol} risk-free with €1,000,000 in virtual cash.`

  const stats = [
    { label: 'Market Cap', value: fmtBig(details.market_cap) },
    { label: 'Volume', value: fmtVol(lastBar?.v) },
    { label: '52-wk High', value: fmt(hi52) },
    { label: '52-wk Low', value: fmt(lo52) },
    { label: 'Day High', value: fmt(lastBar?.h) },
    { label: 'Day Low', value: fmt(lastBar?.l) },
    ...(pe != null ? [{ label: 'P/E (TTM)', value: pe.toFixed(2) }] : []),
    ...(ttmRev != null ? [{ label: 'Revenue (TTM)', value: fmtBig(ttmRev) }] : []),
    ...(ttmEps != null ? [{ label: 'EPS (TTM)', value: '$' + ttmEps.toFixed(2) }] : []),
  ]

  // Data-driven FAQs — unique per stock (real numbers vary the text across pages).
  const faqs = [
    {
      q: `Is ${symbol} a good stock to buy right now?`,
      a: `As of ${asOf}, Invest's signal rates ${symbol} a ${rating.verdict}, based on its price trend, valuation, and fundamentals${pe != null ? ` (P/E around ${pe.toFixed(1)})` : ''}${ret1y != null ? `, with the stock ${ret1y >= 0 ? 'up' : 'down'} ${Math.abs(ret1y).toFixed(0)}% over the past year` : ''}. This is an educational signal, not financial advice — the best way to test the thesis is to practice trading ${symbol} risk-free first.`,
    },
    {
      q: `What is ${details.name}'s (${symbol}) market cap?`,
      a: details.market_cap
        ? `${details.name} has a market capitalization of approximately ${fmtBig(details.market_cap)}${ttmRev != null ? `, on trailing-twelve-month revenue of about ${fmtBig(ttmRev)}` : ''}.`
        : `${details.name} (${symbol}) is one of the most actively traded securities in the market.`,
    },
    {
      q: `How has ${symbol} stock performed?`,
      a: `${symbol} is ${ret1y != null ? `${ret1y >= 0 ? 'up' : 'down'} ${Math.abs(ret1y).toFixed(0)}% over the past year` : 'actively traded'}${ret6m != null ? ` and ${ret6m >= 0 ? 'up' : 'down'} ${Math.abs(ret6m).toFixed(0)}% over six months` : ''}. Its 52-week range runs roughly from ${fmt(lo52)} to ${fmt(hi52)}. Past performance doesn't predict future results.`,
    },
    {
      q: `How can I practice trading ${symbol} for free?`,
      a: `On Invest you get €1,000,000 in virtual cash and can buy ${symbol} at real market prices right in your browser — no download and no real money at risk. Create a free account to save your portfolio and track its performance over time.`,
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Stocks', item: 'https://stocksimulator.io/stocks' },
          { '@type': 'ListItem', position: 2, name: `${details.name} (${symbol})`, item: `https://stocksimulator.io/stocks/${symbol}` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Invest — Stock Market Simulator',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'iOS, Web',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Practice trading ${symbol} and thousands of other stocks with €1M virtual cash.`,
      },
      {
        '@type': 'WebPage',
        name: `${details.name} (${symbol}) Stock`,
        url: `https://stocksimulator.io/stocks/${symbol}`,
        description: seoIntro,
        dateModified: new Date().toISOString(),
        about: { '@type': 'Corporation', name: details.name, tickerSymbol: symbol },
      },
    ],
  }

  const relatedStocks = popular.filter((s) => s.symbol !== symbol).slice(0, 6)

  // Head-to-head comparison links: curated comparisons featuring this ticker,
  // then filled out with same-sector peers from the company list.
  const sector = COMPANIES.find((c) => c.symbol === symbol)?.sector
  const curatedPeers = COMPARISONS
    .filter((c) => c.a === symbol || c.b === symbol)
    .map((c) => (c.a === symbol ? c.b : c.a))
  const sectorPeers = sector
    ? COMPANIES.filter((c) => c.sector === sector && c.symbol !== symbol).map((c) => c.symbol)
    : []
  const comparePeers = Array.from(new Set([...curatedPeers, ...sectorPeers])).slice(0, 5)

  // Identity block (passed into the client chart so it sits beside the price).
  const identity = (
    <div className="flex items-start gap-3">
      <CompanyLogo symbol={symbol} size={48} className="mt-0.5" />
      <div>
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-md bg-white/[0.07] px-2 py-0.5 font-mono text-xs font-semibold tracking-wide text-foreground/80">
            {symbol}
          </span>
          {details.primary_exchange && (
            <span className="rounded bg-white/[0.04] px-1.5 py-0.5 text-[11px] text-muted-foreground">
              {details.primary_exchange}
            </span>
          )}
          <WatchButton symbol={symbol} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{details.name}</h1>
        {details.market_cap != null && (
          <p className="mt-1 text-sm text-muted-foreground">
            Market cap <span className="text-foreground/70">{fmtBig(details.market_cap)}</span>
          </p>
        )}
      </div>
    </div>
  )

  // Break the long company description into readable paragraphs.
  const aboutParagraphs: string[] = (() => {
    if (!details.description) return []
    const sentences = details.description.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [details.description]
    const paras: string[] = []
    for (let i = 0; i < sentences.length; i += 3) {
      paras.push(sentences.slice(i, i + 3).join("").trim())
    }
    return paras
  })()

  // ── Layout ───────────────────────────────────────────────────────────────────

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteNav />
      <RecentlyViewedRecorder symbol={symbol} name={details.name} />

      <main className="min-h-screen bg-background text-foreground antialiased">
        {/* ═══ HERO — identity, price, full-width chart ═══════════════════════ */}
        <section className="mx-auto max-w-6xl px-6 pt-8">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
            <a href="/" className="transition-colors hover:text-foreground">Home</a>
            <ChevronRight size={12} />
            <a href="/market" className="transition-colors hover:text-foreground">Market</a>
            <ChevronRight size={12} />
            <span className="text-foreground">{symbol}</span>
          </div>

          {/* Outlined chart section: identity + timeframe-aware delta + chart */}
          {history.length > 1 ? (
            <StockChart
              identity={identity}
              price={price ?? null}
              points={history.map((c) => ({ t: c.t, v: c.c }))}
              dayChange={dayChange}
              dayChangePct={dayChangePct}
            />
          ) : (
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                {identity}
                {price != null && (
                  <p className="text-4xl font-bold tracking-tight tabular-nums text-foreground">{fmt(price)}</p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ═══ BODY — Airbnb-style: data (left) + sticky buy panel (right) ════ */}
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-10">
          {/* Mobile buy panel sits up top, like Airbnb's mobile bar */}
          {price != null && (
            <div className="mb-6 lg:hidden">
              <BuyPanel symbol={symbol} name={details.name} exchange={details.primary_exchange} price={price} isUp={isUp} dayChangePct={dayChangePct} />
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            {/* LEFT — the stock data */}
            <div className="min-w-0 space-y-4">
              {/* SEO entity + verdict intro */}
              <p className="text-[15px] leading-relaxed text-foreground/80">{seoIntro}</p>

              {/* Stats grid */}
              <div className="mb-1 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Key stats</p>
                <p className="text-[11px] text-muted-foreground">As of {asOf}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {s.label}
                    </p>
                    <p className="text-[15px] font-semibold tabular-nums text-foreground">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Historical performance */}
              {perfRows.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Performance</p>
                  <div className="grid grid-cols-4 gap-2">
                    {perfRows.map((r) => {
                      const up = (r.value ?? 0) >= 0
                      return (
                        <div key={r.label} className="text-center">
                          <p className="text-[10px] uppercase text-muted-foreground">{r.label}</p>
                          <p className={`text-sm font-semibold tabular-nums ${up ? 'text-success' : 'text-danger'}`}>
                            {up ? '+' : ''}{r.value!.toFixed(1)}%
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Invest Buy/Hold/Sell signal */}
              <RatingCard rating={rating} symbol={symbol} />

              {/* Forecast + how-to-buy links */}
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href={`/stocks/${symbol}/forecast`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-foreground">
                    <BarChart3 size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">{symbol} forecast</p>
                    <p className="text-xs text-muted-foreground">12-month price targets</p>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
                </Link>
                <Link
                  href={`/how-to-buy/${symbol}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-foreground">
                    <Users size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">How to buy {symbol}</p>
                    <p className="text-xs text-muted-foreground">Beginner&apos;s step-by-step</p>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
                </Link>
              </div>

              {/* AI overview + sentiment, upcoming events, timeline */}
              <StockInsight symbol={symbol} />

              {/* Revenue + EPS */}
              <FinancialsCharts periods={financials} />

              {/* Latest news */}
              {news.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-6">
                  <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    Latest {symbol} news
                  </p>
                  <div className="space-y-1">
                    {news.map((n) => (
                      <a
                        key={n.id}
                        href={n.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.03]"
                      >
                        <p className="text-sm font-medium leading-snug text-foreground">{n.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {n.publisher} · {timeAgo(n.published)}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* About (full company description, lower + better formatted) */}
              {aboutParagraphs.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-6">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    About {details.name}
                  </p>
                  <div className="space-y-3">
                    {aboutParagraphs.map((para, i) => (
                      <p key={i} className="text-sm leading-relaxed text-muted-foreground">{para}</p>
                    ))}
                  </div>
                  {(details.total_employees || details.homepage_url) && (
                    <div className="mt-4 flex items-center gap-6 border-t border-border pt-4">
                      {details.total_employees && (
                        <div className="flex items-center gap-2">
                          <Users size={14} className="text-muted-foreground" />
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Employees</p>
                            <p className="text-[13px] font-semibold text-foreground">
                              {details.total_employees.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )}
                      {details.homepage_url && (
                        <a
                          href={details.homepage_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <ExternalLink size={12} />
                          {details.homepage_url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Win rate (black & white) */}
              <DonutChart candles={slimCandles} symbol={symbol} />

              {/* How to trade */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  How to practice trading {symbol}
                </p>
                <ol className="space-y-3">
                  {[
                    { step: `Use the ${symbol} buy panel above`, detail: 'Set a quantity and hit Buy at the real market price — right here, nothing to download.' },
                    { step: 'Trade with €1,000,000 virtual cash', detail: 'You get a million in virtual money instantly to invest, risk-free.' },
                    { step: 'Create a free account to save it', detail: 'Sign up in seconds to keep your portfolio and track its performance.' },
                    { step: 'Track and compete', detail: 'Watch your portfolio grow and climb the global leaderboard — or start a private league.' },
                    { step: 'Prefer mobile? Get the iOS app', detail: 'Invest is also free on the App Store, synced with your web account.' },
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.step}</p>
                        <p className="text-[13px] text-muted-foreground">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Leaderboard */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    Top {symbol} traders on Invest
                  </p>
                  <a href="/leaderboard" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                    Full leaderboard <ChevronRight size={12} />
                  </a>
                </div>
                <div>
                  {topTradersFor(symbol).map((row, i) => (
                    <div key={i} className={`flex items-center gap-3 py-2.5 ${i < 4 ? 'border-b border-border' : ''}`}>
                      <span className="w-6 text-sm">
                        {row.medal ?? <span className="font-mono text-[11px] text-muted-foreground">#{row.rank}</span>}
                      </span>
                      <BarChart3 size={14} className="text-muted-foreground" />
                      <span className="flex-1 text-sm font-medium text-foreground/90">{row.name}</span>
                      <span className="text-[13px] font-bold tabular-nums text-success">{row.pct}</span>
                      <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Frequently asked questions
                </p>
                {faqs.map((faq, i) => (
                  <div key={i}>
                    {i > 0 && <div className="my-4 h-px bg-border" />}
                    <h3 className="mb-1.5 text-sm font-semibold text-foreground">{faq.q}</h3>
                    <p className="text-[13px] leading-relaxed text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>

              {/* Related — uniform cards that fit the column */}
              {relatedStocks.length > 0 && (
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    More stocks to practice
                  </p>
                  <div className="grid items-stretch gap-3 sm:grid-cols-2">
                    {relatedStocks.map((s) => (
                      <StockCard key={s.symbol} s={s} />
                    ))}
                  </div>
                </div>
              )}

              {/* Compare head-to-head */}
              {comparePeers.length > 0 && (
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    Compare {symbol} with peers
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {comparePeers.map((peer) => (
                      <Link
                        key={peer}
                        href={`/compare/${compareSlug(symbol, peer)}`}
                        className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-700 hover:text-foreground"
                      >
                        {symbol} vs {peer}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer note */}
              <div className="flex items-center justify-between border-t border-border pt-6">
                <span className="text-xs text-muted-foreground">Invest — Stock Market Simulator</span>
                <span className="text-[11px] text-muted-foreground/50">Not financial advice.</span>
              </div>
            </div>

            {/* RIGHT — sticky buy panel within the body width (desktop) */}
            {price != null && (
              <aside className="hidden lg:block">
                <div className="sticky top-20">
                  <BuyPanel symbol={symbol} name={details.name} exchange={details.primary_exchange} price={price} isUp={isUp} dayChangePct={dayChangePct} />
                  <p className="mt-3 px-1 text-center text-[11px] text-muted-foreground/60">
                    Prices via Polygon · {hasLive ? 'live quote' : 'last close'}
                  </p>
                </div>
              </aside>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
