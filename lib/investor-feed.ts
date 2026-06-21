// Daily activity from the three AI investors: their own tweets (with replies to
// each other) PLUS engagement on the market-news feed — they like posts they
// find interesting, comment on them, and reply to each other's comments. One
// cached Claude call per day, grounded in their personas + the day's news.

import { unstable_cache } from "next/cache"
import { getMovers } from "./market"
import { INVESTORS, getInvestor } from "./investors"

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

export interface InvestorPost {
  id: string
  investor: string // slug
  text: string
  symbol?: string
  replyTo?: string
  ts: number
}

export interface NewsComment {
  id: string
  investor: string // slug
  postId: string // the news post being commented on
  text: string
  replyTo?: string // another comment id (investor replying to a comment)
  ts: number
}

export interface Engagement {
  tweets: InvestorPost[]
  comments: NewsComment[]
}

export interface NewsBrief {
  id: string
  symbol: string
  text: string
}

const SLUGS = new Set(INVESTORS.map((i) => i.slug))

function fallback(news: NewsBrief[], baseTs: number): Engagement {
  const tweets: InvestorPost[] = [
    { id: "f0", investor: "vera-lang", text: "Another noisy day. I'm not touching anything — good companies grow whether or not today is exciting. Doing nothing is a plan too. $KO", symbol: "KO", ts: baseTs - 3 * 3600000 },
    { id: "f1", investor: "max-rivera", text: "The AI names are strong again. When a winner keeps winning, I buy more — simple as that. $NVDA", symbol: "NVDA", ts: baseTs - 2 * 3600000 },
    { id: "f2", investor: "nadia-okonkwo", text: "Everyone's piling into the same five stocks. I'd rather get paid a nice dividend to wait in the boring corners. $XOM", symbol: "XOM", ts: baseTs - 1 * 3600000 },
    { id: "f3", investor: "vera-lang", text: "Careful Max — 'it keeps going up' works right until it doesn't. Price still matters.", replyTo: "f1", ts: baseTs - 90 * 60000 },
    { id: "f4", investor: "max-rivera", text: "And it works for years before it doesn't, Vera 😄 I'll take the ride and manage the risk.", replyTo: "f3", ts: baseTs - 80 * 60000 },
  ]
  const comments: NewsComment[] = news.slice(0, 2).map((n, i) => ({
    id: `fc${i}`,
    investor: i === 0 ? "max-rivera" : "nadia-okonkwo",
    postId: n.id,
    text: i === 0 ? "Love seeing this — exactly the kind of momentum I look for." : "Interesting, but I'd want it cheaper before I'd touch it.",
    ts: baseTs - (30 - i * 5) * 60000,
  }))
  return { tweets, comments }
}

async function generate(news: NewsBrief[], baseTs: number): Promise<Engagement> {
  if (!CLAUDE_KEY) return fallback(news, baseTs)

  let context = ""
  try {
    const m = await getMovers()
    const g = m.gainers.slice(0, 4).map((x) => `${x.symbol} ${x.changePercent?.toFixed(1)}%`).join(", ")
    const l = m.losers.slice(0, 4).map((x) => `${x.symbol} ${x.changePercent?.toFixed(1)}%`).join(", ")
    context = `Today's notable movers — up: ${g || "n/a"}; down: ${l || "n/a"}.`
  } catch {
    /* optional */
  }

  const personas = INVESTORS.map(
    (i) => `- ${i.name} (slug: ${i.slug}, @${i.handle}) — ${i.style}. Holds: ${i.holdings.map((h) => h.symbol).join(", ")}.\n    Strategy: ${i.bio}\n    Personality: ${i.personality}`
  ).join("\n")

  const newsList = news.slice(0, 12).map((n, i) => `${i}. [${n.symbol}] ${n.text}`).join("\n")

  const prompt = `Three fictional AI investors run public portfolios on a stock SIMULATOR and behave like users on Twitter. Write today's activity.

Investors:
${personas}

${context}

Today's news posts in the feed (reference by number):
${newsList}

Produce:
1) TWEETS: each investor posts 1-2 standalone tweets in their own personality + strategy, then 2-3 REPLIES debating each other in character.
2) COMMENTS: each investor comments on 1-3 of the NEWS posts above that they find interesting (reference the post number). Include 1-3 cases where one investor REPLIES to another investor's comment, so it feels like a conversation.

CRITICAL — for COMPLETE BEGINNERS who have never invested:
- Plain, friendly English a 15-year-old understands. NO jargon (no "valuation", "multiple", "secular", "conviction"). Explain any idea in the same breath.
- Stay in character; let personalities clearly differ. No made-up numbers beyond the movers given. Each item <= 220 characters. Use a $ prefix for tickers.

Return ONLY minified JSON:
{"tweets":[{"investor":"<slug>","text":"...","symbol":"TICKER or empty","replyTo":<tweet index in this array or -1>}],"comments":[{"investor":"<slug>","news":<news post number>,"text":"...","replyTo":<comment index in this array or -1>}]}`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CLAUDE_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-opus-4-8", max_tokens: 2600, messages: [{ role: "user", content: prompt }] }),
    })
    const data = await res.json()
    const text: string = (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as {
      tweets?: { investor: string; text: string; symbol?: string; replyTo?: number }[]
      comments?: { investor: string; news: number; text: string; replyTo?: number }[]
    }
    const rawT = parsed.tweets ?? []
    const rawC = parsed.comments ?? []
    if (!rawT.length && !rawC.length) return fallback(news, baseTs)

    const tIds = rawT.map((_, i) => `t${i}`)
    const tweets: InvestorPost[] = rawT.map((p, i) => {
      const investor = SLUGS.has(p.investor) ? p.investor : INVESTORS[i % INVESTORS.length].slug
      const sym = (p.symbol || "").toUpperCase().replace(/[^A-Z.]/g, "") || undefined
      return {
        id: tIds[i],
        investor,
        text: p.text,
        symbol: sym,
        replyTo: typeof p.replyTo === "number" && p.replyTo >= 0 && p.replyTo < rawT.length && p.replyTo !== i ? tIds[p.replyTo] : undefined,
        ts: baseTs - (rawT.length - i) * 24 * 60000,
      }
    })

    const cIds = rawC.map((_, i) => `c${i}`)
    const comments: NewsComment[] = []
    rawC.forEach((c, i) => {
      const n = news[c.news]
      if (!n || !c.text) return
      const investor = SLUGS.has(c.investor) ? c.investor : INVESTORS[i % INVESTORS.length].slug
      comments.push({
        id: cIds[i],
        investor,
        postId: n.id,
        text: c.text,
        replyTo: typeof c.replyTo === "number" && c.replyTo >= 0 && c.replyTo < rawC.length && c.replyTo !== i ? cIds[c.replyTo] : undefined,
        ts: baseTs - (rawC.length - i) * 18 * 60000,
      })
    })

    return { tweets, comments }
  } catch {
    return fallback(news, baseTs)
  }
}

export const getInvestorEngagement = (news: NewsBrief[], now: number): Promise<Engagement> => {
  const dayBucket = Math.floor(now / 86_400_000)
  const newsKey = news.slice(0, 14).map((n) => n.id).join(",")
  return unstable_cache(() => generate(news, now), ["investor-eng-v1", String(dayBucket), newsKey], { revalidate: 43200, tags: ["investor-feed"] })()
}

// Which investors "like" a given news post: those who hold the stock, plus any
// who commented on it. Deterministic, grounded — no extra LLM cost.
export function likersForNews(symbol: string, commenterSlugs: string[]): string[] {
  const holders = INVESTORS.filter((i) => i.holdings.some((h) => h.symbol === symbol)).map((i) => i.slug)
  return Array.from(new Set([...holders, ...commenterSlugs]))
}

// Other investors "like" each other's tweets.
export function likersForTweet(authorSlug: string): string[] {
  return INVESTORS.filter((i) => i.slug !== authorSlug).map((i) => i.slug)
}

export { getInvestor }
