import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  ExternalLink, Users, BarChart3, ArrowUpRight, ArrowDownRight, ChevronRight,
} from 'lucide-react'
import { SiteNav } from '@/components/site-nav'
import { getFinancials } from '@/lib/financials'
import EngineChart from './EngineChart'
import BuyPanel from './BuyPanel'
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

// Intraday 30-minute bars over the last ~8 days, powering the 1D / 5D views.
async function getIntraday(symbol: string): Promise<{ t: number; v: number }[]> {
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 8 * 86400000).toISOString().slice(0, 10)
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/30/minute/${from}/${to}?adjusted=true&sort=asc&limit=500&apiKey=${API}`,
      { next: { revalidate: 300 } }
    )
    const json = await r.json()
    return (json.results ?? []).map((b: DayAgg) => ({ t: b.t, v: b.c }))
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
  if (!details) return { title: 'Stock Not Found' }
  return {
    title: `${details.name} (${symbol}) Stock Price — Practice Trading | Invest`,
    description: `Trade ${details.name} (${symbol}) risk-free with €1,000,000 virtual cash. Live price, chart, and stats. The best stock simulator on iOS.`,
    openGraph: {
      title: `${symbol} · ${details.name} | Invest Simulator`,
      description: `Practice trading ${symbol} with €1M virtual money. Real prices, zero risk.`,
      type: 'website',
      url: `https://stocksimulator.io/stocks/${symbol}`,
    },
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function StockPage({ params }: PageProps) {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase()

  const [details, prevClose, candles, history, intraday, livePrice, financials] = await Promise.all([
    getTickerDetails(symbol),
    getPrevClose(symbol),
    getCandles(symbol),
    getHistory(symbol),
    getIntraday(symbol),
    getSnapshot(symbol),
    getFinancials(symbol),
  ])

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

  const stats = [
    { label: 'Market Cap', value: fmtBig(details.market_cap) },
    { label: 'Volume', value: fmtVol(lastBar?.v) },
    { label: 'Day High', value: fmt(lastBar?.h) },
    { label: 'Day Low', value: fmt(lastBar?.l) },
    { label: 'Open', value: fmt(lastBar?.o) },
    { label: 'VWAP', value: fmt(lastBar?.vw) },
  ]

  const faqs = [
    {
      q: `What is ${details.name} (${symbol}) stock?`,
      a: `${details.name} (${symbol}) is a publicly traded company${details.primary_exchange ? ` listed on the ${details.primary_exchange}` : ''}. ${details.description ? details.description.slice(0, 300) + '...' : 'It is one of the most actively traded securities in the market.'}`,
    },
    {
      q: `How can I practice trading ${symbol} without risk?`,
      a: `Download Invest — a free iOS stock simulator. You get €1,000,000 in virtual cash to trade ${symbol} at real market prices with no financial risk whatsoever. It's the safest way to learn.`,
    },
    {
      q: `What is a stock market simulator?`,
      a: `A stock simulator lets you buy and sell real stocks using virtual money. You experience real market dynamics, real prices, and real news — but without putting actual money at risk. It's ideal for beginners and experienced investors testing new strategies.`,
    },
    {
      q: `Is ${symbol} a good stock for beginner investors to practice with?`,
      a: `Yes — ${symbol} is one of the most popular stocks on Invest. It has high liquidity, strong analyst coverage, and extensive news coverage, making it a great learning tool for understanding how major stocks behave.`,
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
        operatingSystem: 'iOS',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Practice trading ${symbol} and thousands of other stocks with €1M virtual cash.`,
      },
    ],
  }

  const popularStocks = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX']
    .filter((s) => s !== symbol)
    .slice(0, 6)

  const ChangeBadge = dayChangePct != null && (
    <div className="flex items-center gap-1.5">
      {isUp ? (
        <ArrowUpRight size={18} className="text-success" />
      ) : (
        <ArrowDownRight size={18} className="text-danger" />
      )}
      <span className={`text-sm font-semibold tabular-nums ${isUp ? 'text-success' : 'text-danger'}`}>
        {isUp ? '+' : ''}{dayChange?.toFixed(2)} ({isUp ? '+' : ''}{dayChangePct.toFixed(2)}%)
      </span>
    </div>
  )

  // ── Layout ───────────────────────────────────────────────────────────────────

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteNav />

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

          {/* Identity + price */}
          <div className="flex flex-wrap items-end justify-between gap-4">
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
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{details.name}</h1>
              {details.market_cap != null && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Market cap <span className="text-foreground/70">{fmtBig(details.market_cap)}</span>
                </p>
              )}
            </div>
            {price != null && (
              <div className="text-right">
                <p className="text-4xl font-bold tracking-tight tabular-nums text-foreground">{fmt(price)}</p>
                <div className="mt-1.5 flex justify-end">{ChangeBadge}</div>
              </div>
            )}
          </div>

          {/* Full-width chart */}
          {history.length > 1 && (
            <div className="mt-8">
              <EngineChart
                points={history.map((c) => ({ t: c.t, v: c.c }))}
                intraday={intraday}
                livePrice={livePrice}
              />
            </div>
          )}
        </section>

        {/* ═══ BODY — Airbnb-style: data (left) + sticky buy panel (right) ════ */}
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-10">
          {/* Mobile buy panel sits up top, like Airbnb's mobile bar */}
          {price != null && (
            <div className="mb-6 lg:hidden">
              <BuyPanel symbol={symbol} price={price} isUp={isUp} dayChangePct={dayChangePct} />
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            {/* LEFT — the stock data */}
            <div className="min-w-0 space-y-4">
              {/* Stats grid */}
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

              {/* Revenue + EPS */}
              <FinancialsCharts periods={financials} />

              {/* AI timeline + upcoming events */}
              <StockInsight symbol={symbol} />

              {/* Win rate (black & white) */}
              <DonutChart candles={slimCandles} symbol={symbol} />

              {/* About */}
              {details.description && (
                <div className="rounded-2xl border border-border bg-card p-6">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    About {details.name}
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{details.description}</p>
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

              {/* How to trade */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  How to practice trading {symbol}
                </p>
                <ol className="space-y-3">
                  {[
                    { step: 'Download Invest', detail: 'Free on the App Store. No subscription, no credit card.' },
                    { step: 'Create an account', detail: 'Takes under 60 seconds. Just an email.' },
                    { step: 'Get €1M virtual cash', detail: 'Your starting balance, instantly. No deposit needed.' },
                    { step: `Search for ${symbol}`, detail: 'Set a quantity and tap Buy at the real market price.' },
                    { step: 'Track and compete', detail: 'Watch your portfolio grow and climb the global leaderboard.' },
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
                  <a href="/leaderboard/global" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                    Full leaderboard <ChevronRight size={12} />
                  </a>
                </div>
                <div>
                  {[
                    { rank: 1, name: 'BullishApe123', pct: '+147.3%', value: '€2,473,000', medal: '🥇' },
                    { rank: 2, name: 'DiamondHands_EU', pct: '+134.8%', value: '€2,348,000', medal: '🥈' },
                    { rank: 3, name: 'TeslaOrBust', pct: '+112.6%', value: '€2,126,000', medal: '🥉' },
                    { rank: 4, name: 'MarketWizard99', pct: '+98.4%', value: '€1,984,000', medal: null },
                    { rank: 5, name: 'StockSavant', pct: '+87.1%', value: '€1,871,000', medal: null },
                  ].map((row, i) => (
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

              {/* Related */}
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  More stocks to practice
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {popularStocks.map((s) => (
                    <a
                      key={s}
                      href={`/stocks/${s}`}
                      className="flex items-center gap-2 rounded-lg border border-border bg-white/[0.02] px-3 py-2.5 transition-colors hover:bg-white/[0.04]"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.06] text-[10px] font-bold text-muted-foreground">
                        {s.slice(0, 2)}
                      </div>
                      <span className="text-[13px] font-medium text-foreground/90">{s}</span>
                    </a>
                  ))}
                </div>
              </div>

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
                  <BuyPanel symbol={symbol} price={price} isUp={isUp} dayChangePct={dayChangePct} />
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
