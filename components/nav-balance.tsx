"use client"

import Link from "next/link"
import { Wallet } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"

function compact(n: number) {
  if (n >= 1e6) return "€" + (n / 1e6).toFixed(2) + "M"
  if (n >= 1e3) return "€" + Math.round(n / 1e3) + "K"
  return "€" + Math.round(n)
}

/** Shows the user's total portfolio value (their budget) — visible on every page. */
export function NavBalance({ className }: { className?: string }) {
  const { hydrated } = usePortfolio()
  const { totalValue } = usePortfolioValue()
  if (!hydrated) return null

  return (
    <Link
      href="/portfolio"
      title="Your portfolio value — invest it in any stock"
      className={`flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-semibold tabular-nums text-foreground transition-colors hover:border-zinc-700 ${className ?? ""}`}
    >
      <Wallet size={13} className="text-success" />
      {compact(totalValue)}
    </Link>
  )
}
