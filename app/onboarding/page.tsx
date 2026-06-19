"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Check, TrendingUp, Trophy, GraduationCap, Sparkles } from "lucide-react"
import { usePortfolio, STARTING_BALANCE } from "@/lib/store/portfolio"
import { InvestLogo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const PERKS = [
  { Icon: TrendingUp, title: "€1,000,000 to invest", desc: "Real prices, zero risk." },
  { Icon: Trophy, title: "Climb the leaderboard", desc: "Compete with traders worldwide." },
  { Icon: GraduationCap, title: "Learn as you go", desc: "Lessons and an AI advisor." },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { signUp, isOnboarded } = usePortfolio()
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")

  function finish() {
    signUp(name)
    setStep(2)
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground antialiased">
      <div className="w-full max-w-md">
        {/* Step 0 — welcome */}
        {step === 0 && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
              <InvestLogo size={32} className="text-foreground" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Welcome to Invest</h1>
            <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
              Practice investing in the real stock market with €1,000,000 in virtual cash. No risk, no real money.
            </p>
            <div className="mt-8 space-y-3 text-left">
              {PERKS.map(({ Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-foreground">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button size="lg" className="mt-8 w-full" onClick={() => setStep(isOnboarded ? 2 : 1)}>
              Get started <ArrowRight size={16} />
            </Button>
            <p className="mt-4 text-xs text-muted-foreground">
              Already exploring?{" "}
              <Link href="/market" className="text-foreground underline-offset-2 hover:underline">
                Browse the market
              </Link>
            </p>
          </div>
        )}

        {/* Step 1 — name */}
        {step === 1 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">Step 1 of 1</p>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Pick a trader name</h1>
            <p className="mt-2 text-muted-foreground">This is how you&apos;ll show up on the leaderboard.</p>
            <form
              className="mt-6"
              onSubmit={(e) => {
                e.preventDefault()
                finish()
              }}
            >
              <Input
                autoFocus
                placeholder="e.g. BullishApe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
              />
              <Button size="lg" type="submit" className="mt-4 w-full" disabled={name.trim().length < 2}>
                Claim my €1,000,000 <ArrowRight size={16} />
              </Button>
            </form>
            <button onClick={() => setStep(0)} className="mt-4 text-xs text-muted-foreground hover:text-foreground">
              ← Back
            </button>
          </div>
        )}

        {/* Step 2 — celebration */}
        {step === 2 && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
              <Sparkles size={30} />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">You&apos;re all set</h1>
            <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
              €{STARTING_BALANCE.toLocaleString()} just landed in your account. Time to build your portfolio.
            </p>
            <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-2 rounded-xl border border-success/20 bg-success/[0.04] px-4 py-3">
              <Check size={16} className="text-success" />
              <span className="text-sm font-semibold text-foreground">€{STARTING_BALANCE.toLocaleString()} virtual cash</span>
            </div>
            <Button size="lg" className="mt-8 w-full" onClick={() => router.push("/portfolio")}>
              Go to my portfolio <ArrowRight size={16} />
            </Button>
            <Link href="/market" className="mt-4 block text-xs text-muted-foreground hover:text-foreground">
              or browse the market first
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
