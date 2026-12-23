import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getPriceMap } from "@/lib/market/data"

// Global leaderboard computed from real accounts: each user's value is
// cash + Σ quantity × live price. Uses the service key (server-only).

export const revalidate = 60

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPA_SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY

export async function GET() {
  if (!SUPA_URL || !SUPA_SECRET) return NextResponse.json({ rows: [] })
  const admin = createClient(SUPA_URL, SUPA_SECRET, { auth: { persistSession: false, autoRefreshToken: false } })

  try {
    const [{ data: profiles }, { data: portfolios }, { data: positions }] = await Promise.all([
      admin.from("profiles").select("id, username"),
      admin.from("portfolios").select("id, user_id, cash_balance"),
      admin.from("positions").select("portfolio_id, symbol, quantity"),
    ])

    const nameByUser = new Map((profiles ?? []).map((p) => [p.id, (p.username as string) || "Investor"]))
    const posByPortfolio = new Map<string, { symbol: string; quantity: number }[]>()
    const symbols = new Set<string>()
    for (const pos of positions ?? []) {
      const list = posByPortfolio.get(pos.portfolio_id) ?? []
      list.push({ symbol: pos.symbol, quantity: Number(pos.quantity) || 0 })
      posByPortfolio.set(pos.portfolio_id, list)
      symbols.add(pos.symbol)
    }

    const prices = await getPriceMap([...symbols])

    const rows = (portfolios ?? [])
      .map((pf) => {
        const held = posByPortfolio.get(pf.id) ?? []
        const invested = held.reduce((s, h) => s + h.quantity * (prices[h.symbol] ?? 0), 0)
        return { username: nameByUser.get(pf.user_id) ?? "Investor", value: (Number(pf.cash_balance) || 0) + invested }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 50)

    return NextResponse.json({ rows })
  } catch {
    return NextResponse.json({ rows: [] })
  }
}
