import type { Metadata } from "next"
import Link from "next/link"
import { Sparkles, Lock, Check } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "AI Advisor (Pro) — Invest",
  description: "Chat with an AI analyst that knows your portfolio. A Pro feature on Invest.",
}

const PERKS = [
  "Portfolio-aware analysis — it knows what you hold",
  "Plain-English answers about any stock or strategy",
  "Diversification, risk, and what to research next",
  "Educational guidance, available any time",
]

export default function AdvisorPage() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-vercel-purple/30 bg-vercel-purple/10 text-vercel-purple">
          <Sparkles size={30} />
          <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
            <Lock size={12} />
          </span>
        </div>

        <span className="rounded-full border border-vercel-purple/30 bg-vercel-purple/10 px-3 py-1 text-xs font-semibold text-vercel-purple">
          Pro feature
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Your AI investing advisor</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Chat with an AI analyst that knows your portfolio and explains the market in plain English. Unlock it with
          Invest Pro.
        </p>

        <ul className="mx-auto mt-8 max-w-sm space-y-2.5 text-left">
          {PERKS.map((p) => (
            <li key={p} className="flex items-start gap-2.5">
              <Check size={16} className="mt-0.5 shrink-0 text-vercel-purple" />
              <span className="text-sm text-foreground/85">{p}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/#pricing">
            <Button size="lg">Upgrade to Pro</Button>
          </Link>
          <Link href="/learn">
            <Button variant="outline" size="lg">Explore free lessons</Button>
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground/60">Pro is coming soon — free lessons and trading are available now.</p>
      </div>
    </main>
  )
}
