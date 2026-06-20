import type { Metadata } from "next"
import Link from "next/link"
import { COMPANIES } from "@/lib/companies"
import { getLiveCaps } from "@/lib/market-caps"
import { getCompanyStats } from "@/lib/company-stats"
import { SiteNav } from "@/components/site-nav"
import { CompanyLogo } from "@/components/company-logo"
import { Sparkline } from "@/components/chart/sparkline"

export const revalidate = 86400

const URL = "https://stocksimulator.io/companies"

export const metadata: Metadata = {
  title: "Largest Companies by Market Cap (2026) — Invest",
  description:
    "The world's biggest public companies ranked by market capitalization. Browse the top companies by market cap, see each one's sector, and practice trading them risk-free.",
  alternates: { canonical: URL },
  openGraph: { title: "Top Companies by Market Cap — Invest", description: "The largest public companies in the world, ranked by market capitalization.", url: URL, type: "website" },
}

function fmtCap(b: number) {
  if (b >= 1000) return "$" + (b / 1000).toFixed(2) + "T"
  if (b >= 10) return "$" + Math.round(b) + "B"
  return "$" + b.toFixed(1) + "B"
}
function fmtPrice(n: number | null) {
  return n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function pctClass(n: number | null) {
  return n == null ? "text-muted-foreground" : n >= 0 ? "text-success" : "text-danger"
}
function fmtPct(n: number | null) {
  return n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`
}

export default async function CompaniesPage() {
  // Live caps + per-symbol stats (both cached daily; resilient to misses).
  const symbols = COMPANIES.map((c) => c.symbol)
  const [liveCaps, stats] = await Promise.all([getLiveCaps(symbols), getCompanyStats(symbols)])
  const ranked = COMPANIES.map((c) => ({ ...c, cap: liveCaps[c.symbol] ?? c.cap })).sort((a, b) => b.cap - a.cap)
  const total = ranked.reduce((s, c) => s + c.cap, 0)
  const asOf = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Largest companies by market capitalization",
    itemListElement: ranked.slice(0, 100).map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `https://stocksimulator.io/stocks/${c.symbol}`,
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteNav />
      <main className="min-h-screen bg-background text-foreground antialiased">
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-12">
          <header className="mb-8">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white">Largest companies by market cap</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              The world&apos;s biggest public companies, ranked by market capitalization. Tap any company to see its live
              chart and practice trading it with €1,000,000 in virtual cash.
            </p>
            <p className="mt-3 text-xs text-muted-foreground/70">Updated daily · as of {asOf}</p>
          </header>

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="hidden grid-cols-[32px_1.2fr_88px_60px_60px_100px_80px_80px_60px] items-center gap-3 border-b border-border px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
              <span>#</span>
              <span>Company</span>
              <span className="text-right">Price</span>
              <span className="text-right">24h</span>
              <span className="text-right">7d</span>
              <span className="text-right">Market cap</span>
              <span className="text-right">Last 7d</span>
              <span className="text-right">Last 1y</span>
              <span className="text-right">1y</span>
            </div>
            {ranked.map((c, i) => {
              const st = stats[c.symbol]
              return (
                <Link
                  key={c.symbol}
                  href={`/stocks/${c.symbol}`}
                  className={`grid grid-cols-[24px_1fr_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.03] lg:grid-cols-[32px_1.2fr_88px_60px_60px_100px_80px_80px_60px] ${i < ranked.length - 1 ? "border-b border-border" : ""}`}
                >
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo symbol={c.symbol} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                      <p className="font-mono text-xs text-muted-foreground">{c.symbol}</p>
                    </div>
                  </div>
                  <span className="hidden text-right text-sm tabular-nums text-foreground lg:block">{fmtPrice(st?.price ?? null)}</span>
                  <span className={`hidden text-right text-sm font-semibold tabular-nums lg:block ${pctClass(st?.ch24 ?? null)}`}>{fmtPct(st?.ch24 ?? null)}</span>
                  <span className={`hidden text-right text-sm font-semibold tabular-nums lg:block ${pctClass(st?.ch7d ?? null)}`}>{fmtPct(st?.ch7d ?? null)}</span>
                  <span className="text-right text-sm font-semibold tabular-nums text-foreground">{fmtCap(c.cap)}</span>
                  <span className="ml-auto hidden lg:block">
                    {st && st.spark.length > 1 ? (
                      <Sparkline points={st.spark} up={(st.ch7d ?? 0) >= 0} width={84} height={32} />
                    ) : null}
                  </span>
                  <span className="ml-auto hidden lg:block">
                    {st && st.spark1y.length > 1 ? (
                      <Sparkline points={st.spark1y} up={(st.ch1y ?? 0) >= 0} width={80} height={32} />
                    ) : null}
                  </span>
                  <span className={`hidden text-right text-sm font-semibold tabular-nums lg:block ${pctClass(st?.ch1y ?? null)}`}>{fmtPct(st?.ch1y ?? null)}</span>
                </Link>
              )
            })}
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground/60">
            Combined value of the top {ranked.length}: ~{fmtCap(total)}. Market caps are sourced live and refreshed
            daily; live prices are on each stock page.
          </p>
        </div>
      </main>
    </>
  )
}
