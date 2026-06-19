"use client"

import { Sparkles } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"

/** "Auto Orders" — surfaces resting limit orders as automations, with an empty state. */
export function AutoOrdersCard() {
  const { orders, cancelOrder } = usePortfolio()
  const open = orders.filter((o) => o.status === "open")

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Auto Orders</p>

      {open.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-muted-foreground">
            <Sparkles size={20} />
          </span>
          <p className="text-sm font-semibold text-foreground">No automations</p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Set a limit order from any stock page — it fills automatically when your price hits.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {open.map((o) => (
            <div key={o.id} className="flex items-center gap-3 py-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                  o.side === "buy" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
                }`}
              >
                {o.side === "buy" ? "B" : "S"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {o.side === "buy" ? "Buy" : "Sell"} {o.quantity} {o.symbol}
                </p>
                <p className="text-xs text-muted-foreground">Limit ${o.limitPrice.toFixed(2)} · waiting to fill</p>
              </div>
              <button
                onClick={() => cancelOrder(o.id)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
