import type { MetadataRoute } from "next"
import { COMPANIES } from "@/lib/companies"
import { COMPARISONS, compareSlug } from "@/lib/comparisons"
import { INDUSTRIES } from "@/lib/industries"
import { INVESTORS } from "@/lib/investors"
import { LESSONS } from "@/lib/lessons"

const BASE = "https://stocksimulator.io"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const out: MetadataRoute.Sitemap = []

  const staticPages: [string, number][] = [
    ["", 1],
    ["/market", 0.9],
    ["/feed", 0.85],
    ["/companies", 0.8],
    ["/leaderboard", 0.7],
    ["/learn", 0.8],
    ["/news", 0.7],
    ["/stock-market-simulator-for-universities", 0.8],
    ["/design", 0.3],
    ["/privacy", 0.2],
    ["/terms", 0.2],
    ["/support", 0.3],
  ]
  for (const [p, priority] of staticPages) {
    out.push({ url: BASE + p, lastModified: now, changeFrequency: "daily", priority })
  }
  for (const c of COMPANIES) {
    out.push({ url: `${BASE}/stocks/${c.symbol}`, lastModified: now, changeFrequency: "daily", priority: 0.9 })
    out.push({ url: `${BASE}/stocks/${c.symbol}/forecast`, lastModified: now, changeFrequency: "daily", priority: 0.8 })
    out.push({ url: `${BASE}/how-to-buy/${c.symbol}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 })
  }
  for (const c of COMPARISONS) {
    out.push({ url: `${BASE}/compare/${compareSlug(c.a, c.b)}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 })
  }
  for (const inv of INVESTORS) {
    out.push({ url: `${BASE}/investors/${inv.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.6 })
  }
  for (const i of INDUSTRIES) {
    out.push({ url: `${BASE}/market/sectors/${i.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.6 })
  }
  for (const l of LESSONS) {
    out.push({ url: `${BASE}/learn/${l.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.5 })
  }
  return out
}
