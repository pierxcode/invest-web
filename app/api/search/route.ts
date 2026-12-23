import { NextResponse } from "next/server"
import { searchTickers } from "@/lib/market/data"
import { COMPANIES } from "@/lib/companies"

// Ticker search by name or symbol over the stored ticker list (no API call per
// keystroke). Falls back to the curated company list until the list is synced.

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim()
  if (!q) return NextResponse.json({ results: [] })
  const results = await searchTickers(q, 8, COMPANIES)
  return NextResponse.json({ results })
}
