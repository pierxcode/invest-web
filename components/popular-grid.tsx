"use client"

import { useState } from "react"
import type { MarketStock } from "@/lib/market"
import { StockCard } from "@/components/stock-card"
import { Button } from "@/components/ui/button"

/** Popular stocks as uniform cards, revealing 10 more at a time. */
export function PopularGrid({ stocks }: { stocks: MarketStock[] }) {
  const [count, setCount] = useState(10)
  const shown = stocks.slice(0, count)
  const remaining = stocks.length - count

  return (
    <>
      <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <StockCard key={s.symbol} s={s} />
        ))}
      </div>
      {remaining > 0 && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setCount((c) => Math.min(c + 10, stocks.length))}>
            Show {Math.min(10, remaining)} more
          </Button>
        </div>
      )}
    </>
  )
}
