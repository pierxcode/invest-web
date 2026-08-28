import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import {
  getPopular,
  getMovers,
  getWorldMarkets,
  getTopETFs,
  getStocks,
  getQuotes,
  sentimentFrom,
  type Region,
  type Mover,
} from "@/lib/market"
import { INDUSTRIES } from "@/lib/industries"
import { COMPANIES } from "@/lib/companies"
import { getLiveCaps } from "@/lib/market-caps"
import { getGeoNews } from "@/lib/geonews"
import { SiteNav } from "@/components/site-nav"
import { StockSearch } from "@/components/stock-search"
import { MarketStatus } from "@/components/market-status"
import { SentimentGauge } from "@/components/sentiment-gauge"
import { RegionToggle } from "@/components/region-toggle"
import { IndustryCards } from "@/components/industry-cards"
import { Rail } from "@/components/rail"
import { PopularGrid } from "@/components/popular-grid"
import { StockCard } from "@/components/stock-card"
import { IndexCard } from "@/components/index-card"
import { MarketReport } from "@/components/market-report"
import { WatchlistStrip } from "@/components/watchlist-strip"
import { CompanyLogo } from "@/components/company-logo"
import { CapTiles } from "@/components/cap-tiles"
import { SectorShortlists } from "@/components/sector-shortlists"
import { NewsStrip } from "@/components/news-strip"
import { CompareStrip } from "@/components/compare-strip"
import { COMPARISONS } from "@/lib/comparisons"

export const revalidate = 120

export const metadata: Metadata = {
  title: "Invest — Stock Market Simulator",
  description:
    "Practise investing with €1,000,000 of virtual cash and real-time prices. Browse industries, movers, world indices and the largest companies — free, and nothing to install to look around.",
  openGraph: {
    title: "Invest — Stock Market Simulator",
    description: "Get €1M to invest in the real stock market. Risk-free.",
    type: "website",
  },
}

interface Props {
  searchParams: Promise<{ region?: string }>
}

/** Themes surfaced as shortlists on the home page. */
const FEATURED_SECTORS = ["ai", "biotech", "clean-energy"]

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
          <Link
            key={m.symbol}
            href={`/stocks/${m.symbol}`}
            className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]"
          >
            <CompanyLogo symbol={m.symbol} size={30} />
            <span className="flex-1 text-sm font-semibold text-foreground">{m.symbol}</span>
            <span className="text-xs tabular-nums text-muted-foreground">
              {m.price != null ? `$${m.price.toFixed(2)}` : "—"}
            </span>
            <span className={`w-16 text-right text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
              {m.changePercent != null ? `${m.changePercent >= 0 ? "+" : ""}${m.changePercent.toFixed(1)}%` : "—"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Section({
  title,
  sub,
  more,
  moreHref,
  children,
}: {
  title: string
  sub?: string
  more?: string
  moreHref?: string
  children: React.ReactNode
}) {
  return (
    <section className="mb-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">{title}</h2>
          {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
        </div>
        {more && moreHref && (
          <Link href={moreHref} className="shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground">
            {more} →
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export default async function HomePage({ searchParams }: Props) {
  const { region: rp } = await searchParams
  const region: Region = rp === "eu" ? "eu" : "us"

  const capCandidates = [...COMPANIES].sort((a, b) => b.cap - a.cap).slice(0, 14)
  const featured = FEATURED_SECTORS.map((slug) => INDUSTRIES.find((i) => i.slug === slug)).filter(
    (i): i is (typeof INDUSTRIES)[number] => Boolean(i)
  )
  const shortlistDefs = featured.flatMap((i) => i.stocks.slice(0, 5))

  const [stocks, movers, world, etfs, industryStocks, liveCaps, capQuotes, shortlistQuotes, news] = await Promise.all([
    getPopular(region),
    getMovers(region),
    getWorldMarkets(region),
    getTopETFs(),
    getStocks(INDUSTRIES.map((i) => ({ symbol: i.proxy, name: i.name }))),
    getLiveCaps(capCandidates.map((c) => c.symbol)),
    getStocks(capCandidates.slice(0, 8).map((c) => ({ symbol: c.symbol, name: c.name }))),
    getQuotes(shortlistDefs),
    getGeoNews(6),
  ])

  const sentiment = sentimentFrom(stocks)

  const capQuoteBySymbol = Object.fromEntries(capQuotes.map((q) => [q.symbol, q]))
  const topCompanies = capCandidates
    .map((c) => ({ ...c, cap: liveCaps[c.symbol] ?? c.cap }))
    .sort((a, b) => b.cap - a.cap)
    .slice(0, 8)
    .map((c) => ({ symbol: c.symbol, name: c.name, cap: c.cap, quote: capQuoteBySymbol[c.symbol] }))

  const shortlistBySymbol = Object.fromEntries(shortlistQuotes.map((q) => [q.symbol, q]))
  const lists = featured.map((i) => ({
    slug: i.slug,
    name: i.name,
    blurb: i.blurb,
    stocks: i.stocks
      .slice(0, 5)
      .map(
        (s) =>
          shortlistBySymbol[s.symbol] ?? {
            symbol: s.symbol,
            name: s.name,
            price: null,
            changePercent: null,
            spark: [],
          }
      ),
  }))

  const changeBySymbol = Object.fromEntries(industryStocks.map((s) => [s.symbol, s.changePercent]))
  const industryChanges = Object.fromEntries(INDUSTRIES.map((i) => [i.slug, changeBySymbol[i.proxy] ?? null]))

  return (
    <main className="relative min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      {/* Ambient wash behind the fold — depth without a hero image. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-48 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(124,77,255,0.16),transparent_70%)] blur-3xl" />
        <div className="absolute -right-40 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,112,243,0.16),transparent_70%)] blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-6 py-12">
        {/* Header → subheader → search. The market is the product; lead with it. */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white">The market, right now.</h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Search thousands of stocks, browse by industry, and practise with €1,000,000 of virtual cash. Nothing to
              install to look around.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RegionToggle region={region} />
            <MarketStatus compact />
            <SentimentGauge value={sentiment} compact />
          </div>
        </div>

        <div className="mb-12">
          <StockSearch />
        </div>

        <WatchlistStrip />

        <Rail
          title="Browse by industry"
          sub="Eighteen themes, each with the twelve companies that define it."
          href="/market/sectors"
        >
          <IndustryCards changes={industryChanges} />
        </Rail>

        <Section title="Today's movers" sub="Biggest gains and losses in the session.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MoverList title="Top gainers" movers={movers.gainers.slice(0, 5)} up />
            <MoverList title="Top losers" movers={movers.losers.slice(0, 5)} up={false} />
          </div>
        </Section>

        {/* The intelligence engine — what actually happened, in plain language. */}
        <MarketReport region={region} />

        <Section title={`Markets around ${region === "eu" ? "Europe" : "the world"}`} sub="Major indices and commodities.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {world.map((s) => (
              <IndexCard key={s.symbol} s={s} />
            ))}
          </div>
        </Section>

        <Section title="Where people are looking" sub="The names leading each theme right now.">
          <SectorShortlists lists={lists} />
        </Section>

        <Section
          title="Largest companies by market cap"
          sub="The biggest public companies on earth, and how they've moved."
          more="View all"
          moreHref="/companies"
        >
          <CapTiles tiles={topCompanies} />
        </Section>

        <Section title="Top ETFs" sub="Diversified funds tracking indices and sectors.">
          <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {etfs.map((s) => (
              <StockCard key={s.symbol} s={s} />
            ))}
          </div>
        </Section>

        <Section
          title={`Popular ${region === "eu" ? "in Europe" : "on Invest"}`}
          sub={region === "eu" ? "Leading European names (US-listed)." : "The most-watched names right now."}
        >
          <PopularGrid stocks={stocks} />
        </Section>

        {/* No /compare index page exists, so this section links straight to the
            pairs rather than to a hub that would 404. */}
        <Section title="Head to head" sub="Two companies, side by side — the way most people actually choose.">
          <CompareStrip pairs={COMPARISONS.slice(0, 6)} />
        </Section>

        {news.length > 0 && (
          <Section title="Headlines" sub="What's moving markets today.">
            <NewsStrip items={news} />
          </Section>
        )}
      </div>
    </main>
  )
}
