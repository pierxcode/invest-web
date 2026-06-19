"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Lock } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"
import { computeAchievements } from "@/lib/achievements"
import { SiteNav } from "@/components/site-nav"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export default function AchievementsPage() {
  const { hydrated, isOnboarded, transactions, positions } = usePortfolio()
  const { totalValue } = usePortfolioValue()

  const a = useMemo(
    () => computeAchievements({ transactions, positions, totalValue }),
    [transactions, positions, totalValue]
  )

  if (hydrated && !isOnboarded) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">
        <SiteNav />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Achievements</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
            Start trading with €1,000,000 to earn badges and level up.
          </p>
          <Link href="/onboarding" className="mt-8 inline-block">
            <Button size="lg">Get started</Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-12">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Achievements</h1>
        <p className="mt-1 text-sm text-muted-foreground">Earn badges and points as you trade.</p>

        {/* Level card */}
        <div className="mt-6 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Level {a.level}
              </p>
              <p className="text-2xl font-bold text-white">{a.levelTitle}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums text-white">{a.points.toLocaleString()}</p>
              <p className="text-[11px] text-muted-foreground">points · {a.earnedCount}/{a.badges.length} badges</p>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={a.progress} indicatorClassName="bg-success" />
            <p className="mt-1.5 text-right text-[11px] text-muted-foreground">
              {a.pointsIntoLevel}/{a.pointsForLevel} to level {a.level + 1}
            </p>
          </div>
        </div>

        {/* Badge grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {a.badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-5 ${
                b.earned ? "border-border bg-card" : "border-border/50 bg-card/40"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className={`text-3xl ${b.earned ? "" : "opacity-30 grayscale"}`}>{b.icon}</span>
                {b.earned ? (
                  <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                    +{b.points}
                  </span>
                ) : (
                  <Lock size={14} className="text-muted-foreground/40" />
                )}
              </div>
              <p className={`text-sm font-semibold ${b.earned ? "text-white" : "text-muted-foreground"}`}>{b.name}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
