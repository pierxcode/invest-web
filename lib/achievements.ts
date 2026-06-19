import { STARTING_BALANCE } from "@/lib/constants"
import type { Position, Transaction } from "@/lib/store/portfolio"

export interface Badge {
  id: string
  name: string
  desc: string
  icon: string
  points: number
  earned: boolean
}

export interface Achievements {
  badges: Badge[]
  points: number
  level: number
  levelTitle: string
  progress: number // 0–100 toward next level
  pointsIntoLevel: number
  pointsForLevel: number
  earnedCount: number
}

const PER_LEVEL = 250

const LEVEL_TITLES = [
  "Rookie",
  "Apprentice",
  "Trader",
  "Strategist",
  "Portfolio Pro",
  "Market Maker",
  "Tycoon",
  "Legend",
]

export function computeAchievements(input: {
  transactions: Transaction[]
  positions: Position[]
  totalValue: number
}): Achievements {
  const { transactions, positions, totalValue } = input
  const trades = transactions.length
  const maxOrder = transactions.reduce((m, t) => Math.max(m, t.total), 0)
  const costBasis = positions.reduce((s, p) => s + p.quantity * p.averageCost, 0)
  const cash = totalValue - positions.reduce((s, p) => s + p.quantity * p.averageCost, 0) // approx if no quotes
  const totalReturn = totalValue - STARTING_BALANCE

  // Diamond hands: still holding something first bought > 7 days ago.
  const now = Date.now()
  const heldSymbols = new Set(positions.map((p) => p.symbol))
  const earliestBuy: Record<string, number> = {}
  for (const t of transactions) {
    if (t.type === "buy" && heldSymbols.has(t.symbol)) {
      earliestBuy[t.symbol] = Math.min(earliestBuy[t.symbol] ?? Infinity, t.executedAt)
    }
  }
  const diamond = Object.values(earliestBuy).some((t) => now - t > 7 * 86_400_000)
  const soldOnce = transactions.some((t) => t.type === "sell")

  const badges: Badge[] = [
    { id: "first-trade", name: "First Trade", desc: "Make your very first trade", icon: "🎯", points: 50, earned: trades >= 1 },
    { id: "five-trades", name: "Getting Going", desc: "Make 5 trades", icon: "⚡", points: 75, earned: trades >= 5 },
    { id: "active-trader", name: "Active Trader", desc: "Make 20 trades", icon: "🔥", points: 150, earned: trades >= 20 },
    { id: "first-sale", name: "Take Profits", desc: "Close a position", icon: "💰", points: 60, earned: soldOnce },
    { id: "diversified", name: "Diversified", desc: "Hold 5 different stocks", icon: "🧺", points: 100, earned: positions.length >= 5 },
    { id: "builder", name: "Portfolio Builder", desc: "Hold 8 different stocks", icon: "🏗️", points: 150, earned: positions.length >= 8 },
    { id: "big-order", name: "Big Spender", desc: "Place a $100k+ order", icon: "💎", points: 100, earned: maxOrder >= 100_000 },
    { id: "all-in", name: "Money to Work", desc: "Invest over half your cash", icon: "🚀", points: 80, earned: costBasis > Math.max(cash, 0) },
    { id: "green", name: "In the Green", desc: "Grow above €1,000,000", icon: "📈", points: 120, earned: totalReturn > 1 },
    { id: "six-figures", name: "Six Figures Up", desc: "Be up €100,000", icon: "🏆", points: 250, earned: totalReturn >= 100_000 },
    { id: "diamond", name: "Diamond Hands", desc: "Hold a stock over a week", icon: "🙌", points: 90, earned: diamond },
  ]

  const points = badges.filter((b) => b.earned).reduce((s, b) => s + b.points, 0) + trades * 10
  const level = Math.floor(points / PER_LEVEL) + 1
  const pointsIntoLevel = points - (level - 1) * PER_LEVEL
  const progress = (pointsIntoLevel / PER_LEVEL) * 100
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)]

  return {
    badges,
    points,
    level,
    levelTitle,
    progress,
    pointsIntoLevel,
    pointsForLevel: PER_LEVEL,
    earnedCount: badges.filter((b) => b.earned).length,
  }
}
