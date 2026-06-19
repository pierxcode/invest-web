import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { getPopular, getMovers, sentimentFrom } from "@/lib/market"
import type { Mover } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { StockSearch } from "@/components/stock-search"
import { MarketStatus } from "@/components/market-status"
import { SentimentGauge } from "@/components/sentiment-gauge"
import { SectorTiles } from "@/components/sector-tiles"
import { PopularGrid } from "@/components/popular-grid"
import { CompanyLogo } from "@/components/company-logo"

export const revalidate = 120

export const metadata: Metadata = {
  title: "Markets — Invest",
  description: "Search any stock, browse by industry, track today's movers, and gauge market sentiment.",
}

function MoverList({ title, movers, up }: { title: string; movers: Mover[]; up: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-1.5">
        {up ? <ArrowUpRight size={15} className="text-success" /> : <ArrowDownRight size={15} className="text-danger" />}
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{title}</p>
      </div>
      <div className="space-y-0.5">
        {movers.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">Unavailable right now.</p>}
        {movers.map((m) => (
          <Link key={m.symbol} href={`/stocks/${m.symbol}`} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]">
            <CompanyLogo symbol={m.symbol} size={30} />
            <span className="flex-1 text-sm font-semibold text-foreground">{m.symbol}</span>
            <span className="text-xs tabular-nums text-muted-foreground">{m.price != null ? `$${m.price.toFixed(2)}` : "—"}</span>
            <span className={`w-16 text-right text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
              {m.changePercent != null ? `${m.changePercent >= 0 ? "+" : ""}${m.changePercent.toFixed(1)}%` : "—"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default async function MarketPage() {
  const [stocks, movers] = await Promise.all([getPopular(), getMovers()])
  const sentiment = sentimentFrom(stocks)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-6">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Find your next stock</h1>
        </header>

        {/* Search */}
        <div className="mb-6">
          <StockSearch />
        </div>

        {/* Market status + sentiment */}
        <div className="mb-12 grid items-start gap-4 sm:grid-cols-[1fr_240px]">
          <MarketStatus />
          <SentimentGauge value={sentiment} />
        </div>

        {/* Top industries */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Browse by industry</h2>
          <p className="mb-4 text-sm text-muted-foreground">Explore leaders across the market.</p>
          <SectorTiles />
        </section>

        {/* Popular */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Popular on Invest</h2>
          <p className="mb-4 text-sm text-muted-foreground">The most-watched names right now.</p>
          <PopularGrid stocks={stocks} />
        </section>

        {/* Movers */}
        <section>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Today&apos;s movers</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoverList title="Top gainers" movers={movers.gainers} up />
            <MoverList title="Top losers" movers={movers.losers} up={false} />
          </div>
        </section>

        {!process.env.POLYGON_API_KEY && (
          <p className="mt-8 text-sm text-muted-foreground">
            Set <code className="font-mono text-foreground">POLYGON_API_KEY</code> to load live prices and charts.
          </p>
        )}
      </div>
    </main>
  )
}
