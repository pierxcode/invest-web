// Pulls hot posts from relevant investing subreddits (public JSON, no auth).

export interface RedditPost {
  id: string
  title: string
  subreddit: string
  score: number
  comments: number
  url: string
  thumb?: string
  flair?: string
  created: number
}

const SUBS = ["stocks", "investing", "wallstreetbets", "StockMarket"]

interface RawChild {
  data: {
    id: string
    title: string
    subreddit: string
    score: number
    num_comments: number
    permalink: string
    stickied?: boolean
    thumbnail?: string
    link_flair_text?: string
    created_utc: number
  }
}

async function fetchSub(sub: string): Promise<RedditPost[]> {
  try {
    const r = await fetch(`https://www.reddit.com/r/${sub}/hot.json?limit=12&raw_json=1`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "application/json",
      },
      next: { revalidate: 600 },
    })
    if (!r.ok) return []
    const j = (await r.json()) as { data?: { children?: RawChild[] } }
    return (j.data?.children ?? [])
      .map((c) => c.data)
      .filter((d) => !d.stickied)
      .map((d) => ({
        id: d.id,
        title: d.title,
        subreddit: d.subreddit,
        score: d.score,
        comments: d.num_comments,
        url: `https://www.reddit.com${d.permalink}`,
        thumb: d.thumbnail && d.thumbnail.startsWith("http") ? d.thumbnail : undefined,
        flair: d.link_flair_text || undefined,
        created: d.created_utc * 1000,
      }))
  } catch {
    return []
  }
}

export async function getRedditFeed(): Promise<RedditPost[]> {
  const all = (await Promise.all(SUBS.map(fetchSub))).flat()
  const seen = new Set<string>()
  const deduped = all.filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
  return deduped.sort((a, b) => b.score - a.score).slice(0, 30)
}

export function redditTimeAgo(ms: number): string {
  const diff = Date.now() - ms
  const h = Math.floor(diff / 3_600_000)
  if (h < 1) return `${Math.max(1, Math.floor(diff / 60_000))}m ago`
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
