"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Wallet, ChevronLeft } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"

function fmtPrice(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function fmtEur(n: number) {
  return "€" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

interface Snapshot {
  side: "buy" | "sell"
  type: "market" | "limit"
  shares: number
  price: number // execution price (market price or limit)
}

export default function BuyPanel({
  symbol,
  name = symbol,
  exchange,
  price,
  isUp,
  dayChangePct,
}: {
  symbol: string
  name?: string
  exchange?: string
  price: number
  isUp: boolean
  dayChangePct?: number
}) {
  const { hydrated, isOnboarded, account, cash, positionFor, buy, sell, placeOrder, signUp, signIn, rename } = usePortfolio()

  const [step, setStep] = useState<"form" | "review" | "success">("form")
  const [tab, setTab] = useState<"buy" | "sell">("buy")
  const [orderType, setOrderType] = useState<"market" | "limit">("market")
  const [shares, setShares] = useState("1")
  const [limit, setLimit] = useState(price.toFixed(2))
  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Inline auth (shown in review when signed out)
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const held = positionFor(symbol)
  const numShares = Math.max(0, parseFloat(shares) || 0)
  const limitNum = Math.max(0, parseFloat(limit) || 0)
  const fillPrice = orderType === "limit" ? limitNum : price
  const total = numShares * fillPrice
  const maxBuy = Math.floor(cash / Math.max(fillPrice, 0.01))

  const canReview =
    numShares > 0 &&
    (orderType === "limit"
      ? limitNum > 0
      : tab === "buy"
        ? !isOnboarded || total <= cash
        : (held?.quantity ?? 0) >= numShares)

  function goReview() {
    setError(null)
    setSnap({ side: tab, type: orderType, shares: numShares, price: fillPrice })
    setStep("review")
  }

  async function confirm() {
    if (!snap) return
    setError(null)
    setBusy(true)
    // Sign in / up inline if needed
    if (!isOnboarded) {
      const res = authMode === "login" ? await signIn(email.trim(), password) : await signUp(email.trim(), password)
      if (!res.ok) {
        setError(res.error)
        setBusy(false)
        return
      }
      if (authMode === "signup" && username.trim()) await rename(username.trim())
    }
    // Place the trade
    let res: { ok: true } | { ok: false; error: string }
    if (snap.type === "limit") {
      res = placeOrder(snap.side, symbol, name, snap.shares, snap.price)
    } else {
      res = snap.side === "buy" ? await buy(symbol, name, snap.shares, snap.price, exchange) : await sell(symbol, snap.shares, snap.price)
    }
    setBusy(false)
    if (res.ok) setStep("success")
    else setError(res.error)
  }

  function tradeAgain() {
    setStep("form")
    setSnap(null)
    setError(null)
    setShares("1")
  }

  // ─── Success ────────────────────────────────────────────────────────────────
  if (step === "success" && snap) {
    const placed = snap.type === "limit"
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-[0_8px_40px_rgba(0,0,0,0.4)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
          <Check size={26} />
        </div>
        <p className="text-lg font-bold text-foreground">
          {placed ? "Limit order placed" : snap.side === "buy" ? "Trade complete" : "Position sold"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {placed
            ? `We'll ${snap.side} ${snap.shares} ${symbol} at ${fmtPrice(snap.price)}.`
            : `${snap.side === "buy" ? "Bought" : "Sold"} ${snap.shares} ${symbol} at ${fmtPrice(snap.price)} — saved to your portfolio.`}
        </p>
        <Link href="/portfolio" className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-3 text-sm font-extrabold text-black transition-opacity hover:opacity-90">
          View my portfolio <ArrowRight size={15} strokeWidth={2.5} />
        </Link>
        <button onClick={tradeAgain} className="mt-3 text-xs text-muted-foreground hover:text-foreground">
          Make another trade
        </button>
      </div>
    )
  }

  // ─── Review (+ inline auth when signed out) ──────────────────────────────────
  if (step === "review" && snap) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_8px_40px_rgba(0,0,0,0.4)]">
        <button onClick={() => setStep("form")} className="mb-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Edit order
        </button>

        {/* Order summary */}
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Review order</p>
        <div className="rounded-xl border border-border bg-white/[0.02] p-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-foreground">
              <span className={snap.side === "buy" ? "text-success" : "text-danger"}>{snap.side === "buy" ? "Buy" : "Sell"}</span> {snap.shares} {symbol}
            </span>
            <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">{snap.type}</span>
          </div>
          <div className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">{snap.type === "limit" ? "Limit price" : "Market price"}</span><span className="tabular-nums text-foreground/80">{fmtPrice(snap.price)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shares</span><span className="tabular-nums text-foreground/80">{snap.shares}</span></div>
            <div className="mt-1 flex justify-between border-t border-border pt-2 text-[13px] font-bold"><span className="text-foreground">Est. total</span><span className="tabular-nums text-foreground">{fmtPrice(snap.shares * snap.price)}</span></div>
          </div>
        </div>

        {/* Account section */}
        <div className="mt-4">
          {isOnboarded ? (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-white/[0.02] px-3.5 py-3 text-xs">
              <Wallet size={14} className="text-muted-foreground" />
              <span className="text-muted-foreground">From</span>
              <span className="font-semibold text-foreground">{account?.username}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">{fmtEur(cash)} cash</span>
            </div>
          ) : (
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">
                {authMode === "signup" ? "Create a free account to place it" : "Log in to place it"}
              </p>
              <p className="mb-3 text-xs text-muted-foreground">
                {authMode === "signup" ? "Get €1,000,000 virtual cash and save this trade to your portfolio." : "Welcome back — your portfolio is waiting."}
              </p>
              <div className="space-y-2">
                {authMode === "signup" && (
                  <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" maxLength={24} className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
                )}
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
                <input type="password" autoComplete={authMode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6)" className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
              </div>
              <button onClick={() => { setError(null); setAuthMode(authMode === "signup" ? "login" : "signup") }} className="mt-2 text-[11px] text-muted-foreground hover:text-foreground">
                {authMode === "signup" ? "Already have an account? Log in" : "Need an account? Sign up"}
              </button>
            </div>
          )}
        </div>

        {error && <p className="mt-3 rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}

        <button
          onClick={confirm}
          disabled={busy || (!isOnboarded && (!email || password.length < 6))}
          className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-extrabold transition-opacity ${
            snap.side === "buy" ? "bg-white text-black" : "bg-danger text-white"
          } ${busy ? "cursor-not-allowed opacity-50" : "hover:opacity-90"}`}
        >
          {busy
            ? "Placing…"
            : isOnboarded
              ? snap.type === "limit"
                ? "Place limit order"
                : `Confirm ${snap.side}`
              : authMode === "signup"
                ? "Create account & place trade"
                : "Log in & place trade"}
        </button>
        <p className="mt-3 text-center text-[11px] text-muted-foreground/60">Free simulator · No real money</p>
      </div>
    )
  }

  // ─── Order form ──────────────────────────────────────────────────────────────
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_8px_40px_rgba(0,0,0,0.4)]">
      <div className="mb-4">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{symbol}</p>
        <p className="text-3xl font-bold leading-none tracking-tight tabular-nums text-foreground">{fmtPrice(price)}</p>
        {dayChangePct != null && (
          <p className={`mt-1.5 text-xs font-semibold tabular-nums ${isUp ? "text-success" : "text-danger"}`}>
            {isUp ? "+" : ""}
            {dayChangePct.toFixed(2)}% today
          </p>
        )}
      </div>

      <div className="mb-4 flex rounded-lg bg-white/[0.05] p-[3px]">
        {(["buy", "sell"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`flex-1 rounded-md py-2 text-[13px] font-bold capitalize transition-colors ${tab === t ? (t === "buy" ? "bg-white text-black" : "bg-danger text-white") : "text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="mb-4 flex rounded-lg border border-border p-[3px]">
        {(["market", "limit"] as const).map((t) => (
          <button key={t} type="button" onClick={() => { setOrderType(t); if (t === "limit") setLimit(price.toFixed(2)) }} className={`flex-1 rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${orderType === t ? "bg-white/[0.08] text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      {orderType === "limit" && (
        <div className="mb-4">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Limit price</label>
          <input type="number" min="0" step="0.01" value={limit} onChange={(e) => setLimit(e.target.value)} className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-[15px] font-semibold tabular-nums text-foreground outline-none focus:border-ring/60" />
          <p className="mt-1 text-[11px] text-muted-foreground">Fills when {symbol} is {tab === "buy" ? "at or below" : "at or above"} {fmtPrice(limitNum)}.</p>
        </div>
      )}

      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Shares</label>
          {isOnboarded && (
            <button type="button" onClick={() => setShares(String(tab === "buy" ? Math.max(1, maxBuy) : held?.quantity ?? 0))} className="text-[11px] font-medium text-muted-foreground hover:text-foreground">
              {tab === "buy" ? `Max ${maxBuy}` : `Sell all ${held?.quantity ?? 0}`}
            </button>
          )}
        </div>
        <input type="number" min="0" step="1" value={shares} onChange={(e) => setShares(e.target.value)} className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-[15px] font-semibold tabular-nums text-foreground outline-none focus:border-ring/60" />
      </div>

      <div className="mb-4 flex flex-col gap-2 rounded-lg bg-white/[0.03] px-3.5 py-3">
        <div className="flex justify-between text-xs"><span className="text-muted-foreground">{orderType === "limit" ? "Limit price" : "Market price"}</span><span className="tabular-nums text-foreground/80">{fmtPrice(fillPrice)}</span></div>
        <div className="flex justify-between text-xs"><span className="text-muted-foreground">Shares</span><span className="tabular-nums text-foreground/80">{numShares}</span></div>
        <div className="h-px bg-border" />
        <div className="flex justify-between text-[13px] font-bold"><span className="text-foreground">Est. total</span><span className="tabular-nums text-foreground">{fmtPrice(total)}</span></div>
      </div>

      {hydrated && isOnboarded && held && (
        <p className="mb-3 text-right text-[11px] text-muted-foreground">You own {held.quantity} {symbol}</p>
      )}

      {!hydrated ? (
        <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
      ) : (
        <button
          type="button"
          onClick={goReview}
          disabled={!canReview}
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-extrabold transition-opacity ${tab === "buy" ? "bg-white text-black" : "bg-danger text-white"} ${canReview ? "hover:opacity-90" : "cursor-not-allowed opacity-40"}`}
        >
          Review {orderType === "limit" ? "limit order" : tab === "buy" ? "purchase" : "sale"}
          <ArrowRight size={15} strokeWidth={2.5} />
        </button>
      )}

      <p className="mt-3 text-center text-[11px] text-muted-foreground/60">
        {isOnboarded ? "Free simulator · No real money" : "Buy with €1M virtual cash · No real money"}
      </p>
    </div>
  )
}
