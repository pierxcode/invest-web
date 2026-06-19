import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { Rating } from "@/lib/rating"

const VERDICT = {
  Buy: { cls: "bg-success/15 text-success border-success/30", bar: "bg-success" },
  Hold: { cls: "bg-warning/15 text-warning border-warning/30", bar: "bg-warning" },
  Sell: { cls: "bg-danger/15 text-danger border-danger/30", bar: "bg-danger" },
} as const

export function RatingCard({ rating, symbol }: { rating: Rating; symbol: string }) {
  if (rating.factors.length === 0) return null
  const v = VERDICT[rating.verdict]
  // Map score (-100..100) → 0..100 position
  const pos = Math.max(4, Math.min(96, 50 + rating.score / 2))

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Invest signal · {symbol}</p>
        <span className={`rounded-full border px-3 py-1 text-sm font-bold ${v.cls}`}>{rating.verdict}</span>
      </div>

      {/* Sell — Hold — Buy meter */}
      <div className="relative mb-1 h-2 w-full overflow-hidden rounded-full bg-gradient-to-r from-danger/40 via-warning/40 to-success/40">
        <div className="absolute top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-white shadow" style={{ left: `${pos}%` }} />
      </div>
      <div className="mb-5 flex justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
        <span>Sell</span>
        <span>Hold</span>
        <span>Buy</span>
      </div>

      <div className="space-y-2">
        {rating.factors.map((f) => {
          const Icon = f.signal === "bull" ? TrendingUp : f.signal === "bear" ? TrendingDown : Minus
          const tint = f.signal === "bull" ? "text-success" : f.signal === "bear" ? "text-danger" : "text-muted-foreground"
          return (
            <div key={f.label} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Icon size={14} className={tint} /> {f.label}
              </span>
              <span className={`font-semibold tabular-nums ${tint}`}>{f.detail}</span>
            </div>
          )
        })}
      </div>

      <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground/60">
        Algorithmic signal from price trend, valuation, and fundamentals — educational only, not financial advice.
      </p>
    </div>
  )
}
