"use client"

import { useMemo } from "react"
import Link from "next/link"
import { usePortfolio } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"
import { SiteNav } from "@/components/site-nav"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })
const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`

export default function AnalyticsPage() {
  const { hydrated, isOnboarded, positions, transactions, cash } = usePortfolio()
  const { prices, changes, invested, totalValue } = usePortfolioValue()

  const rows = useMemo(
    () =>
      positions
        .map((p) => {
          const price = prices[p.symbol] ?? p.averageCost
          const value = p.quantity * price
          const pl = p.quantity * (price - p.averageCost)
          const plPct = p.averageCost > 0 ? ((price - p.averageCost) / p.averageCost) * 100 : 0
          return { ...p, price, value, pl, plPct, day: changes[p.symbol] ?? null }
        })
        .sort((a, b) => b.value - a.value),
    [positions, prices, changes]
  )

  const stats = useMemo(() => {
    const buys = transactions.filter((t) => t.type === "buy").length
    const sells = transactions.filter((t) => t.type === "sell").length
    const volume = transactions.reduce((s, t) => s + t.total, 0)
    const winners = rows.filter((r) => r.pl > 0).length
    const losers = rows.filter((r) => r.pl < 0).length
    const best = rows.reduce<(typeof rows)[number] | null>((b, r) => (!b || r.plPct > b.plPct ? r : b), null)
    const worst = rows.reduce<(typeof rows)[number] | null>((b, r) => (!b || r.plPct < b.plPct ? r : b), null)
    const totalPl = rows.reduce((s, r) => s + r.pl, 0)
    return { buys, sells, volume, winners, losers, best, worst, totalPl }
  }, [transactions, rows])

  if (hydrated && !isOnboarded) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">
        <SiteNav />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Analytics</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted-foreground">Start trading to unlock portfolio analytics.</p>
          <Link href="/onboarding" className="mt-8 inline-block">
            <Button size="lg">Get started</Button>
          </Link>
        </div>
      </main>
    )
  }

  const alloc = [
    { label: "Cash", value: cash, color: "bg-foreground/40" },
    ...rows.map((r, i) => ({ label: r.symbol, value: r.value, color: ALLOC_COLORS[i % ALLOC_COLORS.length] })),
  ]

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Analytics</h1>
          <Link href="/portfolio" className="text-sm text-muted-foreground hover:text-foreground">
            ← Portfolio
          </Link>
        </div>

        {positions.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">Buy a few stocks to see allocation, P/L, and movers here.</p>
            <Link href="/market" className="mt-4 inline-block">
              <Button size="sm">Browse the market</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Allocation */}
            <div className="mt-6 rounded-2xl border border-border bg-card p-6">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Allocation</p>
              {/* stacked bar */}
              <div className="mb-5 flex h-3 w-full overflow-hidden rounded-full bg-white/[0.04]">
                {alloc.map((a) => (
                  <div key={a.label} className={a.color} style={{ width: `${totalValue > 0 ? (a.value / totalValue) * 100 : 0}%` }} />
                ))}
              </div>
              <div className="space-y-2.5">
                {alloc.map((a) => (
                  <div key={a.label} className="flex items-center gap-3">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${a.color}`} />
                    <span className="w-16 text-sm font-medium text-foreground">{a.label}</span>
                    <Progress value={totalValue > 0 ? (a.value / totalValue) * 100 : 0} className="h-1.5 flex-1" indicatorClassName={a.color} />
                    <span className="w-24 text-right text-xs tabular-nums text-muted-foreground">
                      {eur(a.value)} · {totalValue > 0 ? ((a.value / totalValue) * 100).toFixed(0) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stat tiles */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Invested", value: eur(invested) },
                { label: "Unrealized P/L", value: `${stats.totalPl >= 0 ? "+" : ""}${eur(stats.totalPl)}`, pl: stats.totalPl },
                { label: "Winners", value: String(stats.winners) },
                { label: "Losers", value: String(stats.losers) },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
                  <p
                    className={`text-[15px] font-semibold tabular-nums ${
                      "pl" in s ? ((s as { pl: number }).pl >= 0 ? "text-success" : "text-danger") : "text-foreground"
                    }`}
                  >
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Best / worst */}
            {(stats.best || stats.worst) && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {stats.best && (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Top performer</p>
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-semibold text-white">{stats.best.symbol}</span>
                      <span className="text-sm font-semibold tabular-nums text-success">{pct(stats.best.plPct)}</span>
                    </div>
                  </div>
                )}
                {stats.worst && (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Biggest laggard</p>
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-semibold text-white">{stats.worst.symbol}</span>
                      <span className={`text-sm font-semibold tabular-nums ${stats.worst.plPct >= 0 ? "text-success" : "text-danger"}`}>
                        {pct(stats.worst.plPct)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activity */}
            <div className="mt-4 rounded-2xl border border-border bg-card p-6">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Activity</p>
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { label: "Total trades", value: transactions.length },
                  { label: "Buys / Sells", value: `${stats.buys} / ${stats.sells}` },
                  { label: "Volume traded", value: eur(stats.volume) },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-xl font-bold tabular-nums text-white">{s.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

const ALLOC_COLORS = ["bg-vercel-blue", "bg-success", "bg-warning", "bg-vercel-purple", "bg-vercel-cyan", "bg-danger", "bg-vercel-pink"]
