"use client"

import { useEffect, useState } from "react"
import { usePortfolio, holdingsValue, STARTING_BALANCE } from "./portfolio"

/** Fetches live quotes for held symbols and derives portfolio totals. */
export function usePortfolioValue() {
  const { positions, cash } = usePortfolio()
  const [prices, setPrices] = useState<Record<string, number>>({})
  const [changes, setChanges] = useState<Record<string, number>>({})

  const key = positions.map((p) => p.symbol).join(",")
  useEffect(() => {
    if (!key) {
      setPrices({})
      setChanges({})
      return
    }
    fetch(`/api/quotes?symbols=${key}`)
      .then((r) => r.json())
      .then((j) => {
        setPrices(j.prices ?? {})
        setChanges(j.changes ?? {})
      })
      .catch(() => {})
  }, [key])

  const invested = holdingsValue(positions, prices)
  const totalValue = cash + invested
  return { prices, changes, invested, totalValue, totalReturn: totalValue - STARTING_BALANCE, cash }
}
