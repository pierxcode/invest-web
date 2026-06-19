import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { getPublicPortfolio } from "@/lib/public-portfolio"
import { InvestLogo } from "@/components/logo"
import { PortfolioChart } from "@/components/portfolio-chart"
import { Button } from "@/components/ui/button"

export const revalidate = 60

interface Props {
  params: Promise<{ id: string }>
}

const eur = (n: number, d = 0) => "€" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const p = await getPublicPortfolio(id)
  if (!p) return { title: "Portfolio — Invest" }
  const dir = p.totalReturn >= 0 ? "+" : ""
  const title = `${p.username}'s portfolio — ${dir}${p.totalReturnPct.toFixed(1)}% on Invest`
  const description = `${p.username} is worth ${eur(p.totalValue)} (${dir}${p.totalReturnPct.toFixed(1)}%) trading ${p.holdings.length} stocks on Invest. Build your own €1M portfolio, risk-free.`
  return {
    title,
    description,
    openGraph: { title, description, type: "profile", url: `https://stocksimulator.io/p/${id}` },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function SharePage({ params }: Props) {
  const { id } = await params
  const p = await getPublicPortfolio(id)
  if (!p) notFound()

  const up = p.totalReturn >= 0
  const since = new Date(p.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      {/* Top bar */}
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <InvestLogo size={20} className="text-foreground" />
            <span className="text-sm font-semibold text-foreground">Invest</span>
          </Link>
          <Link href="/onboarding">
            <Button size="sm">Start your €1M portfolio</Button>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 pb-24 pt-10">
        {/* Identity */}
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-bold text-black">
            {p.username.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{p.username}</h1>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                Lvl {p.level} · {p.levelTitle}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Trading on Invest since {since}</p>
          </div>
        </div>

        {/* Value hero */}
        <div className="mt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Portfolio value</p>
          <div className="flex flex-wrap items-end gap-3">
            <p className="text-5xl font-bold tracking-tight tabular-nums text-white">{eur(p.totalValue)}</p>
            <span className={`mb-1 flex items-center gap-1 text-base font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
              {up ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
              {up ? "+" : ""}{eur(p.totalReturn)} ({up ? "+" : ""}{p.totalReturnPct.toFixed(2)}%)
            </span>
          </div>
        </div>

        {/* Chart */}
        {p.series.length > 1 && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <PortfolioChart points={p.series} />
          </div>
        )}

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Holdings", value: String(p.holdings.length) },
            { label: "Trades", value: String(p.tradeCount) },
            { label: "Cash", value: eur(p.cash) },
            { label: "Top pick", value: p.best ? `${p.best.symbol} ${p.best.plPct >= 0 ? "+" : ""}${p.best.plPct.toFixed(0)}%` : "—" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
              <p className="text-[15px] font-semibold tabular-nums text-foreground">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Holdings */}
        {p.holdings.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Holdings</p>
            <div className="space-y-1">
              {p.holdings.map((h) => {
                const plUp = h.plPct >= 0
                return (
                  <Link key={h.symbol} href={`/stocks/${h.symbol}`} className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.03]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                      {h.symbol.slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{h.symbol}</p>
                      <div className="mt-1 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-white/[0.05]">
                        <div className="h-full rounded-full bg-foreground/40" style={{ width: `${Math.min(h.weight, 100)}%` }} />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums text-foreground">{eur(h.value, 0)}</p>
                      <p className={`text-xs tabular-nums ${plUp ? "text-success" : "text-danger"}`}>
                        {plUp ? "+" : ""}{h.plPct.toFixed(2)}% · {h.weight.toFixed(0)}%
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Badges */}
        {p.badges.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              Badges · {p.points.toLocaleString()} pts
            </p>
            <div className="flex flex-wrap gap-2">
              {p.badges.map((b) => (
                <div key={b.name} className="flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.02] px-3 py-1.5" title={b.name}>
                  <span className="text-base">{b.icon}</span>
                  <span className="text-xs font-medium text-foreground/80">{b.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent activity */}
        {p.transactions.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Recent activity</p>
            <div className="space-y-1">
              {p.transactions.slice(0, 8).map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-2">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${t.type === "buy" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}>
                    {t.type === "buy" ? "B" : "S"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {t.type === "buy" ? "Bought" : "Sold"} {t.quantity} {t.symbol}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(t.executedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums text-foreground/80">{usd(t.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Think you can do better?</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Get €1,000,000 in virtual cash and trade real stocks, risk-free. Climb the global leaderboard.
          </p>
          <Link href="/onboarding" className="mt-6 inline-block">
            <Button size="lg">Start your €1M portfolio</Button>
          </Link>
          <p className="mt-4 text-[11px] text-muted-foreground/50">Simulated portfolio · not financial advice</p>
        </div>
      </div>
    </main>
  )
}
