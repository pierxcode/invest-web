import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { getPopular, getMovers, getWorldMarkets, getTopETFs, getStocks, sentimentFrom, type Region } from "@/lib/market"
import type { Mover } from "@/lib/market"
import { INDUSTRIES } from "@/lib/industries"
import { SiteNav } from "@/components/site-nav"
import { StockSearch } from "@/components/stock-search"
import { MarketStatus } from "@/components/market-status"
import { SentimentGauge } from "@/components/sentiment-gauge"
import { RegionToggle } from "@/components/region-toggle"
import { IndustryTiles } from "@/components/industry-tiles"
import { PopularGrid } from "@/components/popular-grid"
import { StockCard } from "@/components/stock-card"
import { IndexCard } from "@/components/index-card"
import { MarketReport } from "@/components/market-report"
import { WatchlistStrip } from "@/components/watchlist-strip"
import { CompanyLogo } from "@/components/company-logo"
import { COMPANIES } from "@/lib/companies"
import { getLiveCaps } from "@/lib/market-caps"

function fmtCap(b: number) {
  if (b >= 1000) return "$" + (b / 1000).toFixed(2) + "T"
  if (b >= 10) return "$" + Math.round(b) + "B"
  return "$" + b.toFixed(1) + "B"
}

export const revalidate = 120

export const metadata: Metadata = {
  title: "Markets — Invest",
  description: "Search stocks, browse industries, indices, ETFs, today's movers, and market sentiment — US & Europe.",
}

interface Props {
  searchParams: Promise<{ region?: string }>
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

export default async function MarketPage({ searchParams }: Props) {
  const { region: rp } = await searchParams
  const region: Region = rp === "eu" ? "eu" : "us"

  // Only the largest handful can appear in the strip, so resolve live caps for
  // the top seed candidates rather than the whole 500-name universe.
  const capCandidates = [...COMPANIES].sort((a, b) => b.cap - a.cap).slice(0, 14)
  const [stocks, movers, world, etfs, industryStocks, liveCaps] = await Promise.all([
    getPopular(region),
    getMovers(region),
    getWorldMarkets(region),
    getTopETFs(),
    getStocks(INDUSTRIES.map((i) => ({ symbol: i.proxy, name: i.name }))),
    getLiveCaps(capCandidates.map((c) => c.symbol)),
  ])
  const sentiment = sentimentFrom(stocks)
  const topCompanies = capCandidates
    .map((c) => ({ ...c, cap: liveCaps[c.symbol] ?? c.cap }))
    .sort((a, b) => b.cap - a.cap)
    .slice(0, 8)
  const changeBySymbol = Object.fromEntries(industryStocks.map((s) => [s.symbol, s.changePercent]))
  const industryChanges = Object.fromEntries(INDUSTRIES.map((i) => [i.slug, changeBySymbol[i.proxy] ?? null]))

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Header: title + region + compact status/sentiment */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white">Find your next stock</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RegionToggle region={region} />
            <MarketStatus compact />
            <SentimentGauge value={sentiment} compact />
          </div>
        </div>

        {/* Search */}
        <div className="mb-12">
          <StockSearch />
        </div>

        <WatchlistStrip />

        {/* Top industries */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Top industries</h2>
          <p className="mb-4 text-sm text-muted-foreground">Explore the market by theme.</p>
          <IndustryTiles changes={industryChanges} />
        </section>

        {/* Popular */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">
            Popular {region === "eu" ? "in Europe" : "on Invest"}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            {region === "eu" ? "Leading European names (US-listed)." : "The most-watched names right now."}
          </p>
          <PopularGrid stocks={stocks} />
        </section>

        {/* AI market report */}
        <MarketReport region={region} />

        {/* Top ETFs */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Top ETFs</h2>
          <p className="mb-4 text-sm text-muted-foreground">Diversified funds tracking indices &amp; sectors.</p>
          <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {etfs.map((s) => (
              <StockCard key={s.symbol} s={s} />
            ))}
          </div>
        </section>

        {/* Movers */}
        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Today&apos;s movers</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoverList title="Top gainers" movers={movers.gainers} up />
            <MoverList title="Top losers" movers={movers.losers} up={false} />
          </div>
        </section>

        {/* Markets around the world — below movers */}
        <section>
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">
            Markets around {region === "eu" ? "Europe" : "the world"}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">Major indices and commodities.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {world.map((s) => (
              <IndexCard key={s.symbol} s={s} />
            ))}
          </div>
        </section>

        {/* Largest companies by market cap */}
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">Largest companies by market cap</h2>
              <p className="mt-1 text-sm text-muted-foreground">The biggest public companies in the world.</p>
            </div>
            <Link href="/companies" className="shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground">
              View all →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {topCompanies.map((c, i) => (
              <Link key={c.symbol} href={`/stocks/${c.symbol}`} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-zinc-700">
                <span className="w-4 text-right font-mono text-xs text-muted-foreground">{i + 1}</span>
                <CompanyLogo symbol={c.symbol} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{c.symbol}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.name}</p>
                </div>
                <span className="text-sm font-semibold tabular-nums text-foreground">{fmtCap(c.cap)}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
