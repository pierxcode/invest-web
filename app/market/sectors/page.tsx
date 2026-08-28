import type { Metadata } from "next"
import { getStocks } from "@/lib/market"
import { INDUSTRIES } from "@/lib/industries"
import { SiteNav } from "@/components/site-nav"
import { IndustryCards } from "@/components/industry-cards"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Industries — Invest",
  description:
    "Every theme on Invest, from AI and semiconductors to clean energy and defence — each with the twelve companies that define it and today's move.",
}

/**
 * The destination behind the home page's "Browse by industry →". The rail there
 * shows the same cards; this shows all eighteen at once.
 */
export default async function SectorsIndexPage() {
  const proxies = await getStocks(INDUSTRIES.map((i) => ({ symbol: i.proxy, name: i.name })))
  const changeBySymbol = Object.fromEntries(proxies.map((s) => [s.symbol, s.changePercent]))
  const changes = Object.fromEntries(INDUSTRIES.map((i) => [i.slug, changeBySymbol[i.proxy] ?? null]))

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">Industries</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Browse the market by theme</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Eighteen themes, each with the twelve companies that define it and how the sector moved today.
          </p>
        </header>

        <div className="flex flex-wrap gap-4">
          <IndustryCards changes={changes} />
        </div>
      </div>
    </main>
  )
}
