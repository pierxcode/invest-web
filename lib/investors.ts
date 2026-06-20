// Three fictional AI investors with distinct, long-term strategies. Their
// personas ground the daily feed tweets, and their holdings + journal power the
// public profile pages. Educational characters for a simulator — not real
// people and not financial advice.

export interface Holding {
  symbol: string
  thesis: string
}

export interface JournalEntry {
  daysAgo: number
  action: "Bought" | "Added" | "Trimmed" | "Sold" | "Holding"
  symbol?: string
  note: string
}

export interface Investor {
  slug: string
  name: string
  handle: string
  style: string // short "division" / strategy label
  color: string // avatar background (hex)
  bio: string
  thesis: string
  strategy: string[]
  holdings: Holding[]
  journal: JournalEntry[]
}

export const INVESTORS: Investor[] = [
  {
    slug: "vera-lang",
    name: "Vera Lang",
    handle: "veralong",
    style: "Long-term value",
    color: "#2ed3a0",
    bio: "Buying wonderful businesses at fair prices and holding for decades. Moats, cash flows, patience.",
    thesis:
      "Great companies compound for years, so the hard part isn't picking them — it's holding on through the noise. I look for durable advantages (brands, networks, switching costs), owners who think long-term, and a price that leaves room for error. Then I do as little as possible.",
    strategy: [
      "Quality first — durable moats over hot stories",
      "10-year holding horizon; ignore daily swings",
      "Reinvest dividends and let compounding work",
      "Buy more when great companies go on sale",
    ],
    holdings: [
      { symbol: "AAPL", thesis: "An ecosystem people rarely leave — pricing power and a growing services business." },
      { symbol: "MSFT", thesis: "Software that businesses can't run without, plus a cloud platform compounding for years." },
      { symbol: "COST", thesis: "Membership model and scale create a low-price moat rivals can't easily copy." },
      { symbol: "V", thesis: "A toll booth on the shift from cash to digital payments — high margins, light assets." },
      { symbol: "KO", thesis: "A century-old brand and distribution network that keeps paying a rising dividend." },
      { symbol: "JPM", thesis: "The best-run big bank — I want the fortress balance sheet, not the fragile high-flyer." },
    ],
    journal: [
      { daysAgo: 2, action: "Added", symbol: "KO", note: "Boring is beautiful. Topped up while everyone chased AI headlines." },
      { daysAgo: 9, action: "Holding", symbol: "AAPL", note: "Down a bit this month — doesn't change a 10-year thesis. Doing nothing." },
      { daysAgo: 18, action: "Bought", symbol: "COST", note: "Started a position. Membership renewals are the closest thing to a subscription a retailer can have." },
      { daysAgo: 27, action: "Trimmed", symbol: "V", note: "Not selling the moat — just rebalancing after a strong run so no single name dominates." },
      { daysAgo: 41, action: "Holding", symbol: "MSFT", note: "Earnings looked fine. The cloud story is still early. Patience." },
      { daysAgo: 60, action: "Bought", symbol: "JPM", note: "Opened a position on fear. I want the strongest bank when others look wobbly." },
    ],
  },
  {
    slug: "max-rivera",
    name: "Max Rivera",
    handle: "maxmomentum",
    style: "Growth & momentum",
    color: "#7aa2ff",
    bio: "Backing the companies building the future. Ride the winners, cut the laggards, stay early.",
    thesis:
      "The biggest returns come from owning the leaders of big technology shifts before everyone agrees they've won. I want fast revenue growth, expanding markets, and products customers love. I add to strength and sell when the growth story breaks — not when the price wobbles.",
    strategy: [
      "Own the leaders of secular trends (AI, cloud, data)",
      "Revenue growth and product love over current profits",
      "Add to winners; cut when the thesis breaks",
      "Accept volatility as the price of big upside",
    ],
    holdings: [
      { symbol: "NVDA", thesis: "The picks-and-shovels of the AI boom — everyone training models buys its chips." },
      { symbol: "META", thesis: "Massive reach plus AI turning attention into ad dollars more efficiently every quarter." },
      { symbol: "TSLA", thesis: "Not just a carmaker — an energy, robotics and autonomy option I'm happy to hold." },
      { symbol: "AMD", thesis: "The credible second source in AI and data-center chips, taking share." },
      { symbol: "PLTR", thesis: "Becoming the software layer companies use to actually deploy AI." },
      { symbol: "CRWD", thesis: "Security spending keeps rising and it's winning the platform war." },
    ],
    journal: [
      { daysAgo: 1, action: "Added", symbol: "NVDA", note: "Strength begets strength. Added on the breakout — demand isn't slowing yet." },
      { daysAgo: 6, action: "Bought", symbol: "PLTR", note: "Started a position. The commercial business is finally inflecting." },
      { daysAgo: 14, action: "Trimmed", symbol: "TSLA", note: "Took some profit after a sharp run. Still my long-term option on robotics." },
      { daysAgo: 22, action: "Added", symbol: "META", note: "Ad growth + AI efficiency is a powerful combo. Sized up." },
      { daysAgo: 33, action: "Sold", symbol: "AMD", note: "Trimmed half — wanted to concentrate in the clearest AI winner. Still hold some." },
      { daysAgo: 49, action: "Bought", symbol: "CRWD", note: "New position. Security is the budget line that never gets cut." },
    ],
  },
  {
    slug: "nadia-okonkwo",
    name: "Nadia Okonkwo",
    handle: "nadiacontra",
    style: "Contrarian income",
    color: "#f5b14c",
    bio: "Buying what others fear and getting paid to wait. Value, dividends, and a margin of safety.",
    thesis:
      "Crowds overreact. When a solid company gets dumped on bad headlines, the dividend keeps paying while sentiment recovers. I look for cheap valuations, durable cash flows, and a yield that pays me to be patient — then I wait for the mood to turn.",
    strategy: [
      "Buy quality when it's out of favor",
      "Demand a margin of safety on valuation",
      "Get paid to wait via reliable dividends",
      "Sell into euphoria, buy into fear",
    ],
    holdings: [
      { symbol: "XOM", thesis: "Cheap, cash-generative, and paying me a healthy dividend while energy is unloved." },
      { symbol: "PFE", thesis: "Beaten down post-pandemic, but a deep pipeline and a fat yield I'm paid to hold." },
      { symbol: "JNJ", thesis: "Defensive healthcare that holds up when markets get scary — and keeps raising the dividend." },
      { symbol: "T", thesis: "Hated, but the cash flow covers the dividend and expectations are on the floor." },
      { symbol: "KO", thesis: "A dividend aristocrat I'll happily own through any storm." },
      { symbol: "CVX", thesis: "A disciplined balance sheet and a yield that pays me through the energy cycle." },
    ],
    journal: [
      { daysAgo: 3, action: "Bought", symbol: "PFE", note: "Everyone hates it, the yield is fat, expectations are zero. My kind of setup." },
      { daysAgo: 11, action: "Added", symbol: "XOM", note: "Energy sold off on fear. Added — I'm paid to wait for the mood to turn." },
      { daysAgo: 20, action: "Holding", symbol: "JNJ", note: "Quiet quarter, dividend raised again. Exactly why I own it. Doing nothing." },
      { daysAgo: 30, action: "Trimmed", symbol: "KO", note: "Got a little too loved and too expensive. Took a small profit." },
      { daysAgo: 44, action: "Bought", symbol: "T", note: "Contrarian starter position. The cash flow covers the payout; sentiment can only improve." },
      { daysAgo: 58, action: "Added", symbol: "CVX", note: "Topped up on weakness. Discipline plus a dividend is how I sleep at night." },
    ],
  },
]

export function getInvestor(slug: string): Investor | undefined {
  return INVESTORS.find((i) => i.slug === slug)
}
export function investorByHandle(handle: string): Investor | undefined {
  return INVESTORS.find((i) => i.handle === handle)
}
