import { NextResponse } from "next/server"
import { getMovers } from "@/lib/market"

// AI "Today's Market Report" — short cards grounded in the day's movers.

export const revalidate = 3600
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

export async function GET(req: Request) {
  const region = new URL(req.url).searchParams.get("region") === "eu" ? "eu" : "us"
  const movers = await getMovers(region)
  const gainers = movers.gainers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")
  const losers = movers.losers.map((m) => `${m.symbol} ${m.changePercent != null ? m.changePercent.toFixed(1) + "%" : ""}`).join(", ")

  if (!CLAUDE_KEY) return NextResponse.json({ cards: FALLBACK })

  const prompt = `You are writing "Today's Market Report" for a stock simulator. Based on today's movers, write 3-4 short report cards.

Top gainers: ${gainers || "(unavailable)"}
Top losers: ${losers || "(unavailable)"}

Each card: title (<=7 words, punchy), body (1-2 plain-English sentences explaining the move or theme — don't invent specific figures beyond the % above), tone ("up" | "down" | "neutral"), and optionally ticker (a single symbol from the movers if the card is about one stock).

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
    const cards = Array.isArray(parsed.cards) ? parsed.cards.slice(0, 4) : FALLBACK
    return NextResponse.json({ cards })
  } catch {
    return NextResponse.json({ cards: FALLBACK })
  }
}
