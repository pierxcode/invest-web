import { NextResponse } from "next/server"
import { buildPortfolioSeries } from "@/lib/portfolio-series"

interface ReqPosition {
  symbol: string
  quantity: number
}

export async function POST(req: Request) {
  let body: { positions?: ReqPosition[]; cash?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ series: [] })
  }
  const positions = (body.positions ?? []).filter((p) => p.symbol && p.quantity > 0)
  const cash = typeof body.cash === "number" ? body.cash : 0
  const series = await buildPortfolioSeries(positions, cash)
  return NextResponse.json({ series })
}
