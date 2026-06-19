"use client"

import { useEffect } from "react"
import { usePortfolio } from "@/lib/store/portfolio"

/**
 * Watches resting limit orders. While any are open it polls live quotes and
 * fills those whose price condition is met. (Client-side stand-in for a server
 * matching engine — runs whenever the app is open.)
 */
export function OrdersWatcher() {
  const { orders, fillOrders } = usePortfolio()
  const openSymbols = [...new Set(orders.filter((o) => o.status === "open").map((o) => o.symbol))]
  const key = openSymbols.join(",")

  useEffect(() => {
    if (!key) return
    let alive = true
    const check = () =>
      fetch(`/api/quotes?symbols=${key}`)
        .then((r) => r.json())
        .then((j) => {
          if (alive && j.prices) fillOrders(j.prices)
        })
        .catch(() => {})
    check()
    const id = setInterval(check, 45_000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [key, fillOrders])

  return null
}
