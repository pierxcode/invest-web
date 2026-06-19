import { NextResponse } from "next/server"

// Portfolio-aware AI advisor. Mirrors the iOS app's Chat tab. Educational only,
// not financial advice. Uses the same Claude key as the rest of the app.

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

interface Msg {
  role: "user" | "assistant"
  content: string
}
interface PortfolioCtx {
  cash?: number
  totalValue?: number
  positions?: { symbol: string; quantity: number; averageCost: number }[]
}

function systemPrompt(p?: PortfolioCtx): string {
  let ctx = "The user has not started a portfolio yet."
  if (p && (p.positions?.length || p.cash != null)) {
    const holdings =
      p.positions && p.positions.length
        ? p.positions.map((h) => `${h.quantity}× ${h.symbol} (avg $${h.averageCost.toFixed(2)})`).join(", ")
        : "no open positions"
    ctx = `User's simulated portfolio — cash: €${Math.round(p.cash ?? 0).toLocaleString()}, total value: €${Math.round(
      p.totalValue ?? p.cash ?? 0
    ).toLocaleString()}, holdings: ${holdings}.`
  }
  return `You are the AI investing advisor inside "Invest", a risk-free stock market simulator where users trade with €1,000,000 in virtual cash.

${ctx}

Guidelines:
- Be warm, concise, and genuinely useful. Explain things in plain English.
- This is a SIMULATOR with virtual money — be encouraging about practising and learning.
- You can reference the user's holdings above and give educational analysis (diversification, risk, what to research) but make clear it is NOT financial advice.
- Never invent specific live prices or fabricate exact figures. If unsure, say so.
- Keep replies short — usually 2-5 sentences or a tight list. No long essays.`
}

export async function POST(req: Request) {
  // Pro-gated: the advisor burns model tokens per message, so it's disabled for
  // the public until payments are wired. Flip ADVISOR_PRO_ENABLED=true (and add
  // a per-user Pro check) to enable. This short-circuits BEFORE any model call.
  if (process.env.ADVISOR_PRO_ENABLED !== "true") {
    return NextResponse.json(
      { reply: "The AI advisor is a Pro feature. Upgrade to Pro to chat with an AI analyst about your portfolio.", pro: true },
      { status: 200 }
    )
  }

  if (!CLAUDE_KEY) {
    return NextResponse.json(
      { reply: "The AI advisor isn't configured yet. Add a Claude API key to enable it." },
      { status: 200 }
    )
  }

  let body: { messages?: Msg[]; portfolio?: PortfolioCtx }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ reply: "Sorry, I couldn't read that." }, { status: 200 })
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
  if (messages.length === 0) {
    return NextResponse.json({ reply: "Ask me anything about your portfolio or the markets." })
  }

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
        max_tokens: 800,
        system: systemPrompt(body.portfolio),
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    })
    const data = await res.json()
    const reply: string =
      (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ??
      "I couldn't generate a response just now — try again."
    return NextResponse.json({ reply })
  } catch {
    return NextResponse.json({ reply: "I'm having trouble connecting right now. Please try again." }, { status: 200 })
  }
}
