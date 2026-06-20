import type { Metadata } from "next"
import { getPopular, getMovers, getWorldMarkets, sentimentFrom } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { HomeDashboard } from "@/components/home-dashboard"

export const revalidate = 120

// Authenticated landing surface — kept out of the index (the marketing "/" is
// the public, indexable home).
export const metadata: Metadata = {
  title: "Home — Invest",
  robots: { index: false, follow: false },
}

export default async function HomePage() {
  const [popular, movers, world] = await Promise.all([getPopular(), getMovers(), getWorldMarkets()])
  const sentiment = sentimentFrom(popular)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <HomeDashboard
        popular={popular}
        gainers={movers.gainers}
        losers={movers.losers}
        world={world}
        sentiment={sentiment}
      />
    </main>
  )
}
