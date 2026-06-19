import Link from "next/link"
import { ArrowUpRight, Check } from "lucide-react"
import { getPopular } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { PopularStocks } from "@/components/popular-stocks"
import { WinRateCard } from "@/components/win-rate-card"
import { InvestLogo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export const revalidate = 60

const APP_STORE = "https://apps.apple.com/us/app/invest-stock-simulator/id6761500263"

const FEATURES = [
  { title: "€1,000,000 to invest", desc: "Start with a million euros of virtual cash. Build your dream portfolio from day one." },
  { title: "Real-time market data", desc: "Live prices, real charts, actual news. Experience the market exactly as it happens." },
  { title: "AI investment advisor", desc: "Your personal AI analyst — instant analysis, portfolio strategy, and stock breakdowns in plain language." },
  { title: "Auto orders", desc: "Set price alerts, recurring buys, and limit orders. Automate your strategy like a pro." },
  { title: "Leaderboard & badges", desc: "Compete globally, climb the ranking, and unlock achievements as your portfolio grows." },
  { title: "Geopolitics & news", desc: "Breaking headlines, market sentiment, and global events — all in one feed." },
]

const STEPS = [
  { step: "01", title: "Create your account", desc: "Sign up in seconds. No credit card, no bank details, nothing real needed." },
  { step: "02", title: "Get your €1M", desc: "Your virtual million lands instantly. Start browsing thousands of real stocks." },
  { step: "03", title: "Invest & learn", desc: "Buy, sell, set alerts, use AI analysis. Track your portfolio in real time." },
]

const STATS = [
  { value: "€1M", label: "Starting balance" },
  { value: "Real-time", label: "Market data" },
  { value: "10,000+", label: "Stocks available" },
  { value: "Free", label: "No risk, no cost" },
]

export default async function Home() {
  const stocks = await getPopular()
  const lead = stocks.find((s) => s.symbol === "AAPL") ?? stocks[0]

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute left-1/2 top-[-20%] h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-25"
          style={{ background: "radial-gradient(circle, rgba(0,112,243,0.5) 0%, transparent 70%)", filter: "blur(90px)" }}
        />
        <div className="relative mx-auto max-w-3xl px-6 pb-20 pt-24 text-center">
          <Badge variant="success" className="mb-6">● Real-time market data</Badge>
          <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl">
            The investment stock simulator
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Get <span className="font-semibold text-success">€1,000,000</span> of virtual money to invest in the
            real-time stock market. No risk. No real money. Just the real market.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={APP_STORE} target="_blank" rel="noreferrer">
              <Button size="lg">Download on the App Store</Button>
            </a>
            <a href="#market">
              <Button variant="outline" size="lg">Explore the market</Button>
            </a>
          </div>

          <div className="mx-auto mt-14 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card px-3 py-4 text-center">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ticker tape ──────────────────────────────────────────────── */}
      {stocks.length > 0 && (
        <div className="overflow-hidden border-b border-border bg-white/[0.02] py-3.5">
          <div className="ticker-track flex w-max gap-2.5">
            {[...stocks, ...stocks].map((t, i) => {
              const up = (t.changePercent ?? 0) >= 0
              return (
                <div key={i} className="ticker-pill flex items-center gap-2.5">
                  <span className="text-[13px] font-bold">{t.symbol}</span>
                  <span className="text-[13px] text-muted-foreground">{t.price != null ? t.price.toFixed(2) : "—"}</span>
                  <span className={`text-xs font-semibold ${up ? "text-success" : "text-danger"}`}>
                    {t.changePercent != null ? `${up ? "+" : ""}${t.changePercent.toFixed(2)}%` : "—"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Popular stocks (the top-10, embedded) ────────────────────── */}
      <section id="market" className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">The Market</p>
            <h2 className="text-3xl font-semibold tracking-tight text-white">Popular stocks</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              The ten most-watched names on Invest right now — live price, today&apos;s move, and a 40-day trend.
            </p>
          </div>
          <Link href="/market" className="hidden shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground sm:flex">
            View all <ArrowUpRight size={14} />
          </Link>
        </div>
        <PopularStocks stocks={stocks} />
      </section>

      {/* ── Free simulator + Win rate (full width, stacked) ──────────── */}
      <section className="mx-auto max-w-5xl space-y-5 px-6 pb-20">
        {/* Free simulator — full width */}
        <div className="overflow-hidden rounded-2xl border border-success/20 bg-success/[0.03] p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-success">Free Simulator</span>
              </div>
              <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Trade {lead?.symbol ?? "any stock"} with €1M virtual cash
              </p>
              <p className="mt-2 text-muted-foreground">Real prices · Zero risk · Compete globally</p>
            </div>
            <a href={APP_STORE} target="_blank" rel="noreferrer" className="shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-black transition-opacity hover:opacity-90">
                Try Free <ArrowUpRight size={15} strokeWidth={2.5} />
              </span>
            </a>
          </div>
        </div>

        {/* 30-day win rate — full width, black & white */}
        {lead && <WinRateCard symbol={lead.symbol} spark={lead.spark} />}
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section id="features" className="border-t border-border py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">Everything you need</p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Built for real learning</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              All the tools professional investors use — in an app designed for everyone.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-border bg-card p-6">
                <h3 className="mb-2 text-base font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section id="how" className="border-t border-border bg-white/[0.015] py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">How it works</p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Start investing in minutes</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl border border-border bg-card p-7">
                <div className="mb-5 text-4xl font-bold leading-none text-white/10">{s.step}</div>
                <h3 className="mb-2 text-base font-semibold text-white">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────── */}
      <section id="pricing" className="border-t border-border py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-accent">Pricing</p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Start free. Always.</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Invest is completely free to download and use. No credit card, no subscription, no hidden fees.
            </p>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-3">
            {/* Free */}
            <div className="rounded-2xl border border-border bg-card p-7">
              <Badge variant="success" className="mb-4">Free</Badge>
              <p className="text-4xl font-bold text-white">€0</p>
              <p className="mb-6 mt-1 text-sm text-muted-foreground">forever</p>
              {["€1,000,000 virtual portfolio", "Live prices for 10,000+ stocks", "AI investment advisor", "Auto & limit orders", "Leaderboard & badges", "Education hub & lessons"].map((f) => (
                <div key={f} className="mb-2.5 flex items-center gap-2.5">
                  <Check size={15} className="text-success" />
                  <span className="text-sm text-foreground/80">{f}</span>
                </div>
              ))}
              <a href={APP_STORE} target="_blank" rel="noreferrer" className="mt-6 block">
                <Button className="w-full">Download free</Button>
              </a>
            </div>
            {/* Pro */}
            <div className="rounded-2xl border border-vercel-blue/30 bg-vercel-blue/[0.04] p-7">
              <div className="mb-4 flex items-center justify-between">
                <Badge variant="blue">Pro</Badge>
                <Badge variant="outline">Coming soon</Badge>
              </div>
              <p className="text-4xl font-bold text-white">€4.99</p>
              <p className="mb-6 mt-1 text-sm text-muted-foreground">per month</p>
              {["Everything in Free", "Full financials & revenue charts", "EPS, P/E, margin ratios", "All geopolitics news sources", "Early access to new features"].map((f) => (
                <div key={f} className="mb-2.5 flex items-center gap-2.5">
                  <Check size={15} className="text-vercel-blue" />
                  <span className="text-sm text-foreground/80">{f}</span>
                </div>
              ))}
              <div className="mt-6 rounded-md border border-border py-2.5 text-center text-sm text-muted-foreground">
                Notify me when available
              </div>
            </div>
            {/* Classroom */}
            <div className="rounded-2xl border border-vercel-purple/30 bg-vercel-purple/[0.04] p-7">
              <div className="mb-4 flex items-center justify-between">
                <Badge variant="purple">Classroom</Badge>
                <Badge variant="outline">Coming soon</Badge>
              </div>
              <p className="text-4xl font-bold text-white">€49</p>
              <p className="mb-6 mt-1 text-sm text-muted-foreground">per month · up to 30 students</p>
              {["Everything in Pro", "30 student Pro accounts", "Class leaderboard", "Teacher dashboard", "Student performance tracking", "Ideal for finance courses"].map((f) => (
                <div key={f} className="mb-2.5 flex items-center gap-2.5">
                  <Check size={15} className="text-vercel-purple" />
                  <span className="text-sm text-foreground/80">{f}</span>
                </div>
              ))}
              <div className="mt-6 rounded-md border border-border py-2.5 text-center text-sm text-muted-foreground">
                Notify me when available
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t border-border py-24 text-center">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, rgba(0,112,243,0.5) 0%, transparent 70%)", filter: "blur(80px)" }}
        />
        <div className="relative mx-auto max-w-xl px-6">
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Ready to start?</h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Join thousands of investors learning the market with real data and zero risk.
          </p>
          <a href={APP_STORE} target="_blank" rel="noreferrer" className="mt-8 inline-block">
            <Button size="lg">Download Invest — it&apos;s free</Button>
          </a>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-12 text-center">
        <Link href="/" className="mb-4 inline-flex items-center gap-2">
          <InvestLogo size={22} className="text-foreground" />
          <span className="text-base font-semibold text-foreground">Invest</span>
        </Link>
        <p className="mx-auto max-w-md px-6 text-sm text-muted-foreground">
          Stock Market Simulator — no real money is used or at risk. For educational purposes only.
        </p>
        <div className="mt-5 flex justify-center gap-6 text-sm">
          {[["Market", "/market"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Support", "/support"], ["Design", "/design"]].map(([label, href]) => (
            <a key={label} href={href} className="text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </a>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground/50">© {new Date().getFullYear()} Invest. All rights reserved.</p>
      </footer>
    </main>
  )
}
