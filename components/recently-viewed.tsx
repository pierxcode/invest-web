"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CompanyLogo } from "@/components/company-logo"

const KEY = "invest.recent"

interface Recent {
  symbol: string
  name: string
}

/** Records a viewed stock to localStorage. Render (invisible) on stock pages. */
export function RecentlyViewedRecorder({ symbol, name }: Recent) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      const list: Recent[] = raw ? JSON.parse(raw) : []
      const next = [{ symbol, name }, ...list.filter((x) => x.symbol !== symbol)].slice(0, 12)
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }, [symbol, name])
  return null
}

/** Shows the user's recently-viewed stocks (horizontal scroller). */
export function RecentlyViewed() {
  const [items, setItems] = useState<Recent[]>([])
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {
      /* ignore */
    }
  }, [])

  if (items.length === 0) return null

  return (
    <section className="mb-12">
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Recently viewed</h2>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {items.map((s) => (
          <Link
            key={s.symbol}
            href={`/stocks/${s.symbol}`}
            className="flex shrink-0 items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:border-zinc-700"
          >
            <CompanyLogo symbol={s.symbol} size={30} />
            <div>
              <p className="text-sm font-semibold text-foreground">{s.symbol}</p>
              <p className="max-w-[120px] truncate text-xs text-muted-foreground">{s.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
