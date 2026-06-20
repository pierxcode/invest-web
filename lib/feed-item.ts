import type { FeedPost } from "./timeline"
import type { InvestorPost } from "./investor-feed"

// A unified feed entry: either a market-news/price post, or an investor tweet
// (root) with its replies threaded underneath. Type-only imports keep this
// module safe to import from client components.
export type FeedItem =
  | { kind: "news"; ts: number; post: FeedPost }
  | { kind: "investor"; ts: number; post: InvestorPost; replies: InvestorPost[] }
