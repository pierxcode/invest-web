"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react"

interface Card {
  title: string
  body: string
  tone: "up" | "down" | "neutral"
  ticker?: string
}

export function MarketReport({ region = "us" }: { region?: string }) {
  const [cards, setCards] = useState<Card[] | null>(null)

  useEffect(() => {
    fetch(`/api/market-report?region=${region}`)
      .then((r) => r.json())
      .then((j) => setCards(j.cards ?? []))
      .catch(() => setCards([]))
  }, [region])

  return (
    <section className="mb-12">
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Today&apos;s market report</h2>
      {cards == null ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <p className="text-sm text-muted-foreground">Report unavailable right now.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((c, i) => {
            const Icon = c.tone === "up" ? TrendingUp : c.tone === "down" ? TrendingDown : BarChart3
            const tint = c.tone === "up" ? "text-success" : c.tone === "down" ? "text-danger" : "text-muted-foreground"
            return (
              <div key={i} className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-2 flex items-start gap-2">
                  <Icon size={18} className={`mt-0.5 shrink-0 ${tint}`} />
                  <p className="text-sm font-semibold text-foreground">{c.title}</p>
                  {c.ticker && (
                    <Link
                      href={`/stocks/${c.ticker}`}
                      className={`ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        c.tone === "down" ? "bg-danger/15 text-danger" : "bg-success/15 text-success"
                      }`}
                    >
                      {c.ticker}
                    </Link>
                  )}
                </div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
