import type { Metadata } from "next"
import Link from "next/link"
import { SiteNav } from "@/components/site-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconLearn } from "@/components/nav-icons"

export const metadata: Metadata = {
  title: "Learn — Invest",
  description: "Learn to invest with plain-English lessons, an AI advisor, and zero risk.",
}

const APP_STORE = "https://apps.apple.com/us/app/invest-stock-simulator/id6761500263"

const LESSONS = [
  { title: "What is a stock?", desc: "Ownership, shares, and why prices move — in plain English." },
  { title: "Reading a chart", desc: "Candles, trends, and timeframes without the jargon." },
  { title: "Building a portfolio", desc: "Diversification, position sizing, and managing risk." },
  { title: "Earnings & financials", desc: "Revenue, EPS, and what the numbers actually mean." },
]

export default function LearnPage() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 py-20">
        <div className="text-center">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-foreground">
            <IconLearn size={26} />
          </span>
          <Badge variant="outline" className="mb-5">Education hub</Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Learn to invest</h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Bite-sized lessons and an AI advisor that explains the market in plain language — practice everything
            risk-free with €1,000,000 in virtual cash. The full hub lives in the iOS app.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {LESSONS.map((l) => (
            <div key={l.title} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="mb-2 text-base font-semibold text-white">{l.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{l.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href={APP_STORE} target="_blank" rel="noreferrer">
            <Button size="lg">Start learning on the app</Button>
          </a>
          <Link href="/market">
            <Button variant="outline" size="lg">Browse the market</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
