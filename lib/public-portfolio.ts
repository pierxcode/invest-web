import { createClient } from "@supabase/supabase-js"
import { STARTING_BALANCE } from "@/lib/constants"
import { getQuotes } from "@/lib/quotes"
import { buildPortfolioSeries } from "@/lib/portfolio-series"
import { computeAchievements } from "@/lib/achievements"
import type { Position, Transaction } from "@/lib/store/portfolio"

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPA_SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY

export interface PublicHolding {
  symbol: string
  name: string
  quantity: number
  averageCost: number
  price: number
  value: number
  weight: number
  plPct: number
}

export interface PublicPortfolio {
  username: string
  createdAt: number
  totalValue: number
  cash: number
  invested: number
  totalReturn: number
  totalReturnPct: number
  holdings: PublicHolding[]
  transactions: Transaction[]
  series: { t: number; v: number }[]
  level: number
  levelTitle: string
  points: number
  badges: { name: string; icon: string }[]
  tradeCount: number
  winners: number
  losers: number
  best: { symbol: string; plPct: number } | null
}

export async function getPublicPortfolio(id: string): Promise<PublicPortfolio | null> {
  if (!SUPA_URL || !SUPA_SECRET) return null
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) return null
  const admin = createClient(SUPA_URL, SUPA_SECRET, { auth: { persistSession: false, autoRefreshToken: false } })

  try {
    const [{ data: prof }, { data: pf }] = await Promise.all([
      admin.from("profiles").select("username, created_at, points").eq("id", id).limit(1),
      admin.from("portfolios").select("id, cash_balance, created_at").eq("user_id", id).limit(1),
    ])
    const profile = prof?.[0]
    const portfolio = pf?.[0]
    if (!portfolio) return null

    const [{ data: pos }, { data: txs }] = await Promise.all([
      admin.from("positions").select("*").eq("portfolio_id", portfolio.id).order("symbol"),
      admin.from("transactions").select("*").eq("portfolio_id", portfolio.id).order("executed_at", { ascending: false }).limit(50),
    ])

    const positions: Position[] = (pos ?? []).map((p) => ({
      symbol: p.symbol,
      name: p.name,
      exchange: p.exchange,
      quantity: Number(p.quantity) || 0,
      averageCost: Number(p.average_cost) || 0,
    }))
    const transactions: Transaction[] = (txs ?? []).map((t) => ({
      id: t.id,
      symbol: t.symbol,
      name: t.name,
      type: t.type,
      quantity: Number(t.quantity) || 0,
      price: Number(t.price) || 0,
      total: Number(t.total) || 0,
      executedAt: Date.parse(t.executed_at) || Date.now(),
    }))

    const cash = Number(portfolio.cash_balance) || 0
    const prices = await getQuotes(positions.map((p) => p.symbol))
    const invested = positions.reduce((s, p) => s + p.quantity * (prices[p.symbol] ?? p.averageCost), 0)
    const totalValue = cash + invested

    const holdings: PublicHolding[] = positions
      .map((p) => {
        const price = prices[p.symbol] ?? p.averageCost
        const value = p.quantity * price
        return {
          symbol: p.symbol,
          name: p.name,
          quantity: p.quantity,
          averageCost: p.averageCost,
          price,
          value,
          weight: totalValue > 0 ? (value / totalValue) * 100 : 0,
          plPct: p.averageCost > 0 ? ((price - p.averageCost) / p.averageCost) * 100 : 0,
        }
      })
      .sort((a, b) => b.value - a.value)

    const series = await buildPortfolioSeries(
      positions.map((p) => ({ symbol: p.symbol, quantity: p.quantity })),
      cash
    )

    const ach = computeAchievements({ transactions, positions, totalValue })
    const best = holdings.reduce<{ symbol: string; plPct: number } | null>(
      (b, h) => (!b || h.plPct > b.plPct ? { symbol: h.symbol, plPct: h.plPct } : b),
      null
    )

    return {
      username: profile?.username || "Investor",
      createdAt: Date.parse(profile?.created_at ?? portfolio.created_at) || Date.now(),
      totalValue,
      cash,
      invested,
      totalReturn: totalValue - STARTING_BALANCE,
      totalReturnPct: ((totalValue - STARTING_BALANCE) / STARTING_BALANCE) * 100,
      holdings,
      transactions,
      series,
      level: ach.level,
      levelTitle: ach.levelTitle,
      points: ach.points,
      badges: ach.badges.filter((b) => b.earned).map((b) => ({ name: b.name, icon: b.icon })),
      tradeCount: transactions.length,
      winners: holdings.filter((h) => h.plPct > 0).length,
      losers: holdings.filter((h) => h.plPct < 0).length,
      best,
    }
  } catch {
    return null
  }
}
