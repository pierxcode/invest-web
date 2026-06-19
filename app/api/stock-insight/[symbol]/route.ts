import { NextResponse } from "next/server"

// AI-generated company timeline + upcoming catalysts for a stock page.
// Cached for a day per symbol so we only pay one model call per ticker per day.

export const revalidate = 86_400

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

interface TimelineEvent {
  date: string // e.g. "Apr 2024" or "Q3 2025"
  title: string
  detail: string
  kind: "milestone" | "product" | "earnings" | "market"
}
interface UpcomingEvent {
  when: string // e.g. "Late Jul 2026"
  title: string
  detail: string
}
interface Insight {
  timeline: TimelineEvent[]
  upcoming: UpcomingEvent[]
}

function fallback(symbol: string): Insight {
  return {
    timeline: [
      {
        date: "Recent",
        title: `${symbol} stays among the most-watched names`,
        detail:
          "Live milestones load when AI insight is configured. Until then, this is a placeholder overview.",
        kind: "market",
      },
    ],
    upcoming: [
      {
        when: "Next quarter",
        title: "Quarterly earnings",
        detail: "The next scheduled results release is the key upcoming catalyst.",
      },
    ],
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol: raw } = await params
  const symbol = raw.toUpperCase().slice(0, 6)

  if (!CLAUDE_KEY) {
    return NextResponse.json(fallback(symbol), {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200" },
    })
  }

  const prompt = `You are writing a concise, factual overview for the ${symbol} stock page of "Invest", a stock simulator.

Produce two lists using ONLY widely-reported, well-established facts about the company behind ticker ${symbol}. Do not invent specific numbers, prices, or dates you are unsure about. If you don't know the exact month, use a quarter or year. Keep it neutral and educational — this is not financial advice.

1) "timeline": 5-6 genuinely significant events in the company's recent history (last ~3 years) — major product launches, milestones, notable market-moving moments, or standout earnings. Each: date (e.g. "Q2 2024" or "Mar 2024"), title (<=6 words), detail (one sentence), kind (one of: milestone, product, earnings, market).

2) "upcoming": 2-3 generic upcoming catalysts to watch (e.g. next earnings window, typical product cadence, sector events). Each: when (e.g. "Late Jul 2026" or "Next quarter"), title (<=6 words), detail (one sentence). Do NOT fabricate exact dates — keep windows approximate.

Return ONLY valid minified JSON, no markdown:
{"timeline":[{"date":"","title":"","detail":"","kind":""}],"upcoming":[{"when":"","title":"","detail":""}]}`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": CLAUDE_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-opus-4-8",
        max_tokens: 1400,
        messages: [{ role: "user", content: prompt }],
      }),
    })
    const data = await res.json()
    const text: string =
      (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const cleaned = text.replace(/```json|```/g, "").trim()
    const parsed = JSON.parse(cleaned) as Insight
    const out: Insight = {
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline.slice(0, 6) : [],
      upcoming: Array.isArray(parsed.upcoming) ? parsed.upcoming.slice(0, 3) : [],
    }
    if (out.timeline.length === 0) throw new Error("empty")
    return NextResponse.json(out, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200" },
    })
  } catch {
    return NextResponse.json(fallback(symbol), {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" },
    })
  }
}
