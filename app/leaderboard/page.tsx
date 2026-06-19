"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePortfolio, holdingsValue, STARTING_BALANCE } from "@/lib/store/portfolio"
import { SiteNav } from "@/components/site-nav"
import { Button } from "@/components/ui/button"
import { IconLeaderboard } from "@/components/nav-icons"

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })

// Sample global field (the iOS app shows a worldwide leaderboard).
const FIELD: { name: string; value: number }[] = [
  { name: "BullishApe123", value: 2_473_000 },
  { name: "DiamondHands_EU", value: 2_348_000 },
  { name: "TeslaOrBust", value: 2_126_000 },
  { name: "MarketWizard99", value: 1_984_000 },
  { name: "StockSavant", value: 1_871_000 },
  { name: "QuantQueen", value: 1_733_000 },
  { name: "AlphaSeeker", value: 1_642_000 },
  { name: "DipBuyer", value: 1_510_000 },
  { name: "LongGameLuca", value: 1_402_000 },
  { name: "SteadyEddie", value: 1_268_000 },
  { name: "PaperHandsPete", value: 1_124_000 },
  { name: "RookieRiya", value: 1_041_000 },
]

export default function LeaderboardPage() {
  const { hydrated, isOnboarded, account, cash, positions } = usePortfolio()
  const [prices, setPrices] = useState<Record<string, number>>({})

  const symbolsKey = positions.map((p) => p.symbol).join(",")
  useEffect(() => {
    if (!symbolsKey) return
    fetch(`/api/quotes?symbols=${symbolsKey}`)
      .then((r) => r.json())
      .then((j) => setPrices(j.prices ?? {}))
      .catch(() => {})
  }, [symbolsKey])

  const userValue = cash + holdingsValue(positions, prices)

  const rows = useMemo(() => {
    const all = FIELD.map((f) => ({ ...f, isUser: false }))
    if (isOnboarded && account) {
      all.push({ name: account.username, value: userValue, isUser: true })
    }
    return all.sort((a, b) => b.value - a.value).map((r, i) => ({ ...r, rank: i + 1 }))
  }, [isOnboarded, account, userValue])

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
            <p className="text-sm text-muted-foreground">Ranked by total portfolio value · €1M start</p>
          </div>
        </div>

        {hydrated && !isOnboarded && (
          <div className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row">
            <p className="text-sm text-muted-foreground">Claim your €1M and get on the board.</p>
            <Link href="/onboarding">
              <Button size="sm">Join the leaderboard</Button>
            </Link>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {rows.map((r, i) => {
            const ret = ((r.value - STARTING_BALANCE) / STARTING_BALANCE) * 100
            const up = ret >= 0
            return (
              <div
                key={`${r.name}-${i}`}
                className={`flex items-center gap-3 px-5 py-3.5 ${i < rows.length - 1 ? "border-b border-border" : ""} ${
                  r.isUser ? "bg-white/[0.05]" : ""
                }`}
              >
                <span className="w-7 text-center text-sm">
                  {r.rank <= 3 ? medals[r.rank - 1] : <span className="font-mono text-xs text-muted-foreground">#{r.rank}</span>}
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                  {r.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="flex-1 truncate text-sm font-medium text-foreground">
                  {r.name}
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

        <p className="mt-4 text-center text-xs text-muted-foreground/60">
          Sample global field · your rank updates live with your portfolio value.
        </p>
      </div>
    </main>
  )
}
