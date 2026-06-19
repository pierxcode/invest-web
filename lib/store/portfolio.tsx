"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

// Client-side simulator that mirrors the iOS app's data model (cash / positions
// / transactions, €1,000,000 start). Persisted to localStorage so the whole
// trade → portfolio loop works on web with zero backend. Swappable to Supabase
// later (same shapes as DBPortfolio / DBPosition / DBTransaction).

export const STARTING_BALANCE = 1_000_000
const KEY = "invest.sim.v1"

export interface Position {
  symbol: string
  name: string
  exchange?: string
  quantity: number
  averageCost: number
}

export interface Transaction {
  id: string
  symbol: string
  name: string
  type: "buy" | "sell"
  quantity: number
  price: number
  total: number
  executedAt: number
}

export interface Account {
  username: string
  createdAt: number
}

interface State {
  account: Account | null
  cash: number
  positions: Position[]
  transactions: Transaction[]
  watchlist: string[]
}

type TradeResult = { ok: true } | { ok: false; error: string }

interface Ctx extends State {
  hydrated: boolean
  isOnboarded: boolean
  signUp: (username: string) => void
  rename: (username: string) => void
  buy: (symbol: string, name: string, quantity: number, price: number, exchange?: string) => TradeResult
  sell: (symbol: string, quantity: number, price: number) => TradeResult
  positionFor: (symbol: string) => Position | undefined
  toggleWatch: (symbol: string) => void
  reset: () => void
}

const EMPTY: State = { account: null, cash: STARTING_BALANCE, positions: [], transactions: [], watchlist: [] }

const PortfolioContext = createContext<Ctx | null>(null)

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY)
  const [hydrated, setHydrated] = useState(false)

  // Load once on mount (client only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) })
    } catch {
      /* ignore */
    }
    setHydrated(true)
  }, [])

  // Persist on change (after hydration).
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state, hydrated])

  const signUp = useCallback((username: string) => {
    setState({
      account: { username: username.trim() || "Investor", createdAt: Date.now() },
      cash: STARTING_BALANCE,
      positions: [],
      transactions: [],
      watchlist: [],
    })
  }, [])

  const rename = useCallback((username: string) => {
    setState((s) => (s.account ? { ...s, account: { ...s.account, username: username.trim() || s.account.username } } : s))
  }, [])

  const buy = useCallback<Ctx["buy"]>((symbol, name, quantity, price, exchange) => {
    if (quantity <= 0) return { ok: false, error: "Enter a quantity." }
    const cost = quantity * price
    let result: TradeResult = { ok: true }
    setState((s) => {
      if (cost > s.cash) {
        result = { ok: false, error: "Insufficient funds." }
        return s
      }
      const positions = [...s.positions]
      const i = positions.findIndex((p) => p.symbol === symbol)
      if (i >= 0) {
        const p = positions[i]
        const totalQty = p.quantity + quantity
        positions[i] = {
          ...p,
          quantity: totalQty,
          averageCost: (p.quantity * p.averageCost + cost) / totalQty,
        }
      } else {
        positions.push({ symbol, name, exchange, quantity, averageCost: price })
      }
      const tx: Transaction = {
        id: uid(),
        symbol,
        name,
        type: "buy",
        quantity,
        price,
        total: cost,
        executedAt: Date.now(),
      }
      return { ...s, cash: s.cash - cost, positions, transactions: [tx, ...s.transactions] }
    })
    return result
  }, [])

  const sell = useCallback<Ctx["sell"]>((symbol, quantity, price) => {
    if (quantity <= 0) return { ok: false, error: "Enter a quantity." }
    let result: TradeResult = { ok: true }
    setState((s) => {
      const positions = [...s.positions]
      const i = positions.findIndex((p) => p.symbol === symbol)
      if (i < 0 || positions[i].quantity < quantity) {
        result = { ok: false, error: "Insufficient shares." }
        return s
      }
      const p = positions[i]
      const proceeds = quantity * price
      if (p.quantity - quantity <= 1e-9) positions.splice(i, 1)
      else positions[i] = { ...p, quantity: p.quantity - quantity }
      const tx: Transaction = {
        id: uid(),
        symbol,
        name: p.name,
        type: "sell",
        quantity,
        price,
        total: proceeds,
        executedAt: Date.now(),
      }
      return { ...s, cash: s.cash + proceeds, positions, transactions: [tx, ...s.transactions] }
    })
    return result
  }, [])

  const positionFor = useCallback((symbol: string) => state.positions.find((p) => p.symbol === symbol), [state.positions])

  const toggleWatch = useCallback((symbol: string) => {
    setState((s) => ({
      ...s,
      watchlist: s.watchlist.includes(symbol)
        ? s.watchlist.filter((x) => x !== symbol)
        : [...s.watchlist, symbol],
    }))
  }, [])

  const reset = useCallback(() => setState(EMPTY), [])

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      hydrated,
      isOnboarded: !!state.account,
      signUp,
      rename,
      buy,
      sell,
      positionFor,
      toggleWatch,
      reset,
    }),
    [state, hydrated, signUp, rename, buy, sell, positionFor, toggleWatch, reset]
  )

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext)
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider")
  return ctx
}

/** Total invested value given a symbol→price map. */
export function holdingsValue(positions: Position[], quotes: Record<string, number>): number {
  return positions.reduce((sum, p) => sum + p.quantity * (quotes[p.symbol] ?? p.averageCost), 0)
}
