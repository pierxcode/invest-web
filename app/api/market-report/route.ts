import { NextResponse } from "next/server"
import { unstable_cache } from "next/cache"
import { getMovers } from "@/lib/market"

// AI "Today's Market Report" — short cards grounded in the day's movers.
// The expensive Claude generation is wrapped in unstable_cache so the report is
// produced at most a few times a day per region and REUSED across every market
// page load. (Reading the query string makes the route itself dynamic, so the
// data cache — not route revalidate — is what actually dedupes the LLM calls.)

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

interface Card {
  title: string
  body: string
  tone: "up" | "down" | "neutral"
  ticker?: string
}

const FALLBACK: Card[] = [
  { title: "Markets in focus", body: "Investors are weighing earnings and macro data as the session unfolds.", tone: "neutral" },
]

async function generate(region: "us" | "eu"): Promise<Card[]> {
  const movers = await getMovers(region)
  const gainers = movers.gainers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")
  const losers = movers.losers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")

  if (!CLAUDE_KEY) return FALLBACK

  const prompt = `You are writing "Today's Market Report" for a stock simulator used by COMPLETE BEGINNERS. Based on today's movers, write 3-4 short report cards.

Top gainers: ${gainers || "(unavailable)"}
Top losers: ${losers || "(unavailable)"}

CRITICAL — write for someone who has never invested before:
- Plain, friendly English. NO financial jargon. Avoid words like "rotation", "macro", "basis points", "sentiment", "rally", "sell-off", "risk-on", "headwinds". If you must use a term, explain it in the same sentence.
- Explain WHY something matters in simple terms a 15-year-old would understand.
- Each card: title (<=7 words, clear), body (1-2 simple sentences — don't invent specific figures beyond the % above), tone ("up" | "down" | "neutral"), and optionally ticker (a single symbol from the movers if the card is about one stock).

Return ONLY minified JSON: {"cards":[{"title":"","body":"","tone":"","ticker":""}]}`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CLAUDE_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-opus-4-8", max_tokens: 900, messages: [{ role: "user", content: prompt }] }),
    })
    const data = await res.json()
    const text: string = (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as { cards?: Card[] }
    return Array.isArray(parsed.cards) && parsed.cards.length ? parsed.cards.slice(0, 4) : FALLBACK
  } catch {
    return FALLBACK
  }
}

// Generated once, then reused for ~6h per region (refreshes a few times a day).
const cachedReport = (region: "us" | "eu") =>
  unstable_cache(() => generate(region), ["market-report", region], { revalidate: 21600, tags: ["market-report"] })()

export async function GET(req: Request) {
  const region = new URL(req.url).searchParams.get("region") === "eu" ? "eu" : "us"
  const cards = await cachedReport(region)
  return NextResponse.json({ cards })
}
