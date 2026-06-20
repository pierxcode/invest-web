"use client"

import Link from "next/link"
import { ArrowUpRight, ArrowDownRight, Plus, ChevronRight, Trophy, GraduationCap, Building2 } from "lucide-react"
import { usePortfolio, STARTING_BALANCE } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"
import type { MarketStock, Mover } from "@/lib/market"
import { WatchlistStrip } from "@/components/watchlist-strip"
import { MarketStatus } from "@/components/market-status"
import { SentimentGauge } from "@/components/sentiment-gauge"
import { IndexCard } from "@/components/index-card"
import { MarketReport } from "@/components/market-report"
import { StockCard } from "@/components/stock-card"
import { CompanyLogo } from "@/components/company-logo"

const eur = (n: number, d = 2) => "€" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })

function greet() {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
}

function MoverRow({ m, up }: { m: Mover; up: boolean }) {
  return (
    <Link href={`/stocks/${m.symbol}`} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]">
      <CompanyLogo symbol={m.symbol} size={28} />
      <span className="flex-1 text-sm font-semibold text-foreground">{m.symbol}</span>
      <span className="text-xs tabular-nums text-muted-foreground">{m.price != null ? `$${m.price.toFixed(2)}` : "—"}</span>
      <span className={`w-16 text-right text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
        {m.changePercent != null ? `${m.changePercent >= 0 ? "+" : ""}${m.changePercent.toFixed(1)}%` : "—"}
      </span>
    </Link>
  )
}

export function HomeDashboard({
  popular,
  gainers,
  losers,
  world,
  sentiment,
}: {
  popular: MarketStock[]
  gainers: Mover[]
  losers: Mover[]
  world: MarketStock[]
  sentiment: number
}) {
  const { hydrated, account, positions } = usePortfolio()
  const { totalValue, totalReturn, prices, changes } = usePortfolioValue()

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="h-44 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    )
  }

  const name = account?.username ?? "investor"
  const totalReturnPct = (totalReturn / STARTING_BALANCE) * 100
  const up = totalReturn >= 0
  const dayChange = positions.reduce((s, p) => {
    const price = prices[p.symbol]
    const chg = changes[p.symbol]
    if (price == null || chg == null) return s
    return s + p.quantity * price * (chg / 100)
  }, 0)
  const dayUp = dayChange >= 0

  const holdingMovers = positions
    .map((p) => ({ symbol: p.symbol, chg: changes[p.symbol] ?? null, value: p.quantity * (prices[p.symbol] ?? p.averageCost) }))
    .filter((h) => h.chg != null)
    .sort((a, b) => (b.chg as number) - (a.chg as number))

  const hasPositions = positions.length > 0

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-6 py-8">
      {/* ── ① You ──────────────────────────────────────────────────────────── */}
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {greet()}, {name}
        </h1>

        {/* Portfolio hero */}
        <Link
          href="/portfolio"
          className="mt-4 block rounded-2xl border border-border bg-card p-6 transition-colors hover:border-zinc-700"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Portfolio value</p>
              <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums text-white">{eur(totalValue)}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`flex items-center gap-1 text-sm font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                {up ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {up ? "+" : ""}{eur(totalReturn)} ({up ? "+" : ""}{totalReturnPct.toFixed(2)}%)
                <span className="text-muted-foreground">all-time</span>
              </span>
              {hasPositions && (
                <span className={`text-xs tabular-nums ${dayUp ? "text-success" : "text-danger"}`}>
                  {dayUp ? "+" : ""}{eur(dayChange)} today
                </span>
              )}
            </div>
          </div>
        </Link>

        {/* Your movers / empty state */}
        {hasPositions ? (
          holdingMovers.length > 0 && (
            <div className="mt-4 rounded-2xl border border-border bg-card p-5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Your holdings today</p>
                <Link href="/portfolio" className="text-xs text-muted-foreground transition-colors hover:text-foreground">All holdings →</Link>
              </div>
              <div className="space-y-0.5">
                {holdingMovers.slice(0, 5).map((h) => (
                  <Link key={h.symbol} href={`/stocks/${h.symbol}`} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]">
                    <CompanyLogo symbol={h.symbol} size={28} />
                    <span className="flex-1 text-sm font-semibold text-foreground">{h.symbol}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">{eur(h.value)}</span>
                    <span className={`w-16 text-right text-xs font-semibold tabular-nums ${(h.chg as number) >= 0 ? "text-success" : "text-danger"}`}>
                      {(h.chg as number) >= 0 ? "+" : ""}{(h.chg as number).toFixed(1)}%
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">You haven&apos;t bought any stocks yet — start with €1,000,000 in virtual cash.</p>
            <Link href="/market" className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90">
              <Plus size={15} /> Find your first stock
            </Link>
          </div>
        )}

        <div className="mt-4">
          <WatchlistStrip />
        </div>
      </section>

      {/* ── ② The market ───────────────────────────────────────────────────── */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-white">The market today</h2>
          <div className="flex items-center gap-2">
            <MarketStatus compact />
            <SentimentGauge value={sentiment} compact />
          </div>
        </div>

        {/* Indices */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {world.slice(0, 4).map((s) => (
            <IndexCard key={s.symbol} s={s} />
          ))}
        </div>

        {/* Movers */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-2 flex items-center gap-1.5">
              <ArrowUpRight size={15} className="text-success" />
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Top gainers</p>
            </div>
            <div className="space-y-0.5">
              {gainers.slice(0, 4).map((m) => <MoverRow key={m.symbol} m={m} up />)}
              {gainers.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">Unavailable right now.</p>}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-2 flex items-center gap-1.5">
              <ArrowDownRight size={15} className="text-danger" />
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Top losers</p>
            </div>
            <div className="space-y-0.5">
              {losers.slice(0, 4).map((m) => <MoverRow key={m.symbol} m={m} up={false} />)}
              {losers.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">Unavailable right now.</p>}
            </div>
          </div>
        </div>

        {/* AI market report */}
        <div className="mt-4">
          <MarketReport region="us" />
        </div>
      </section>

      {/* ── ③ Discover & grow ──────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Discover &amp; grow</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/companies", Icon: Building2, title: "Largest companies", sub: "Ranked by market cap" },
            { href: "/leaderboard", Icon: Trophy, title: "Leaderboard", sub: "Climb the global ranks" },
            { href: "/learn", Icon: GraduationCap, title: "Learn to invest", sub: "Free lessons & quizzes" },
          ].map(({ href, Icon, title, sub }) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-foreground">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-muted-foreground">Popular on Invest</h3>
            <Link href="/market" className="text-xs text-muted-foreground transition-colors hover:text-foreground">Markets →</Link>
          </div>
          <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.slice(0, 6).map((s) => (
              <StockCard key={s.symbol} s={s} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
