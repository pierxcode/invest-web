"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ArrowDownRight, Wallet, PieChart, Plus, Star, ChevronRight } from "lucide-react"
import { usePortfolio, holdingsValue, STARTING_BALANCE } from "@/lib/store/portfolio"
import { computeAchievements } from "@/lib/achievements"
import type { ChartPoint } from "@/lib/chart/engine"
import { SiteNav } from "@/components/site-nav"
import { ShareButton } from "@/components/share-button"
import { PortfolioChart } from "@/components/portfolio-chart"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

const eur = (n: number, d = 2) => "€" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function PortfolioPage() {
  const { hydrated, isOnboarded, account, cash, positions, transactions, orders, cancelOrder } = usePortfolio()
  const openOrders = orders.filter((o) => o.status === "open")
  const [prices, setPrices] = useState<Record<string, number>>({})
  const [changes, setChanges] = useState<Record<string, number>>({})
  const [series, setSeries] = useState<ChartPoint[]>([])

  const symbolsKey = positions.map((p) => p.symbol).join(",")

  useEffect(() => {
    if (!symbolsKey) {
      setPrices({})
      setSeries([])
      return
    }
    fetch(`/api/quotes?symbols=${symbolsKey}`)
      .then((r) => r.json())
      .then((j) => {
        setPrices(j.prices ?? {})
        setChanges(j.changes ?? {})
      })
      .catch(() => {})
  }, [symbolsKey])

  useEffect(() => {
    if (!symbolsKey) return
    fetch("/api/portfolio-series", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ positions: positions.map((p) => ({ symbol: p.symbol, quantity: p.quantity })), cash }),
    })
      .then((r) => r.json())
      .then((j) => setSeries(j.series ?? []))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbolsKey, cash])

  const invested = useMemo(() => holdingsValue(positions, prices), [positions, prices])
  const costBasis = useMemo(() => positions.reduce((s, p) => s + p.quantity * p.averageCost, 0), [positions])
  const totalValue = cash + invested
  const totalReturn = totalValue - STARTING_BALANCE
  const totalReturnPct = (totalReturn / STARTING_BALANCE) * 100
  const dayChange = useMemo(
    () =>
      positions.reduce((s, p) => {
        const price = prices[p.symbol]
        const chg = changes[p.symbol]
        if (price == null || chg == null) return s
        return s + p.quantity * price * (chg / 100)
      }, 0),
    [positions, prices, changes]
  )
  const up = totalReturn >= 0
  const dayUp = dayChange >= 0
  const ach = useMemo(() => computeAchievements({ transactions, positions, totalValue }), [transactions, positions, totalValue])

  if (!hydrated) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">
        <SiteNav />
        <div className="mx-auto max-w-5xl px-6 py-20">
          <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
        </div>
      </main>
    )
  }

  if (!isOnboarded) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">
        <SiteNav />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-foreground">
            <Wallet size={26} />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Your portfolio</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
            Claim €1,000,000 in virtual cash and start building a portfolio with real market prices — risk-free.
          </p>
          <Link href="/onboarding" className="mt-8 inline-block">
            <Button size="lg">Get started with €1M</Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Hi {account?.username} 👋</p>
          <div className="flex items-center gap-3">
            <Link href="/analytics" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Analytics →
            </Link>
            <ShareButton />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Total value</p>
            <p className="text-5xl font-bold tracking-tight tabular-nums text-white">{eur(totalValue)}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`flex items-center gap-1 text-sm font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
              {up ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {up ? "+" : ""}{eur(totalReturn)} ({up ? "+" : ""}{totalReturnPct.toFixed(2)}%)
              <span className="text-muted-foreground">all-time</span>
            </span>
            {positions.length > 0 && (
              <span className={`text-xs tabular-nums ${dayUp ? "text-success" : "text-danger"}`}>
                {dayUp ? "+" : ""}{eur(dayChange)} today
              </span>
            )}
          </div>
        </div>

        {/* Chart */}
        <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
          {series.length > 1 ? (
            <PortfolioChart points={series} />
          ) : (
            <div className="flex h-[200px] flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">
                {positions.length === 0 ? "Your portfolio is empty." : "Building your performance chart…"}
              </p>
              {positions.length === 0 && (
                <Link href="/market">
                  <Button size="sm">
                    <Plus size={14} /> Find a stock to buy
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Summary tiles */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Cash", value: eur(cash, 0) },
            { label: "Invested", value: eur(invested, 0) },
            { label: "Cost basis", value: eur(costBasis, 0) },
            { label: "Holdings", value: String(positions.length) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
              <p className="text-[15px] font-semibold tabular-nums text-foreground">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Level strip */}
        <Link
          href="/achievements"
          className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-foreground">
            <Star size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold text-white">
                Level {ach.level} · {ach.levelTitle}
              </p>
              <p className="text-xs text-muted-foreground">{ach.points.toLocaleString()} pts</p>
            </div>
            <Progress value={ach.progress} indicatorClassName="bg-success" className="mt-2 h-1.5" />
          </div>
          <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
        </Link>

        {/* Open orders */}
        {openOrders.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Open limit orders
            </p>
            <div className="space-y-1">
              {openOrders.map((o) => (
                <div key={o.id} className="flex items-center gap-3 py-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                      o.side === "buy" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
                    }`}
                  >
                    {o.side === "buy" ? "B" : "S"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {o.side === "buy" ? "Buy" : "Sell"} {o.quantity} {o.symbol}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Limit ${o.limitPrice.toFixed(2)} · waiting to fill
                    </p>
                  </div>
                  <button
                    onClick={() => cancelOrder(o.id)}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Holdings */}
        {positions.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              <PieChart size={13} /> Holdings
            </p>
            <div className="space-y-1">
              {positions.map((p) => {
                const price = prices[p.symbol] ?? p.averageCost
                const value = p.quantity * price
                const pl = p.quantity * (price - p.averageCost)
                const plPct = p.averageCost > 0 ? ((price - p.averageCost) / p.averageCost) * 100 : 0
                const plUp = pl >= 0
                return (
                  <Link
                    key={p.symbol}
                    href={`/stocks/${p.symbol}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                      {p.symbol.slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{p.symbol}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {p.quantity} @ {usd(p.averageCost)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums text-foreground">{eur(value, 2)}</p>
                      <p className={`text-xs tabular-nums ${plUp ? "text-success" : "text-danger"}`}>
                        {plUp ? "+" : ""}{eur(pl, 2)} ({plUp ? "+" : ""}{plPct.toFixed(2)}%)
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Transactions */}
        {transactions.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Recent activity</p>
            <div className="space-y-1">
              {transactions.slice(0, 10).map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                      t.type === "buy" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
                    }`}
                  >
                    {t.type === "buy" ? "B" : "S"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {t.type === "buy" ? "Bought" : "Sold"} {t.quantity} {t.symbol}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(t.executedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums text-foreground/80">{usd(t.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
