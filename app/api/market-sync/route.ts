import { NextRequest, NextResponse } from "next/server"
import { syncMarketData } from "@/lib/market/run"

// Runs one budgeted step of the market-data sync (see lib/market/sync.ts).
// Each call spends at most four Massive API calls, so it is safe to hit once a
// minute; the response says whether there is more to do (`idle: false`).
//
// Gated by CRON_SECRET, like the other scheduled routes. Called by the GitHub
// Actions workflow (.github/workflows/market-sync.yml) and, as a daily
// backstop, by the Vercel cron through /api/refresh-portfolios.

export const maxDuration = 60
export const dynamic = "force-dynamic"

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return process.env.NODE_ENV !== "production"
  return req.headers.get("authorization") === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const report = await syncMarketData(new URL(req.url).searchParams.get("force") === "1")
    return NextResponse.json(report)
  } catch (err) {
    console.error("[market-sync]", err)
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
