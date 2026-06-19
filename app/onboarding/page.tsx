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
  { Icon: GraduationCap, title: "Syncs with the app", desc: "Same account on web and iOS." },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { signUp, signIn } = usePortfolio()
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState<"signup" | "login">("signup")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const res = mode === "signup" ? await signUp(email.trim(), password) : await signIn(email.trim(), password)
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    if (mode === "signup") setStep(2)
    else router.push("/portfolio")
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
            <Button size="lg" className="mt-8 w-full" onClick={() => setStep(1)}>
              Get started <ArrowRight size={16} />
            </Button>
            <button onClick={() => { setMode("login"); setStep(1) }} className="mt-4 text-xs text-muted-foreground hover:text-foreground">
              Already have an account? Log in
            </button>
          </div>
        )}

        {/* Step 1 — auth */}
        {step === 1 && (
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {mode === "signup" ? "Sign up and your €1,000,000 lands instantly." : "Log in to your portfolio."}
            </p>
            <form className="mt-6 space-y-3" onSubmit={submit}>
              <Input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={6}
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}
              <Button size="lg" type="submit" className="w-full" disabled={busy || password.length < 6}>
                {busy ? "Please wait…" : mode === "signup" ? "Claim my €1,000,000" : "Log in"}
                {!busy && <ArrowRight size={16} />}
              </Button>
            </form>
            <div className="mt-4 flex items-center justify-between text-xs">
              <button onClick={() => { setError(null); setMode(mode === "signup" ? "login" : "signup") }} className="text-muted-foreground hover:text-foreground">
                {mode === "signup" ? "Already have an account? Log in" : "Need an account? Sign up"}
              </button>
              <button onClick={() => setStep(0)} className="text-muted-foreground hover:text-foreground">← Back</button>
            </div>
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
