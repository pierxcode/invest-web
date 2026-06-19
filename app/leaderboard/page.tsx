"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePortfolio, STARTING_BALANCE } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"
import { SiteNav } from "@/components/site-nav"
import { LeaguesPanel } from "@/components/leagues-panel"
import { Button } from "@/components/ui/button"
import { IconLeaderboard } from "@/components/nav-icons"

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })

interface Row {
  username: string
  value: number
  isUser?: boolean
}

export default function LeaderboardPage() {
  const { hydrated, isOnboarded, account } = usePortfolio()
  const { totalValue } = usePortfolioValue()
  const [field, setField] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((j) => setField(j.rows ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const rows = useMemo(() => {
    // Merge in the signed-in user's live value (replace their server row, which
    // may be a tick stale) and re-rank.
    const mine = account?.username
    const others = field.filter((r) => !(mine && r.username === mine))
    const all: Row[] = [...others]
    if (isOnboarded && account) all.push({ username: account.username, value: totalValue, isUser: true })
    return all.sort((a, b) => b.value - a.value).slice(0, 50).map((r, i) => ({ ...r, rank: i + 1 }))
  }, [field, account, isOnboarded, totalValue])

  const medals = ["🥇", "🥈", "🥉"]

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <IconLeaderboard size={22} />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Global leaderboard</h1>
            <p className="text-sm text-muted-foreground">Real traders, ranked by total portfolio value · €1M start</p>
          </div>
        </div>

        <LeaguesPanel />

        <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Global leaderboard</h2>

        {hydrated && !isOnboarded && (
          <div className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row">
            <p className="text-sm text-muted-foreground">Claim your €1M and get on the board.</p>
            <Link href="/onboarding">
              <Button size="sm">Join the leaderboard</Button>
            </Link>
          </div>
        )}

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-white/[0.04]" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="text-muted-foreground">No traders yet — be the first.</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {rows.map((r, i) => {
              const ret = ((r.value - STARTING_BALANCE) / STARTING_BALANCE) * 100
              const up = ret >= 0
              return (
                <div
                  key={`${r.username}-${i}`}
                  className={`flex items-center gap-3 px-5 py-3.5 ${i < rows.length - 1 ? "border-b border-border" : ""} ${
                    r.isUser ? "bg-white/[0.05]" : ""
                  }`}
                >
                  <span className="w-7 text-center text-sm">
                    {r.rank! <= 3 ? medals[r.rank! - 1] : <span className="font-mono text-xs text-muted-foreground">#{r.rank}</span>}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                    {r.username.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="flex-1 truncate text-sm font-medium text-foreground">
                    {r.username}
                    {r.isUser && <span className="ml-2 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-black">YOU</span>}
                  </span>
                  <span className={`hidden text-xs tabular-nums sm:block ${up ? "text-success" : "text-danger"}`}>
                    {up ? "+" : ""}
                    {ret.toFixed(1)}%
                  </span>
                  <span className="w-28 text-right text-sm font-semibold tabular-nums text-foreground">{eur(r.value)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
