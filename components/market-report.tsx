"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react"

interface Card {
  title: string
  body: string
  tone: "up" | "down" | "neutral"
  ticker?: string
}

const SPEED = 30 // ms per word
const GAP = 320 // ms between cards

function Typewriter({ text, startDelay }: { text: string; startDelay: number }) {
  const words = useMemo(() => text.split(" "), [text])
  const [shown, setShown] = useState(0)
  useEffect(() => {
    setShown(0)
    let raf = 0
    const t0 = performance.now() + startDelay
    const tick = (now: number) => {
      if (now < t0) {
        raf = requestAnimationFrame(tick)
        return
      }
      const n = Math.min(words.length, Math.floor((now - t0) / SPEED))
      setShown(n)
      if (n < words.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [words, startDelay])
  return (
    <span>
      {words.slice(0, shown).join(" ")}
      {shown < words.length && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-foreground/70" />}
    </span>
  )
}

function ReportCard({ card, startDelay }: { card: Card; startDelay: number }) {
  const [visible, setVisible] = useState(startDelay === 0)
  useEffect(() => {
    if (startDelay === 0) return
    const id = setTimeout(() => setVisible(true), startDelay)
    return () => clearTimeout(id)
  }, [startDelay])

  if (!visible) return <div className="h-28 rounded-2xl border border-border bg-card/40" />

  const Icon = card.tone === "up" ? TrendingUp : card.tone === "down" ? TrendingDown : BarChart3
  const tint = card.tone === "up" ? "text-success" : card.tone === "down" ? "text-danger" : "text-muted-foreground"
  return (
    <div className="rounded-2xl border border-border bg-card p-5" style={{ animation: "fadeup 0.3s ease-out both" }}>
      <div className="mb-2 flex items-start gap-2">
        <Icon size={18} className={`mt-0.5 shrink-0 ${tint}`} />
        <p className="text-sm font-semibold text-foreground">{card.title}</p>
        {card.ticker && (
          <Link href={`/stocks/${card.ticker}`} className={`ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${card.tone === "down" ? "bg-danger/15 text-danger" : "bg-success/15 text-success"}`}>
            {card.ticker}
          </Link>
        )}
      </div>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        <Typewriter text={card.body} startDelay={0} />
      </p>
    </div>
  )
}

export function MarketReport({ region = "us" }: { region?: string }) {
  const [cards, setCards] = useState<Card[] | null>(null)

  useEffect(() => {
    fetch(`/api/market-report?region=${region}`)
      .then((r) => r.json())
      .then((j) => setCards(j.cards ?? []))
      .catch(() => setCards([]))
  }, [region])

  // Each card appears once the previous has finished "typing".
  const delays = useMemo(() => {
    if (!cards) return []
    let acc = 0
    return cards.map((c) => {
      const d = acc
      acc += c.body.split(" ").length * SPEED + GAP
      return d
    })
  }, [cards])

  return (
    <section className="mb-12">
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Today&apos;s market report</h2>
      {cards == null ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-[18px] w-[18px] shrink-0 rounded-full bg-white/[0.06] shimmer" />
                <div className="h-3.5 w-1/2 rounded bg-white/[0.06] shimmer" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-white/[0.05] shimmer" />
                <div className="h-3 w-11/12 rounded bg-white/[0.05] shimmer" />
                <div className="h-3 w-2/3 rounded bg-white/[0.05] shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : cards.length === 0 ? (
        <p className="text-sm text-muted-foreground">Report unavailable right now.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((c, i) => (
            <ReportCard key={i} card={c} startDelay={delays[i]} />
          ))}
        </div>
      )}
    </section>
  )
}
