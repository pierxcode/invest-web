import { NextResponse } from "next/server"

// AI-generated company summary, sentiment, timeline + upcoming catalysts for a
// stock page. Cached for a day per symbol so we only pay one model call per
// ticker per day.

export const revalidate = 86_400

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

interface TimelineEvent {
  date: string
  title: string
  detail: string
  kind: "milestone" | "product" | "earnings" | "market"
}
interface UpcomingEvent {
  when: string
  title: string
  detail: string
}
interface Insight {
  summary: string
  highlights: string[]
  upcoming: UpcomingEvent[]
  timeline: TimelineEvent[]
}

function fallback(symbol: string): Insight {
  return {
    summary: `${symbol} is one of the most actively traded names on Invest. A live AI overview loads here when configured — covering what the company does and how the stock has been trading.`,
    highlights: [
      "Among the most-watched tickers by Invest traders",
      "Highly liquid with broad analyst coverage",
      "Next scheduled earnings is the key near-term catalyst",
    ],
    upcoming: [
      {
        when: "Next quarter",
        title: "Quarterly earnings",
        detail: "The next scheduled results release is the key upcoming catalyst.",
      },
    ],
    timeline: [
      {
        date: "Recent",
        title: `${symbol} stays among the most-watched names`,
        detail: "Live milestones load when AI insight is configured.",
        kind: "market",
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

  const today = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
  const prompt = `Today is ${today}. You are writing a concise, factual overview for the ${symbol} stock page of "Invest", a stock simulator.

Use ONLY widely-reported, well-established facts about the company behind ticker ${symbol}. Do not invent specific numbers, prices, or exact dates you are unsure about — if unsure of a month, use a quarter or year. Neutral and educational; not financial advice.

Produce four things:

1) "summary": A brief, useful 2-3 sentence plain-English overview of what the company does and how its stock is generally regarded / has been trading recently.

2) "highlights": 3-4 short bullet points (max ~10 words each) on recent sentiment and notable things that recently happened or are expected — momentum, catalysts, risks. No fabricated figures.

3) "upcoming": 2-3 upcoming catalysts to watch (e.g. next earnings window, product cadence, sector events). Each: when (e.g. "Late Jul 2026" or "Next quarter"), title (<=6 words), detail (one sentence). Approximate windows only — do not fabricate exact dates.

4) "timeline": 5-6 genuinely significant events, weighted toward the MOST RECENT 12-18 months and ordered oldest-to-newest, ending as close to ${today} as your knowledge allows. Prefer 2025–${today} events; avoid anything older than ~2 years unless truly pivotal. Each: date (e.g. "Q3 2025" or "Jan 2026"), title (<=6 words), detail (one sentence), kind (one of: milestone, product, earnings, market).

Return ONLY valid minified JSON, no markdown:
{"summary":"","highlights":[""],"upcoming":[{"when":"","title":"","detail":""}],"timeline":[{"date":"","title":"","detail":"","kind":""}]}`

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
        max_tokens: 1800,
        messages: [{ role: "user", content: prompt }],
      }),
    })
    const data = await res.json()
    const text: string =
      (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const cleaned = text.replace(/```json|```/g, "").trim()
    const parsed = JSON.parse(cleaned) as Insight
    const out: Insight = {
      summary: typeof parsed.summary === "string" ? parsed.summary : fallback(symbol).summary,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 4) : [],
      upcoming: Array.isArray(parsed.upcoming) ? parsed.upcoming.slice(0, 4) : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline.slice(0, 6) : [],
    }
    if (out.timeline.length === 0 && out.upcoming.length === 0) throw new Error("empty")
    return NextResponse.json(out, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200" },
    })
  } catch {
    return NextResponse.json(fallback(symbol), {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" },
    })
  }
}
