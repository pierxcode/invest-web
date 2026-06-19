import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { getPopular, getMovers } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { PopularStocks } from "@/components/popular-stocks"
import { StockSearch } from "@/components/stock-search"
import { CompanyLogo } from "@/components/company-logo"
import type { Mover } from "@/lib/market"

export const revalidate = 120

export const metadata: Metadata = {
  title: "Markets — Invest",
  description: "Search any stock, see today's biggest movers, and browse by sector.",
}

const SECTORS: { name: string; emoji: string; tickers: string[] }[] = [
  { name: "Technology", emoji: "💻", tickers: ["AAPL", "MSFT", "NVDA", "AVGO", "ORCL", "AMD"] },
  { name: "Consumer", emoji: "🛒", tickers: ["AMZN", "TSLA", "HD", "NKE", "MCD", "SBUX"] },
  { name: "Financials", emoji: "🏦", tickers: ["JPM", "V", "MA", "BAC", "GS", "BRK.B"] },
  { name: "Healthcare", emoji: "🧬", tickers: ["LLY", "UNH", "JNJ", "ABBV", "MRK", "PFE"] },
  { name: "Communication", emoji: "📡", tickers: ["GOOGL", "META", "NFLX", "DIS", "T", "VZ"] },
  { name: "Energy", emoji: "⚡", tickers: ["XOM", "CVX", "COP", "SLB", "EOG", "MPC"] },
  { name: "Industrials", emoji: "🏗️", tickers: ["CAT", "BA", "GE", "UPS", "HON", "RTX"] },
  { name: "Crypto & fintech", emoji: "🪙", tickers: ["COIN", "PYPL", "SQ", "HOOD", "MSTR", "SOFI"] },
]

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

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-6">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Find your next stock</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">Search thousands of stocks, track today&apos;s movers, and browse by sector.</p>
        </header>

        {/* Search */}
        <div className="mb-12">
          <StockSearch />
        </div>

        {/* Movers */}
        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Today&apos;s movers</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <MoverList title="Top gainers" movers={movers.gainers} up />
            <MoverList title="Top losers" movers={movers.losers} up={false} />
          </div>
        </section>

        {/* Popular */}
        <section className="mb-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Popular on Invest</h2>
          <p className="mb-4 text-sm text-muted-foreground">The ten most-watched names right now.</p>
          <PopularStocks stocks={stocks} />
        </section>

        {/* Sectors */}
        <section>
          <h2 className="mb-1 text-xl font-semibold tracking-tight text-white">Browse by sector</h2>
          <p className="mb-4 text-sm text-muted-foreground">Explore leaders across the market.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {SECTORS.map((sec) => (
              <div key={sec.name} className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-lg">{sec.emoji}</span>
                  <p className="text-sm font-semibold text-foreground">{sec.name}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sec.tickers.map((t) => (
                    <Link
                      key={t}
                      href={`/stocks/${t}`}
                      className="flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.02] py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-white/[0.05]"
                    >
                      <CompanyLogo symbol={t} size={22} />
                      <span className="font-mono text-xs font-semibold text-foreground/90">{t}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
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
