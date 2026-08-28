"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { MarketStock } from "@/lib/market"
import { usePortfolio, STARTING_BALANCE } from "@/lib/store/portfolio"
import { InvestLogo } from "@/components/logo"
import { CompanyLogo } from "@/components/company-logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { qrPath, APP_STORE_URL } from "@/lib/app-qr"

/**
 * Onboarding, value first.
 *
 * The old flow asked for an email before anything happened. This one hands over
 * the million, gets the first trade placed as a guest, and only then asks for an
 * account — at which point the store replays the guest trades into it. The
 * account request now protects a portfolio that exists instead of gating one
 * that doesn't.
 *
 * Laid out as a single column on phones and a two-column brief + step panel from
 * `lg` up, so it reads as a real desktop page rather than a stretched phone.
 */

type StepKey = "name" | "username" | "million" | "pick" | "buy" | "save" | "handoff"

const STEPS: { key: StepKey; label: string }[] = [
  { key: "name", label: "Your name" },
  { key: "username", label: "Username" },
  { key: "million", label: "€1,000,000" },
  { key: "pick", label: "Pick a stock" },
  { key: "buy", label: "First trade" },
  { key: "save", label: "Save it" },
  { key: "handoff", label: "Take it with you" },
]

function eur(n: number) {
  return "€" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/* ── The €1M moment ─────────────────────────────────────────────────────── */

function MillionMoment({ onDone }: { onDone: () => void }) {
  const [value, setValue] = useState(0)
  const [blown, setBlown] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const burst = useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    const box = c.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = box.width * dpr
    c.height = box.height * dpr
    const ctx = c.getContext("2d")
    if (!ctx) return
    ctx.scale(dpr, dpr)

    const cx = box.width / 2
    const cy = box.height / 2
    const BLUES = ["#4da3ff", "#64d2ff", "#8fd0ff", "#b9e4ff", "#2997ff", "#0a84ff", "#e6f4ff"]
    const parts = Array.from({ length: 620 }, () => {
      const a = Math.random() * Math.PI * 2
      const sp = 1.6 + Math.pow(Math.random(), 0.55) * 15.5
      return {
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        s: 1.0 + Math.random() * 1.3,
        c: BLUES[Math.floor(Math.random() * BLUES.length)],
        life: 0.7 + Math.random() * 0.5,
      }
    })

    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      ctx.clearRect(0, 0, box.width, box.height)
      let alive = false
      for (const p of parts) {
        if (p.life <= 0) continue
        alive = true
        p.x += p.vx * (dt / 16)
        p.y += p.vy * (dt / 16)
        p.vx *= 0.982
        p.vy *= 0.982
        p.vy += 0.022 * (dt / 16)
        p.life -= 0.0092 * (dt / 16)
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life))
        ctx.fillStyle = p.c
        // Additive blending so overlapping pixels read as light, not paint.
        ctx.globalCompositeOperation = "lighter"
        ctx.fillRect(p.x, p.y, p.s, p.s)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = "source-over"
      if (alive) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setValue(STARTING_BALANCE)
      setBlown(true)
      return
    }
    const ms = 1900
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      // Ease-in: creeps at first, then accelerates into the number.
      setValue(Math.round(STARTING_BALANCE * Math.pow(p, 2.7)))
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        setValue(STARTING_BALANCE)
        setBlown(true)
        burst()
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [burst])

  return (
    <div className="relative flex min-h-[420px] flex-col items-center justify-center text-center">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="relative">
        <p className="text-sm text-muted-foreground">Your virtual portfolio starts with</p>
        <p
          className={`mt-5 text-5xl font-bold tabular-nums tracking-tight text-white transition-transform duration-500 sm:text-6xl ${
            blown ? "scale-105" : "scale-100"
          }`}
        >
          €{value.toLocaleString("en-US")}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">in virtual cash — yours to invest</p>
        <Button
          size="lg"
          className={`mt-10 w-full transition-opacity duration-500 sm:w-auto sm:px-10 ${blown ? "opacity-100" : "pointer-events-none opacity-0"}`}
          onClick={onDone}
        >
          Buy your first share <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  )
}

/* ── The flow ───────────────────────────────────────────────────────────── */

export function OnboardingFlow({ stocks }: { stocks: MarketStock[] }) {
  const router = useRouter()
  const { buy, signUp, cash } = usePortfolio()

  const [step, setStep] = useState<StepKey>("name")
  const [firstName, setFirstName] = useState("")
  const [username, setUsername] = useState("")
  const [pick, setPick] = useState<MarketStock | null>(null)
  const [shares, setShares] = useState(100)
  const [filled, setFilled] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const idx = STEPS.findIndex((s) => s.key === step)
  const price = pick?.price ?? 0
  const total = price * shares
  const affordable = total > 0 && total <= STARTING_BALANCE

  const go = (k: StepKey) => {
    setError(null)
    setStep(k)
  }

  async function placeTrade() {
    if (!pick || !pick.price) return
    setBusy(true)
    setError(null)
    const res = await buy(pick.symbol, pick.name, shares, pick.price)
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setFilled(true)
  }

  async function saveAccount(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await signUp(email.trim(), password)
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    go("handoff")
  }

  const { d, side } = qrPath()

  return (
    <main className="relative min-h-screen bg-background text-foreground antialiased">
      {/* Ambient wash — the same one the home page uses. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(124,77,255,0.16),transparent_70%)] blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,112,243,0.16),transparent_70%)] blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        {/* Left rail — brand and progress. Collapses to a slim header on phones. */}
        <aside className="lg:sticky lg:top-16 lg:self-start">
          <Link href="/" className="mb-8 inline-flex items-center gap-2">
            <InvestLogo size={22} className="text-foreground" />
            <span className="text-sm font-semibold text-foreground">Invest</span>
          </Link>

          <h2 className="hidden text-2xl font-semibold tracking-tight text-white lg:block">
            €1,000,000, then your first trade.
          </h2>
          <p className="mt-3 hidden text-sm leading-relaxed text-muted-foreground lg:block">
            No card, no download, nothing real at risk. We only ask for an account once you have a portfolio worth
            keeping.
          </p>

          {/* Desktop: a real step list. Mobile: progress dots. */}
          <ol className="mt-8 hidden space-y-1 lg:block">
            {STEPS.map((s, i) => {
              const done = i < idx
              const active = i === idx
              return (
                <li
                  key={s.key}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? "bg-white/[0.06] text-foreground" : done ? "text-muted-foreground" : "text-muted-foreground/50"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      done
                        ? "bg-success/15 text-success"
                        : active
                          ? "bg-white text-black"
                          : "bg-white/[0.06] text-muted-foreground"
                    }`}
                  >
                    {done ? <Check size={11} /> : i + 1}
                  </span>
                  {s.label}
                </li>
              )
            })}
          </ol>

          <div className="mt-6 flex gap-1.5 lg:hidden" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span
                key={s.key}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-white" : "w-1.5 bg-white/20"}`}
              />
            ))}
          </div>
        </aside>

        {/* Right — the active step. */}
        <section className="flex w-full max-w-lg flex-col justify-center">
          {step === "name" && (
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">What&apos;s your name?</h1>
              <p className="mt-2 text-muted-foreground">We&apos;ll use it to personalise your experience.</p>
              <label className="mt-8 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                First name
              </label>
              <Input
                className="mt-2 h-14 rounded-2xl border-white/15 bg-white/[0.06] px-5 text-lg font-semibold"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Pier"
                autoComplete="given-name"
              />
              <Button
                size="lg"
                className="mt-8 w-full"
                disabled={firstName.trim().length < 2}
                onClick={() => go("username")}
              >
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          )}

          {step === "username" && (
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Pick your username</h1>
              <p className="mt-2 text-muted-foreground">This is how you&apos;ll appear on the leaderboard.</p>
              <label className="mt-8 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Username
              </label>
              <div className="mt-2 flex h-14 items-center rounded-2xl border border-white/15 bg-white/[0.06] px-5">
                <span className="text-lg font-semibold text-muted-foreground">@</span>
                <input
                  className="ml-1 w-full bg-transparent text-lg font-semibold text-foreground outline-none placeholder:text-muted-foreground/60"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
                  placeholder="investor"
                  autoComplete="username"
                />
              </div>
              <Button size="lg" className="mt-8 w-full" disabled={username.trim().length < 3} onClick={() => go("million")}>
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          )}

          {step === "million" && (
            <div>
              <h1 className="text-center text-3xl font-semibold tracking-tight text-white">
                You&apos;re all set{firstName.trim() ? `, ${firstName.trim()}` : ""}!
              </h1>
              <MillionMoment onDone={() => go("pick")} />
            </div>
          )}

          {step === "pick" && (
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Buy your first share</h1>
              <p className="mt-2 text-muted-foreground">
                Pick a company to practise with. You can always change it later.
              </p>
              <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
                {stocks.map((s, i) => {
                  const up = (s.changePercent ?? 0) >= 0
                  const selected = pick?.symbol === s.symbol
                  return (
                    <button
                      key={s.symbol}
                      type="button"
                      onClick={() => setPick(s)}
                      disabled={s.price == null}
                      className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors disabled:opacity-40 ${
                        i > 0 ? "border-t border-border" : ""
                      } ${selected ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"}`}
                    >
                      <span className="w-4 shrink-0 text-xs text-muted-foreground">{i + 1}</span>
                      <CompanyLogo symbol={s.symbol} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">{s.symbol}</span>
                        <span className="block truncate text-xs text-muted-foreground">{s.name}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-sm font-semibold tabular-nums text-foreground">
                          {s.price != null ? `$${s.price.toFixed(2)}` : "—"}
                        </span>
                        {s.changePercent != null && (
                          <span className={`block text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                            {up ? "+" : ""}
                            {s.changePercent.toFixed(2)}%
                          </span>
                        )}
                      </span>
                      <span
                        className={`ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-white bg-white text-black" : "border-white/25"
                        }`}
                      >
                        {selected && <Check size={12} />}
                      </span>
                    </button>
                  )
                })}
              </div>
              <Button size="lg" className="mt-8 w-full" disabled={!pick} onClick={() => go("buy")}>
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          )}

          {step === "buy" && pick && (
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Buy {pick.symbol}</h1>
              <p className="mt-2 text-muted-foreground">
                {pick.price != null ? `$${pick.price.toFixed(2)} per share` : "Price unavailable"}
              </p>

              {!filled ? (
                <>
                  <div className="mt-6 rounded-2xl border border-border bg-card p-8 text-center">
                    <p className="text-5xl font-bold tabular-nums tracking-tight text-white">{shares}</p>
                    <p className="mt-1 text-sm text-muted-foreground">shares</p>
                    <p className="mt-4 text-lg font-semibold tabular-nums text-foreground">≈ {eur(total)}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {[25, 50, 100, 250].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setShares(q)}
                        className={`rounded-xl px-2 py-3 text-sm font-semibold transition-colors ${
                          shares === q ? "bg-white text-black" : "bg-white/[0.06] text-foreground hover:bg-white/[0.1]"
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-center text-xs text-muted-foreground">Cash available: {eur(cash)}</p>
                  {error && <p className="mt-4 rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}
                  <Button size="lg" className="mt-6 w-full" disabled={busy || !affordable} onClick={placeTrade}>
                    {busy ? "Placing…" : `Buy ${pick.symbol}`}
                  </Button>
                </>
              ) : (
                <div className="mt-6 rounded-2xl border border-success/25 bg-success/[0.05] p-8 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                    <Check size={28} />
                  </span>
                  <p className="mt-4 text-xl font-semibold text-white">Order placed</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    You bought {shares} {shares === 1 ? "share" : "shares"} of {pick.symbol}
                  </p>
                  <Button size="lg" className="mt-8 w-full" onClick={() => go("save")}>
                    Continue <ArrowRight size={16} />
                  </Button>
                </div>
              )}
            </div>
          )}

          {step === "save" && (
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Save your portfolio</h1>
              <p className="mt-2 text-muted-foreground">
                {pick ? (
                  <>
                    You&apos;re holding <span className="font-semibold text-foreground">{shares} {pick.symbol}</span> and{" "}
                    <span className="font-semibold text-foreground">{eur(cash)}</span> in cash. It lives in this browser
                    until you save it.
                  </>
                ) : (
                  <>Create an account so your portfolio follows you.</>
                )}
              </p>
              <form className="mt-8 space-y-3" onSubmit={saveAccount}>
                <Input
                  className="h-13 rounded-2xl border-white/15 bg-white/[0.06] px-5 py-4"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  className="h-13 rounded-2xl border-white/15 bg-white/[0.06] px-5 py-4"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {error && <p className="rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}
                <Button size="lg" type="submit" className="w-full" disabled={busy || password.length < 6}>
                  {busy ? "Saving…" : "Save my portfolio"}
                </Button>
              </form>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Your trade comes with you — no card, ever. The money isn&apos;t real.
              </p>
            </div>
          )}

          {step === "handoff" && (
            <div className="text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-white">Take it with you</h1>
              <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
                Scan to install Invest. Your portfolio is already waiting inside.
              </p>
              <div className="mx-auto mt-8 w-48 rounded-3xl bg-white p-5">
                <svg viewBox={`0 0 ${side} ${side}`} shapeRendering="crispEdges" role="img" aria-label="QR code to install Invest from the App Store" className="block h-full w-full">
                  <rect width={side} height={side} fill="#fff" />
                  <path d={d} fill="#000" />
                </svg>
              </div>
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                or open the App Store directly
              </a>
              <Button size="lg" className="mt-8 w-full" onClick={() => router.push("/portfolio")}>
                Go to my portfolio <ArrowRight size={16} />
              </Button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
