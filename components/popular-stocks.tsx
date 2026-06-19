import Link from "next/link"
import type { MarketStock } from "@/lib/market"
import { Sparkline } from "@/components/chart/sparkline"
import { CompanyLogo } from "@/components/company-logo"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

/** The most-watched names, as a responsive grid of cards. Shared by /market and home. */
export function PopularStocks({ stocks }: { stocks: MarketStock[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {stocks.map((s, i) => {
        const up = (s.changePercent ?? 0) >= 0
        return (
          <Link key={s.symbol} href={`/stocks/${s.symbol}`} className="block">
            <Card className="flex items-center justify-between gap-4 p-4 transition-colors hover:border-zinc-700">
              <div className="flex items-center gap-3">
                <span className="w-4 text-right font-mono text-sm text-muted-foreground">{i + 1}</span>
                <CompanyLogo symbol={s.symbol} size={38} />
                <div>
                  <div className="font-semibold text-foreground">{s.symbol}</div>
                  <div className="text-sm text-muted-foreground">{s.name}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Sparkline points={s.spark} up={up} className="hidden sm:block" />
                <div className="min-w-[92px] text-right">
                  <div className="font-mono text-sm text-foreground">
                    {s.price != null ? `$${s.price.toFixed(2)}` : "—"}
                  </div>
                  {s.changePercent != null ? (
                    <Badge variant={up ? "success" : "danger"} className="mt-1">
                      {up ? "+" : ""}
                      {s.changePercent.toFixed(2)}%
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              </div>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
