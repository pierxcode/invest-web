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
  { title: "Today", body: "Live commentary is unavailable right now — the movers above still show what actually happened in the session.", tone: "neutral" },
]

async function generate(region: "us" | "eu"): Promise<Card[]> {
  const movers = await getMovers(region)
  const gainers = movers.gainers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")
  const losers = movers.losers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")

  if (!CLAUDE_KEY) {
    console.warn("[market-report] CLAUDE_API_KEY is not set — serving the fallback card")
    return FALLBACK
  }

  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const prompt = `You are writing "Today's Market Report" for a stock simulator used by COMPLETE BEGINNERS. Today is ${today}.

Top gainers: ${gainers || "(unavailable)"}
Top losers: ${losers || "(unavailable)"}

Write exactly four cards, in this order, with these exact titles:
1. "Today" — what moved in this session and why it matters.
2. "This week" — the shape of the week so far.
3. "This month" — the bigger trend over recent weeks.
4. "Looking ahead" — specific events worth watching next: earnings from large companies, central-bank meetings, inflation or jobs data. Name them.

HARD LIMIT: five sentences across all four cards combined. So most cards get one sentence; one card may get two. Be specific, not padded.

CRITICAL — write for someone who has never invested before:
- Plain, friendly English. NO jargon. Avoid "rotation", "macro", "basis points", "sentiment", "rally", "sell-off", "risk-on", "headwinds". If a term is unavoidable, explain it in the same sentence.
- Only the percentages listed above are known figures. For the week, month and what's ahead, describe direction and well-known scheduled events — never invent a specific number, date or result.
- tone is "up", "down" or "neutral". ticker is optional, and only a symbol from the movers above.

Return ONLY minified JSON: {"cards":[{"title":"","body":"","tone":"","ticker":""}]}`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CLAUDE_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-opus-5", max_tokens: 1200, messages: [{ role: "user", content: prompt }] }),
    })
    const data = await res.json()
    const text: string = (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as { cards?: Card[] }
    return Array.isArray(parsed.cards) && parsed.cards.length ? parsed.cards.slice(0, 4) : FALLBACK
  } catch (err) {
    console.error("[market-report] generation failed, serving fallback:", err)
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
