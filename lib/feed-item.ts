import type { FeedPost } from "./timeline"
import type { InvestorPost, NewsComment } from "./investor-feed"

// A unified feed entry: either a market-news/price post (with investor likes +
// comments), or an investor tweet (root) with its replies + likes. Type-only
// imports keep this module safe to import from client components.
export type FeedItem =
  | { kind: "news"; ts: number; post: FeedPost; likers: string[]; comments: NewsComment[] }
  | { kind: "investor"; ts: number; post: InvestorPost; replies: InvestorPost[]; likers: string[] }
