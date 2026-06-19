import type { Metadata } from "next"
import { getPopular } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { PopularStocks } from "@/components/popular-stocks"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Market — Invest",
  description: "The most popular stocks on Invest, with live prices and charts.",
}

export default async function MarketPage() {
  const stocks = await getPopular()

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      <div className="mx-auto max-w-5xl px-6 py-14">
        <header className="mb-10">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Popular stocks</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            The ten most-watched names on Invest right now — live price, today&apos;s move, and a 40-day trend.
          </p>
        </header>

        <PopularStocks stocks={stocks} />

        {!process.env.POLYGON_API_KEY && (
          <p className="mt-8 text-sm text-muted-foreground">
            Set <code className="font-mono text-foreground">POLYGON_API_KEY</code> to load live prices and charts.
          </p>
        )}
      </div>
    </main>
  )
}
