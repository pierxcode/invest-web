import type { MarketStock } from "@/lib/market"
import { StockCard } from "@/components/stock-card"

/**
 * Popular stocks as uniform cards. Everything is shown at once — the world
 * markets grid doesn't hide half its tiles behind a button, and neither
 * should this.
 */
export function PopularGrid({ stocks }: { stocks: MarketStock[] }) {
  return (
    <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stocks.map((s) => (
        <StockCard key={s.symbol} s={s} />
      ))}
    </div>
  )
}
