// AI market-events feed ("the timeline"). Grounded in REAL data only — recent
// per-company news headlines (rephrased into beginner-friendly posts by Claude)
// plus factual price-move events from the day's biggest movers. The whole feed
// is cached (unstable_cache) so the LLM runs a few times a day, not per request.

import { unstable_cache } from "next/cache"
import { getTickerNews, type NewsItem } from "./news"
import { getMovers } from "./market"
import { COMPANIES } from "./companies"

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""

export type FeedCategory = "Earnings" | "Product" | "Deal" | "Analyst" | "Market" | "Price move" | "News"

export interface FeedPost {
  id: string
  symbol: string
  name: string
  text: string
  category: FeedCategory
  tone: "up" | "down" | "neutral"
  ts: number
  sourceTitle?: string
  sourceUrl?: string
  movePct?: number | null
}

interface Candidate {
  symbol: string
  name: string
  title: string
  url: string
  ts: number
}

async function rephrase(cands: Candidate[]): Promise<FeedPost[]> {
  const list = cands.map((c, i) => `${i}. [${c.symbol}] ${c.title}`).join("\n")
  const prompt = `You are writing a friendly market-news feed for COMPLETE BEGINNERS. For each numbered headline below, write ONE short post (max ~24 words, 1 sentence) that explains what happened in plain English — no jargon, no invented numbers or facts beyond the headline. Classify each into a category (one of: Earnings, Product, Deal, Analyst, Market, News) and a tone (up, down, neutral) reflecting whether it sounds good, bad, or neutral for the company.

Headlines:
${list}

Return ONLY minified JSON: {"posts":[{"i":0,"text":"","category":"","tone":""}]}`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CLAUDE_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-opus-4-8", max_tokens: 2200, messages: [{ role: "user", content: prompt }] }),
    })
    const data = await res.json()
    const text: string = (data.content ?? []).find((b: { type?: string }) => b.type === "text")?.text ?? ""
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as {
      posts?: { i: number; text: string; category?: string; tone?: string }[]
    }
    const cats: FeedCategory[] = ["Earnings", "Product", "Deal", "Analyst", "Market", "News"]
    const out: FeedPost[] = []
    for (const p of parsed.posts ?? []) {
      const c = cands[p.i]
      if (!c || !p.text) continue
      const category = (cats.includes(p.category as FeedCategory) ? p.category : "News") as FeedCategory
      const tone = (["up", "down", "neutral"].includes(p.tone ?? "") ? p.tone : "neutral") as FeedPost["tone"]
      out.push({ id: `n${p.i}`, symbol: c.symbol, name: c.name, text: p.text, category, tone, ts: c.ts, sourceTitle: c.title, sourceUrl: c.url })
    }
    return out
  } catch {
    // Fall back to raw headlines so the feed still works without the LLM.
    return cands.map((c, i) => ({ id: `n${i}`, symbol: c.symbol, name: c.name, text: c.title, category: "News" as FeedCategory, tone: "neutral" as const, ts: c.ts, sourceTitle: c.title, sourceUrl: c.url }))
  }
}

function moverPost(m: { symbol: string; price: number | null; changePercent: number | null }, up: boolean, nameBy: Map<string, string>, i: number): FeedPost | null {
  if (m.changePercent == null) return null
  const name = nameBy.get(m.symbol) ?? m.symbol
  const verb = up ? (m.changePercent >= 5 ? "jumped" : "climbed") : m.changePercent <= -5 ? "tumbled" : "slipped"
  return {
    id: `m${up ? "g" : "l"}${i}`,
    symbol: m.symbol,
    name,
    text: `${name} (${m.symbol}) ${verb} ${Math.abs(m.changePercent).toFixed(1)}% today${m.price != null ? `, trading around $${m.price.toFixed(2)}` : ""}.`,
    category: "Price move",
    tone: up ? "up" : "down",
    ts: Date.now(),
    movePct: m.changePercent,
  }
}

async function buildTimeline(): Promise<FeedPost[]> {
  const universe = [...COMPANIES].sort((a, b) => b.cap - a.cap).slice(0, 30)
  const nameBy = new Map(COMPANIES.map((c) => [c.symbol, c.name]))

  const cutoff = Date.now() - 21 * 86400000
  const newsArrays = await Promise.all(
    universe.map((c) =>
      getTickerNews(c.symbol, 2)
        .then((items) => ({ sym: c.symbol, items }))
        .catch(() => ({ sym: c.symbol, items: [] as NewsItem[] }))
    )
  )

  let candidates: Candidate[] = []
  for (const { sym, items } of newsArrays) {
    for (const it of items) {
      const ts = Date.parse(it.published)
      if (!ts || ts < cutoff) continue
      candidates.push({ symbol: sym, name: nameBy.get(sym) ?? sym, title: it.title, url: it.url, ts })
    }
  }
  const seen = new Set<string>()
  candidates = candidates
    .filter((c) => {
      const k = c.title.toLowerCase().slice(0, 60)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 36)

  const [aiPosts, movers] = await Promise.all([
    candidates.length ? rephrase(candidates) : Promise.resolve([] as FeedPost[]),
    getMovers(),
  ])

  const movePosts = [
    ...movers.gainers.slice(0, 4).map((m, i) => moverPost(m, true, nameBy, i)),
    ...movers.losers.slice(0, 4).map((m, i) => moverPost(m, false, nameBy, i)),
  ].filter((p): p is FeedPost => p != null)

  return [...movePosts, ...aiPosts].sort((a, b) => b.ts - a.ts)
}

export const getTimeline = () =>
  unstable_cache(buildTimeline, ["timeline-v1"], { revalidate: 10800, tags: ["timeline"] })()
