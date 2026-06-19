"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Check, Wallet } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"

function fmtPrice(n: number) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function fmtEur(n: number) {
  return "€" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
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
  const { hydrated, isOnboarded, cash, positionFor, buy, sell, placeOrder } = usePortfolio()
  const [tab, setTab] = useState<"buy" | "sell">("buy")
  const [orderType, setOrderType] = useState<"market" | "limit">("market")
  const [shares, setShares] = useState("1")
  const [limit, setLimit] = useState(price.toFixed(2))
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const held = positionFor(symbol)
  const numShares = Math.max(0, parseFloat(shares) || 0)
  const limitNum = Math.max(0, parseFloat(limit) || 0)
  const fillPrice = orderType === "limit" ? limitNum : price
  const total = numShares * fillPrice

  async function execute() {
    setFlash(null)
    if (orderType === "limit") {
      const res = placeOrder(tab, symbol, name, numShares, limitNum)
      setFlash(
        res.ok
          ? { ok: true, msg: `Limit order placed: ${tab} ${numShares} ${symbol} at ${fmtPrice(limitNum)}` }
          : { ok: false, msg: res.error }
      )
      return
    }
    setBusy(true)
    const res = tab === "buy" ? await buy(symbol, name, numShares, price, exchange) : await sell(symbol, numShares, price)
    setBusy(false)
    setFlash(
      res.ok
        ? { ok: true, msg: `${tab === "buy" ? "Bought" : "Sold"} ${numShares} ${symbol} at ${fmtPrice(price)}` }
        : { ok: false, msg: res.error }
    )
  }

  const maxBuy = Math.floor(cash / Math.max(fillPrice, 0.01))
  const canTrade =
    numShares > 0 &&
    (orderType === "limit"
      ? limitNum > 0
      : tab === "buy"
        ? total <= cash
        : (held?.quantity ?? 0) >= numShares)

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_8px_40px_rgba(0,0,0,0.4)]">
      {/* Price header */}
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

      {/* Buy / Sell tabs */}
      <div className="mb-4 flex rounded-lg bg-white/[0.05] p-[3px]">
        {(["buy", "sell"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t)
              setFlash(null)
            }}
            className={`flex-1 rounded-md py-2 text-[13px] font-bold capitalize transition-colors ${
              tab === t ? (t === "buy" ? "bg-white text-black" : "bg-danger text-white") : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Order type */}
      <div className="mb-4 flex rounded-lg border border-border p-[3px]">
        {(["market", "limit"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setOrderType(t)
              setFlash(null)
              if (t === "limit") setLimit(price.toFixed(2))
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${
              orderType === t ? "bg-white/[0.08] text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Limit price (limit orders) */}
      {orderType === "limit" && (
        <div className="mb-4">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Limit price
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-[15px] font-semibold tabular-nums text-foreground outline-none focus:border-ring/60"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Fills when {symbol} is {tab === "buy" ? "at or below" : "at or above"} {fmtPrice(limitNum)}.
          </p>
        </div>
      )}

      {/* Shares input */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Shares</label>
          {isOnboarded && (
            <button
              type="button"
              onClick={() => setShares(String(tab === "buy" ? Math.max(1, maxBuy) : held?.quantity ?? 0))}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              {tab === "buy" ? `Max ${maxBuy}` : `Sell all ${held?.quantity ?? 0}`}
            </button>
          )}
        </div>
        <input
          type="number"
          min="0"
          step="1"
          value={shares}
          onChange={(e) => setShares(e.target.value)}
          className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-[15px] font-semibold tabular-nums text-foreground outline-none focus:border-ring/60"
        />
      </div>

      {/* Order summary */}
      <div className="mb-4 flex flex-col gap-2 rounded-lg bg-white/[0.03] px-3.5 py-3">
        {[
          { label: orderType === "limit" ? "Limit price" : "Market price", value: fmtPrice(fillPrice) },
          { label: "Shares", value: numShares.toString() },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between text-xs">
            <span className="text-muted-foreground">{label}</span>
            <span className="tabular-nums text-foreground/80">{value}</span>
          </div>
        ))}
        <div className="h-px bg-border" />
        <div className="flex justify-between text-[13px] font-bold">
          <span className="text-foreground">Est. total</span>
          <span className="tabular-nums text-foreground">{fmtPrice(total)}</span>
        </div>
      </div>

      {/* Holdings / cash context */}
      {hydrated && isOnboarded && (
        <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Wallet size={12} /> {fmtEur(cash)} cash
          </span>
          {held && <span>You own {held.quantity} {symbol}</span>}
        </div>
      )}

      {/* Flash message */}
      {flash && (
        <div
          className={`mb-3 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ${
            flash.ok ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          }`}
        >
          {flash.ok && <Check size={13} />}
          {flash.msg}
        </div>
      )}

      {/* CTA */}
      {!hydrated ? (
        <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
      ) : isOnboarded ? (
        <button
          type="button"
          onClick={execute}
          disabled={!canTrade || busy}
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-extrabold transition-opacity ${
            tab === "buy" ? "bg-white text-black" : "bg-danger text-white"
          } ${canTrade && !busy ? "hover:opacity-90" : "cursor-not-allowed opacity-40"}`}
        >
          {busy
            ? "Processing…"
            : orderType === "limit"
              ? `Place ${tab} limit order`
              : `${tab === "buy" ? "Buy" : "Sell"} ${numShares > 0 ? `${numShares} ` : ""}${symbol}`}
        </button>
      ) : (
        <Link
          href="/onboarding"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-3 text-sm font-extrabold text-black transition-opacity hover:opacity-90"
        >
          Start with €1M to trade <ArrowUpRight size={14} strokeWidth={2.5} />
        </Link>
      )}

      <p className="mt-3 text-center text-[11px] text-muted-foreground/60">Free simulator · No real money</p>
    </div>
  )
}
