import { createClient } from "@supabase/supabase-js"
import { getQuotes } from "@/lib/quotes"

// Server-side league leaderboard (service key): members ranked by portfolio value.

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPA_SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY

export interface LeagueRow {
  username: string
  value: number
  isOwner: boolean
}
export interface LeagueBoard {
  found: boolean
  poolId?: string
  name?: string
  code?: string
  rows: LeagueRow[]
}

export async function getLeagueBoard(code: string): Promise<LeagueBoard> {
  if (!SUPA_URL || !SUPA_SECRET) return { found: false, rows: [] }
  const admin = createClient(SUPA_URL, SUPA_SECRET, { auth: { persistSession: false, autoRefreshToken: false } })

  try {
    const { data: pools } = await admin
      .from("pools")
      .select("id, name, invite_code, created_by")
      .eq("invite_code", code.toUpperCase())
      .limit(1)
    const pool = pools?.[0]
    if (!pool) return { found: false, rows: [] }

    const { data: members } = await admin.from("pool_members").select("user_id").eq("pool_id", pool.id)
    const userIds = [...new Set((members ?? []).map((m) => m.user_id))]
    if (userIds.length === 0) {
      return { found: true, poolId: pool.id, name: pool.name, code: pool.invite_code, rows: [] }
    }

    const [{ data: profiles }, { data: portfolios }] = await Promise.all([
      admin.from("profiles").select("id, username").in("id", userIds),
      admin.from("portfolios").select("id, user_id, cash_balance").in("user_id", userIds),
    ])
    const portfolioIds = (portfolios ?? []).map((p) => p.id)
    const { data: positions } = await admin
      .from("positions")
      .select("portfolio_id, symbol, quantity")
      .in("portfolio_id", portfolioIds.length ? portfolioIds : ["00000000-0000-0000-0000-000000000000"])

    const nameByUser = new Map((profiles ?? []).map((p) => [p.id, (p.username as string) || "Investor"]))
    const posByPortfolio = new Map<string, { symbol: string; quantity: number }[]>()
    const symbols = new Set<string>()
    for (const pos of positions ?? []) {
      const list = posByPortfolio.get(pos.portfolio_id) ?? []
      list.push({ symbol: pos.symbol, quantity: Number(pos.quantity) || 0 })
      posByPortfolio.set(pos.portfolio_id, list)
      symbols.add(pos.symbol)
    }
    const prices = await getQuotes([...symbols])

    const rows: LeagueRow[] = (portfolios ?? [])
      .map((pf) => {
        const held = posByPortfolio.get(pf.id) ?? []
        const invested = held.reduce((s, h) => s + h.quantity * (prices[h.symbol] ?? 0), 0)
        return {
          username: nameByUser.get(pf.user_id) ?? "Investor",
          value: (Number(pf.cash_balance) || 0) + invested,
          isOwner: pf.user_id === pool.created_by,
        }
      })
      .sort((a, b) => b.value - a.value)

    return { found: true, poolId: pool.id, name: pool.name, code: pool.invite_code, rows }
  } catch {
    return { found: false, rows: [] }
  }
}
