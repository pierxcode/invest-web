"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase/client"
import { STARTING_BALANCE } from "@/lib/constants"

// Supabase-backed portfolio. Auth + cash/positions/transactions live in the
// same tables as the iOS app (a DB trigger creates a €1,000,000 portfolio on
// signup). Watchlist + resting limit orders are kept locally per user.

export { STARTING_BALANCE }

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
export interface Order {
  id: string
  symbol: string
  name: string
  side: "buy" | "sell"
  quantity: number
  limitPrice: number
  status: "open" | "filled" | "canceled"
  createdAt: number
  filledAt?: number
}

type TradeResult = { ok: true } | { ok: false; error: string }

interface ServerData {
  account: Account | null
  portfolioId: string | null
  cash: number
  positions: Position[]
  transactions: Transaction[]
}
interface LocalData {
  watchlist: string[]
  orders: Order[]
}

interface Ctx {
  hydrated: boolean
  loading: boolean
  isOnboarded: boolean
  isGuest: boolean
  userId: string | null
  email: string | null
  account: Account | null
  cash: number
  positions: Position[]
  transactions: Transaction[]
  watchlist: string[]
  orders: Order[]
  signUp: (email: string, password: string) => Promise<TradeResult>
  signIn: (email: string, password: string) => Promise<TradeResult>
  signOut: () => Promise<void>
  rename: (username: string) => Promise<void>
  buy: (symbol: string, name: string, quantity: number, price: number, exchange?: string) => Promise<TradeResult>
  sell: (symbol: string, quantity: number, price: number) => Promise<TradeResult>
  placeOrder: (side: "buy" | "sell", symbol: string, name: string, quantity: number, limitPrice: number) => TradeResult
  cancelOrder: (id: string) => void
  fillOrders: (prices: Record<string, number>) => Promise<void>
  positionFor: (symbol: string) => Position | undefined
  toggleWatch: (symbol: string) => void
  reset: () => Promise<void>
}

const EMPTY_DATA: ServerData = { account: null, portfolioId: null, cash: STARTING_BALANCE, positions: [], transactions: [] }
const EMPTY_LOCAL: LocalData = { watchlist: [], orders: [] }

const PortfolioContext = createContext<Ctx | null>(null)

const nowIso = () => new Date().toISOString()
const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0)
const localKey = (uid: string) => `invest.local.${uid}`
const genId = () => Math.random().toString(36).slice(2) + Date.now().toString(36)

// Guest portfolio — lets logged-out visitors trade locally (€1M) before they
// sign up. On sign-up the guest trades are replayed into their real account.
const GUEST_KEY = "invest.guest.v2"
interface GuestPortfolio {
  cash: number
  positions: Position[]
  transactions: Transaction[]
}
const EMPTY_GUEST: GuestPortfolio = { cash: STARTING_BALANCE, positions: [], transactions: [] }

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ServerData>(EMPTY_DATA)
  const [local, setLocal] = useState<LocalData>(EMPTY_LOCAL)
  const [guest, setGuest] = useState<GuestPortfolio>(EMPTY_GUEST)
  const dataRef = useRef(data)
  dataRef.current = data
  const guestRef = useRef(guest)
  guestRef.current = guest
  const buyRef = useRef<Ctx["buy"]>(async () => ({ ok: false, error: "not ready" }))
  const sellRef = useRef<Ctx["sell"]>(async () => ({ ok: false, error: "not ready" }))

  // Load + persist the guest portfolio (logged-out trading).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUEST_KEY)
      if (raw) setGuest({ ...EMPTY_GUEST, ...JSON.parse(raw) })
    } catch {
      /* ignore */
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(GUEST_KEY, JSON.stringify(guest))
    } catch {
      /* ignore */
    }
  }, [guest])

  const loadLocal = useCallback((uid: string) => {
    try {
      const raw = localStorage.getItem(localKey(uid))
      setLocal(raw ? { ...EMPTY_LOCAL, ...JSON.parse(raw) } : EMPTY_LOCAL)
    } catch {
      setLocal(EMPTY_LOCAL)
    }
  }, [])

  const loadPortfolio = useCallback(async (uid: string) => {
    setLoading(true)
    try {
      const { data: pf } = await supabase.from("portfolios").select("*").eq("user_id", uid).limit(1)
      const portfolio = pf?.[0]
      if (!portfolio) {
        setData({ ...EMPTY_DATA, cash: STARTING_BALANCE })
        return
      }
      const [{ data: prof }, { data: pos }, { data: txs }] = await Promise.all([
        supabase.from("profiles").select("username").eq("id", uid).limit(1),
        supabase.from("positions").select("*").eq("portfolio_id", portfolio.id).order("symbol"),
        supabase.from("transactions").select("*").eq("portfolio_id", portfolio.id).order("executed_at", { ascending: false }).limit(200),
      ])
      setData({
        account: { username: prof?.[0]?.username ?? "Investor", createdAt: Date.parse(portfolio.created_at) || Date.now() },
        portfolioId: portfolio.id,
        cash: num(portfolio.cash_balance),
        positions: (pos ?? []).map((p) => ({
          symbol: p.symbol,
          name: p.name,
          exchange: p.exchange,
          quantity: num(p.quantity),
          averageCost: num(p.average_cost),
        })),
        transactions: (txs ?? []).map((t) => ({
          id: t.id,
          symbol: t.symbol,
          name: t.name,
          type: t.type,
          quantity: num(t.quantity),
          price: num(t.price),
          total: num(t.total),
          executedAt: Date.parse(t.executed_at) || Date.now(),
        })),
      })
    } catch {
      /* keep prior state */
    } finally {
      setLoading(false)
    }
  }, [])

  // Auth lifecycle.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        loadLocal(u.id)
        loadPortfolio(u.id)
      } else {
        setData(EMPTY_DATA)
        setLocal(EMPTY_LOCAL)
      }
      setHydrated(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadLocal, loadPortfolio])

  // Persist local (watchlist + orders) per user.
  useEffect(() => {
    if (!user) return
    try {
      localStorage.setItem(localKey(user.id), JSON.stringify(local))
    } catch {
      /* ignore */
    }
  }, [local, user])

  const signUp = useCallback<Ctx["signUp"]>(async (email, password) => {
    const { data: res, error } = await supabase.auth.signUp({ email, password })
    if (error) return { ok: false, error: error.message }
    // Auto-confirm on → active session. Wait for the DB trigger to provision.
    await new Promise((r) => setTimeout(r, 1600))
    if (res.user) await loadPortfolio(res.user.id)
    // Replay any guest trades into the new account (chronological order).
    const g = guestRef.current
    if (g.transactions.length > 0) {
      const ordered = [...g.transactions].reverse()
      for (const t of ordered) {
        if (t.type === "buy") await buyRef.current(t.symbol, t.name, t.quantity, t.price)
        else await sellRef.current(t.symbol, t.quantity, t.price)
      }
      setGuest(EMPTY_GUEST)
    }
    return { ok: true }
  }, [loadPortfolio])

  const signIn = useCallback<Ctx["signIn"]>(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const rename = useCallback(async (username: string) => {
    const u = username.trim()
    if (!u || !user) return
    await supabase.from("profiles").update({ username: u, updated_at: nowIso() }).eq("id", user.id)
    setData((d) => (d.account ? { ...d, account: { ...d.account, username: u } } : d))
  }, [user])

  // Trades fetch the user + portfolio + position fresh from the DB so they work
  // correctly the instant after sign-up (no dependence on React-state timing).
  const buy = useCallback<Ctx["buy"]>(
    async (symbol, name, quantity, price, exchange) => {
      if (quantity <= 0) return { ok: false, error: "Enter a quantity." }
      try {
        const { data: au } = await supabase.auth.getUser()
        const u = au.user
        if (!u) {
          // Guest trade — local, replayed into the real account on sign-up.
          const g = guestRef.current
          const cost = quantity * price
          if (cost > g.cash) return { ok: false, error: "Insufficient funds." }
          const positions = [...g.positions]
          const i = positions.findIndex((p) => p.symbol === symbol)
          if (i >= 0) {
            const p = positions[i]
            const tq = p.quantity + quantity
            positions[i] = { ...p, quantity: tq, averageCost: (p.quantity * p.averageCost + cost) / tq }
          } else {
            positions.push({ symbol, name, exchange, quantity, averageCost: price })
          }
          const tx: Transaction = { id: genId(), symbol, name, type: "buy", quantity, price, total: cost, executedAt: Date.now() }
          setGuest({ cash: g.cash - cost, positions, transactions: [tx, ...g.transactions] })
          return { ok: true }
        }
        const { data: pf } = await supabase.from("portfolios").select("id, cash_balance").eq("user_id", u.id).limit(1)
        const portfolio = pf?.[0]
        if (!portfolio) return { ok: false, error: "No portfolio found." }
        const cash = Number(portfolio.cash_balance) || 0
        const cost = quantity * price
        if (cost > cash) return { ok: false, error: "Insufficient funds." }
        const { data: exRows } = await supabase.from("positions").select("quantity, average_cost").eq("portfolio_id", portfolio.id).eq("symbol", symbol).limit(1)
        const ex = exRows?.[0]
        await supabase.from("transactions").insert({ portfolio_id: portfolio.id, symbol, name, type: "buy", quantity, price, total: cost })
        if (ex) {
          const tq = (Number(ex.quantity) || 0) + quantity
          const navg = ((Number(ex.quantity) || 0) * (Number(ex.average_cost) || 0) + cost) / tq
          await supabase.from("positions").update({ quantity: tq, average_cost: navg, updated_at: nowIso() }).eq("portfolio_id", portfolio.id).eq("symbol", symbol)
        } else {
          await supabase.from("positions").insert({ portfolio_id: portfolio.id, symbol, name, exchange: exchange ?? "", currency: "USD", quantity, average_cost: price })
        }
        await supabase.from("portfolios").update({ cash_balance: cash - cost, updated_at: nowIso() }).eq("id", portfolio.id)
        await loadPortfolio(u.id)
        return { ok: true }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "Trade failed." }
      }
    },
    [loadPortfolio]
  )

  const sell = useCallback<Ctx["sell"]>(
    async (symbol, quantity, price) => {
      if (quantity <= 0) return { ok: false, error: "Enter a quantity." }
      try {
        const { data: au } = await supabase.auth.getUser()
        const u = au.user
        if (!u) {
          const g = guestRef.current
          const positions = [...g.positions]
          const i = positions.findIndex((p) => p.symbol === symbol)
          if (i < 0 || positions[i].quantity < quantity) return { ok: false, error: "Insufficient shares." }
          const p = positions[i]
          const proceeds = quantity * price
          if (p.quantity - quantity <= 1e-9) positions.splice(i, 1)
          else positions[i] = { ...p, quantity: p.quantity - quantity }
          const tx: Transaction = { id: genId(), symbol, name: p.name, type: "sell", quantity, price, total: proceeds, executedAt: Date.now() }
          setGuest({ cash: g.cash + proceeds, positions, transactions: [tx, ...g.transactions] })
          return { ok: true }
        }
        const { data: pf } = await supabase.from("portfolios").select("id, cash_balance").eq("user_id", u.id).limit(1)
        const portfolio = pf?.[0]
        if (!portfolio) return { ok: false, error: "No portfolio found." }
        const cash = Number(portfolio.cash_balance) || 0
        const { data: exRows } = await supabase.from("positions").select("quantity, name").eq("portfolio_id", portfolio.id).eq("symbol", symbol).limit(1)
        const ex = exRows?.[0]
        const exQty = Number(ex?.quantity) || 0
        if (!ex || exQty < quantity) return { ok: false, error: "Insufficient shares." }
        const proceeds = quantity * price
        await supabase.from("transactions").insert({ portfolio_id: portfolio.id, symbol, name: ex.name ?? symbol, type: "sell", quantity, price, total: proceeds })
        if (exQty - quantity <= 1e-9) {
          await supabase.from("positions").delete().eq("portfolio_id", portfolio.id).eq("symbol", symbol)
        } else {
          await supabase.from("positions").update({ quantity: exQty - quantity, updated_at: nowIso() }).eq("portfolio_id", portfolio.id).eq("symbol", symbol)
        }
        await supabase.from("portfolios").update({ cash_balance: cash + proceeds, updated_at: nowIso() }).eq("id", portfolio.id)
        await loadPortfolio(u.id)
        return { ok: true }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "Trade failed." }
      }
    },
    [loadPortfolio]
  )

  buyRef.current = buy
  sellRef.current = sell

  const placeOrder = useCallback<Ctx["placeOrder"]>((side, symbol, name, quantity, limitPrice) => {
    if (quantity <= 0) return { ok: false, error: "Enter a quantity." }
    if (limitPrice <= 0) return { ok: false, error: "Enter a limit price." }
    const order: Order = { id: Math.random().toString(36).slice(2), symbol, name, side, quantity, limitPrice, status: "open", createdAt: Date.now() }
    setLocal((l) => ({ ...l, orders: [order, ...l.orders] }))
    return { ok: true }
  }, [])

  const cancelOrder = useCallback((id: string) => {
    setLocal((l) => ({ ...l, orders: l.orders.map((o) => (o.id === id && o.status === "open" ? { ...o, status: "canceled" } : o)) }))
  }, [])

  const fillOrders = useCallback<Ctx["fillOrders"]>(
    async (prices) => {
      const open = local.orders.filter((o) => o.status === "open")
      for (const o of open) {
        const price = prices[o.symbol]
        if (price == null) continue
        const meets = o.side === "buy" ? price <= o.limitPrice : price >= o.limitPrice
        if (!meets) continue
        const res = o.side === "buy" ? await buy(o.symbol, o.name, o.quantity, o.limitPrice) : await sell(o.symbol, o.quantity, o.limitPrice)
        setLocal((l) => ({
          ...l,
          orders: l.orders.map((x) => (x.id === o.id ? { ...x, status: res.ok ? "filled" : "canceled", filledAt: Date.now() } : x)),
        }))
      }
    },
    [local.orders, buy, sell]
  )

  const reset = useCallback(async () => {
    const d = dataRef.current
    if (!user || !d.portfolioId) return
    await supabase.from("positions").delete().eq("portfolio_id", d.portfolioId)
    await supabase.from("transactions").delete().eq("portfolio_id", d.portfolioId)
    await supabase.from("portfolios").update({ cash_balance: STARTING_BALANCE, updated_at: nowIso() }).eq("id", d.portfolioId)
    await supabase.from("profiles").update({ points: 0, badges: [], updated_at: nowIso() }).eq("id", user.id)
    setLocal(EMPTY_LOCAL)
    await loadPortfolio(user.id)
  }, [user, loadPortfolio])

  const positionFor = useCallback((symbol: string) => {
    const src = dataRef.current.portfolioId ? dataRef.current.positions : guestRef.current.positions
    return src.find((p) => p.symbol === symbol)
  }, [])

  const toggleWatch = useCallback((symbol: string) => {
    setLocal((l) => ({
      ...l,
      watchlist: l.watchlist.includes(symbol) ? l.watchlist.filter((x) => x !== symbol) : [...l.watchlist, symbol],
    }))
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      loading,
      isOnboarded: !!user,
      isGuest: !user && guest.transactions.length > 0,
      userId: user?.id ?? null,
      email: user?.email ?? null,
      account: user ? data.account : null,
      cash: user ? data.cash : guest.cash,
      positions: user ? data.positions : guest.positions,
      transactions: user ? data.transactions : guest.transactions,
      watchlist: local.watchlist,
      orders: local.orders,
      signUp,
      signIn,
      signOut,
      rename,
      buy,
      sell,
      placeOrder,
      cancelOrder,
      fillOrders,
      positionFor,
      toggleWatch,
      reset,
    }),
    [hydrated, loading, user, data, guest, local, signUp, signIn, signOut, rename, buy, sell, placeOrder, cancelOrder, fillOrders, positionFor, toggleWatch, reset]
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
