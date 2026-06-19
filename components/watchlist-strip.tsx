"use client"

import Link from "next/link"
import { Star } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { CompanyLogo } from "@/components/company-logo"

export function WatchlistStrip() {
  const { hydrated, watchlist } = usePortfolio()
  if (!hydrated || watchlist.length === 0) return null

  return (
    <section className="mb-12">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-white">
        <Star size={16} className="text-warning" /> Your watchlist
      </h2>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {watchlist.map((s) => (
          <Link
            key={s}
            href={`/stocks/${s}`}
            className="flex shrink-0 items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:border-zinc-700"
          >
            <CompanyLogo symbol={s} size={28} />
            <span className="text-sm font-semibold text-foreground">{s}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
