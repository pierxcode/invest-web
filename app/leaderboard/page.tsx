import type { Metadata } from "next"
import Link from "next/link"
import { SiteNav } from "@/components/site-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconLeaderboard } from "@/components/nav-icons"

export const metadata: Metadata = {
  title: "Leaderboard — Invest",
  description: "Compete globally and climb the Invest ranking with €1M virtual cash.",
}

const APP_STORE = "https://apps.apple.com/us/app/invest-stock-simulator/id6761500263"

export default function LeaderboardPage() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-foreground">
          <IconLeaderboard size={26} />
        </span>
        <Badge variant="outline" className="mb-5">On the app</Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-white">The global leaderboard</h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          Every trade counts. Climb the worldwide ranking, top the weekly movers, and earn badges as your
          €1,000,000 portfolio grows. The full leaderboard lives in the iOS app — the web view is coming soon.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={APP_STORE} target="_blank" rel="noreferrer">
            <Button size="lg">Compete on the app</Button>
          </a>
          <Link href="/market">
            <Button variant="outline" size="lg">Browse the market</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
