export interface Lesson {
  slug: string
  title: string
  minutes: number
  level: "Beginner" | "Intermediate"
  summary: string
  sections: { heading: string; body: string }[]
}

export const LESSONS: Lesson[] = [
  {
    slug: "what-is-a-stock",
    title: "What is a stock?",
    minutes: 4,
    level: "Beginner",
    summary: "Ownership, shares, and why prices move — in plain English.",
    sections: [
      {
        heading: "A share of a business",
        body: "A stock is a small slice of ownership in a company. Buy one share of Apple and you own a (tiny) piece of Apple — its products, its profits, and its future. Companies sell shares to raise money; investors buy them hoping the business grows in value.",
      },
      {
        heading: "Why prices move",
        body: "A stock's price is simply what buyers and sellers agree on right now. When more people want to buy than sell, the price rises; when more want to sell, it falls. Expectations about future profits — earnings, products, the economy — drive most of that demand.",
      },
      {
        heading: "How you make (or lose) money",
        body: "Two ways: the price goes up and you sell for more than you paid (capital gains), or the company pays out part of its profit to shareholders (dividends). Prices also fall, so investing always carries risk — which is exactly why practising with virtual cash first is smart.",
      },
    ],
  },
  {
    slug: "reading-a-chart",
    title: "Reading a stock chart",
    minutes: 5,
    level: "Beginner",
    summary: "Lines, candles, trends, and timeframes without the jargon.",
    sections: [
      {
        heading: "The line chart",
        body: "The simplest chart plots price over time. Up and to the right is good for owners. Switch timeframes (1D, 1M, 1Y) to zoom from today's wiggles out to the long-term trend — a stock can be down today but up massively over a year.",
      },
      {
        heading: "Trends matter more than ticks",
        body: "Don't fixate on every move. Zoom out. Is the stock making higher highs and higher lows over months? That's an uptrend. A single red day inside a strong uptrend is noise, not a signal.",
      },
      {
        heading: "Volume and context",
        body: "Big moves on big volume mean conviction. Always pair a chart with context — earnings dates, news, the broader market. The chart tells you what happened; the news tells you why.",
      },
    ],
  },
  {
    slug: "building-a-portfolio",
    title: "Building a portfolio",
    minutes: 6,
    level: "Intermediate",
    summary: "Diversification, position sizing, and managing risk.",
    sections: [
      {
        heading: "Don't put it all in one stock",
        body: "Diversification means spreading your money across several companies and sectors. If one holding drops, others can cushion the blow. A concentrated bet can win big — but it can also wipe out a chunk of your portfolio overnight.",
      },
      {
        heading: "Position sizing",
        body: "Decide in advance how much of your portfolio any single stock can be — say 5–10%. This keeps any one mistake survivable. With €1M of virtual cash, that's €50k–€100k per name as a starting rule of thumb.",
      },
      {
        heading: "Have a plan",
        body: "Before you buy, know why you're buying and what would make you sell — both for a gain and for a loss. Investing without an exit plan is how small losses become big ones.",
      },
    ],
  },
  {
    slug: "earnings-and-financials",
    title: "Earnings & financials",
    minutes: 6,
    level: "Intermediate",
    summary: "Revenue, EPS, P/E — what the numbers actually mean.",
    sections: [
      {
        heading: "Revenue and earnings",
        body: "Revenue is the total money a company brings in. Earnings (net income) is what's left after costs. EPS — earnings per share — divides that profit across all shares, so you can compare companies of different sizes.",
      },
      {
        heading: "The P/E ratio",
        body: "Price-to-earnings divides the share price by EPS. It's roughly how many years of current profit you're paying for. A high P/E means investors expect fast growth; a low one can signal value — or trouble. Always compare P/E within the same industry.",
      },
      {
        heading: "Earnings season",
        body: "Every quarter, companies report results. Beats and misses versus expectations can move a stock sharply. On each stock page you'll find revenue and EPS history — watch how the bars trend over time.",
      },
    ],
  },
  {
    slug: "risk-and-emotions",
    title: "Risk & emotions",
    minutes: 4,
    level: "Beginner",
    summary: "The hardest part of investing is managing yourself.",
    sections: [
      {
        heading: "Fear and greed",
        body: "Markets are driven by emotion as much as logic. Greed makes people chase tops; fear makes them sell bottoms. The investors who do well are usually the ones who stay calm when everyone else isn't.",
      },
      {
        heading: "Time in the market",
        body: "Trying to perfectly time buys and sells is extremely hard, even for pros. Historically, staying invested through ups and downs has rewarded patient investors more than jumping in and out.",
      },
      {
        heading: "Practice makes calm",
        body: "This is the whole point of a simulator: make your beginner mistakes with virtual cash. Feel what a 20% drop does to your gut — before any real money is on the line.",
      },
    ],
  },
  {
    slug: "how-to-trade-on-invest",
    title: "How to trade on Invest",
    minutes: 3,
    level: "Beginner",
    summary: "From €1M to your first position in under a minute.",
    sections: [
      {
        heading: "Get your virtual cash",
        body: "Start the quick onboarding and you'll receive €1,000,000 in virtual cash instantly — no deposit, no risk.",
      },
      {
        heading: "Find and buy a stock",
        body: "Browse the market or open any stock page. Set a quantity in the buy panel and hit Buy at the real market price. It lands in your portfolio immediately.",
      },
      {
        heading: "Track and compete",
        body: "Watch your total value and performance chart on the portfolio page, then climb the global leaderboard as your picks play out.",
      },
    ],
  },
]

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug)
}
