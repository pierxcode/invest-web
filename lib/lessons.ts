export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface Lesson {
  slug: string
  title: string
  subtitle: string
  emoji: string
  level: "Beginner" | "Intermediate" | "Advanced"
  body: string
  quiz: QuizQuestion
}

export interface Track {
  title: string
  level: "Beginner" | "Intermediate" | "Advanced"
  lessons: Lesson[]
}

export const TRACKS: Track[] = [
  {
    title: "The Basics",
    level: "Beginner",
    lessons: [
      {
        slug: "compound-interest",
        title: "The Power of Compound Interest",
        subtitle: "Why starting early beats investing more later",
        emoji: "📈",
        level: "Beginner",
        body: "Compound interest means earning returns on your returns — not just on your original investment. If you invest $200/month at a 10% annual return (the S&P 500 historic average), after 20 years you'd have invested $48,000 but your total would exceed $150,000. The interest earned is reinvested, generating its own interest. Einstein reportedly called it the 'eighth wonder of the world'. Starting 10 years earlier can double your final portfolio, even with the same monthly contribution.",
        quiz: {
          question: "What makes compound interest so powerful over time?",
          options: [
            "You get a guaranteed fixed return",
            "Your returns generate their own returns, exponentially",
            "You pay less tax",
            "The government adds a bonus",
          ],
          correctIndex: 1,
          explanation: "Compounding means your interest earns interest. Over 20–30 years, the gains on your gains become larger than your original contributions.",
        },
      },
      {
        slug: "what-is-a-stock",
        title: "What Is a Stock?",
        subtitle: "Owning a piece of a company",
        emoji: "🏢",
        level: "Beginner",
        body: "A stock represents a small ownership stake in a company. When a company wants to raise money, it sells shares to the public — and each share is a tiny slice of that business. As the company grows and earns more, your shares become more valuable. If it struggles, they fall in value.",
        quiz: {
          question: "What does buying a stock actually give you?",
          options: [
            "A loan to the company",
            "Part ownership of the company",
            "A guaranteed fixed return",
            "The right to run the company",
          ],
          correctIndex: 1,
          explanation: "A stock is ownership. You become a part-owner of the company — sharing in its profits and losses.",
        },
      },
      {
        slug: "what-is-stock-market",
        title: "What Is the Stock Market?",
        subtitle: "Where shares are bought and sold",
        emoji: "🏛️",
        level: "Beginner",
        body: "The stock market is a marketplace — like a giant auction — where buyers and sellers trade shares in companies. Prices change every second based on supply and demand. Major US exchanges include the NYSE and Nasdaq. Indices like the S&P 500 track the performance of the largest listed companies.",
        quiz: {
          question: "What drives stock prices up or down on the market?",
          options: [
            "Government decisions only",
            "Supply and demand from buyers and sellers",
            "The company's CEO",
            "Random chance",
          ],
          correctIndex: 1,
          explanation: "Prices move because of supply and demand. More buyers than sellers → price rises. More sellers than buyers → price falls.",
        },
      },
      {
        slug: "what-is-etf",
        title: "What Is an ETF?",
        subtitle: "A basket of stocks in one investment",
        emoji: "🧺",
        level: "Beginner",
        body: "An ETF (Exchange-Traded Fund) holds a collection of stocks bundled into one investment you can buy like a single share. SPY, for example, tracks the S&P 500 — buying it gives you exposure to 500 companies at once. ETFs are a simple way to diversify without picking individual stocks.",
        quiz: {
          question: "What's the main advantage of an ETF over a single stock?",
          options: [
            "Higher guaranteed returns",
            "Instant diversification across many companies",
            "You can only buy it once",
            "It never loses value",
          ],
          correctIndex: 1,
          explanation: "An ETF spreads your money across many companies at once, so one bad company has little impact on your overall return.",
        },
      },
      {
        slug: "what-is-market-cap",
        title: "What Is Market Cap?",
        subtitle: "The total value of a company",
        emoji: "📊",
        level: "Beginner",
        body: "Market capitalisation = share price × total shares outstanding. It tells you the company's total market value. Apple at $3 trillion is a mega-cap. A startup worth $500M is a small-cap. Large-cap companies tend to be more stable; small-caps can grow faster but are riskier.",
        quiz: {
          question: "A company has 10 million shares priced at $50 each. What is its market cap?",
          options: ["$50 million", "$500 million", "$5 billion", "$50 billion"],
          correctIndex: 1,
          explanation: "10 million shares × $50 = $500 million market cap.",
        },
      },
      {
        slug: "what-is-pe",
        title: "What Is the P/E Ratio?",
        subtitle: "How much you pay for each dollar of profit",
        emoji: "➗",
        level: "Beginner",
        body: "The Price-to-Earnings (P/E) ratio = share price ÷ earnings per share. A P/E of 25 means you're paying $25 for every $1 the company earns annually. High P/E often means investors expect strong growth. Low P/E may mean the stock is cheap — or that growth is slowing.",
        quiz: {
          question: "A stock trades at $100 and earns $5 per share. What is its P/E ratio?",
          options: ["5", "10", "20", "500"],
          correctIndex: 2,
          explanation: "$100 ÷ $5 = P/E of 20. You're paying $20 for every $1 of annual earnings.",
        },
      },
      {
        slug: "bull-market",
        title: "What Is a Bull Market?",
        subtitle: "When prices rise broadly",
        emoji: "🐂",
        level: "Beginner",
        body: "A bull market is a period where stock prices broadly rise — typically defined as a 20%+ gain from a recent low. They're driven by economic growth, rising company profits, and investor optimism. The average bull market lasts around 4 years. The US market has been bullish the majority of its history.",
        quiz: {
          question: "How is a bull market typically defined?",
          options: [
            "Any day the market goes up",
            "A 20%+ rise from a recent low",
            "When interest rates fall",
            "When tech stocks lead",
          ],
          correctIndex: 1,
          explanation: "A bull market is officially a 20% or more rise from a recent low, sustained over time.",
        },
      },
      {
        slug: "bear-market",
        title: "What Is a Bear Market?",
        subtitle: "When prices fall broadly",
        emoji: "🐻",
        level: "Beginner",
        body: "A bear market is a 20%+ decline from a recent peak. They're caused by recessions, rising interest rates, or geopolitical crises. They feel terrible — but they always end. The average bear market lasts about 9 months. The biggest mistake is panic-selling at the bottom.",
        quiz: {
          question: "What is the best strategy during a bear market?",
          options: [
            "Sell everything immediately",
            "Wait for a guaranteed recovery signal",
            "Stay invested — bear markets always end",
            "Only hold cash",
          ],
          correctIndex: 2,
          explanation: "Panic-selling locks in losses. Historically, staying invested through bear markets has always paid off for long-term investors.",
        },
      },
    ],
  },
  {
    title: "Building Wealth",
    level: "Intermediate",
    lessons: [
      {
        slug: "diversification",
        title: "What Is Diversification?",
        subtitle: "Don't put all your eggs in one basket",
        emoji: "🗂️",
        level: "Intermediate",
        body: "Diversification means spreading your investments across different companies, sectors, and asset types so a single loss doesn't sink your portfolio. If 100% of your money is in one stock and it drops 80%, you're devastated. If it's one of fifty positions, the damage is minor.",
        quiz: {
          question: "Why is diversification important?",
          options: [
            "It guarantees profits",
            "It limits the damage any single investment can do",
            "It means you never lose money",
            "It increases fees",
          ],
          correctIndex: 1,
          explanation: "Diversification doesn't eliminate risk, but it limits the impact of any single investment going wrong.",
        },
      },
      {
        slug: "dca",
        title: "Dollar-Cost Averaging",
        subtitle: "Invest consistently, ignore the noise",
        emoji: "🗓️",
        level: "Intermediate",
        body: "Dollar-cost averaging (DCA) means investing a fixed amount on a regular schedule — say, $200 every month — regardless of what the market is doing. When prices are high you buy fewer shares; when low you buy more. Over time, this smooths out your average cost and removes emotional decision-making.",
        quiz: {
          question: "What does dollar-cost averaging protect you from?",
          options: [
            "All market losses",
            "Buying everything at the peak",
            "Paying taxes",
            "Company bankruptcies",
          ],
          correctIndex: 1,
          explanation: "By investing regularly at different prices, you avoid the risk of putting all your money in right before a crash.",
        },
      },
      {
        slug: "dividends",
        title: "What Is a Dividend?",
        subtitle: "Getting paid just for owning shares",
        emoji: "💵",
        level: "Intermediate",
        body: "A dividend is a cash payment companies make to shareholders, usually quarterly. If Apple pays a $1 dividend and you own 100 shares, you receive $100. Not all companies pay dividends — high-growth companies reinvest profits instead. Dividend investors often target stable, mature businesses.",
        quiz: {
          question: "Where does a dividend payment come from?",
          options: [
            "Other investors buying your shares",
            "The company paying shareholders from its profits",
            "The stock exchange",
            "Government subsidies",
          ],
          correctIndex: 1,
          explanation: "Dividends come directly from company profits, distributed to shareholders as a reward for ownership.",
        },
      },
      {
        slug: "index-funds",
        title: "What Is an Index Fund?",
        subtitle: "The passive investing strategy that beats most pros",
        emoji: "🔢",
        level: "Intermediate",
        body: "An index fund tracks a market index by holding all its components — no human picks stocks. Because there's no active management, fees are tiny (often 0.03%/year). Study after study shows 80–90% of active fund managers underperform a simple index fund over 15 years, after fees.",
        quiz: {
          question: "Why do index funds outperform most actively managed funds over time?",
          options: [
            "They take more risk",
            "They have lower fees that compound over time",
            "Fund managers are lazy",
            "They only hold winning stocks",
          ],
          correctIndex: 1,
          explanation: "Fees compound against you just like returns compound for you. A 1% fee difference becomes a huge gap over 20+ years.",
        },
      },
      {
        slug: "asset-allocation",
        title: "What Is Asset Allocation?",
        subtitle: "How you split your money across investment types",
        emoji: "🥧",
        level: "Intermediate",
        body: "Asset allocation is the decision of how to divide your portfolio between stocks, bonds, cash, and other assets. A common rule for younger investors: hold 90% stocks, 10% bonds. As you approach retirement, shift toward bonds for stability. Your allocation should reflect your time horizon and risk tolerance.",
        quiz: {
          question: "Why should younger investors typically hold more stocks than bonds?",
          options: [
            "Stocks are always safer",
            "They have more time to recover from downturns",
            "Bonds are illegal for young investors",
            "Stocks pay better dividends",
          ],
          correctIndex: 1,
          explanation: "Young investors have decades to ride out volatility. Stocks grow more over time; bonds stabilize but grow less.",
        },
      },
    ],
  },
  {
    title: "Psychology & Mindset",
    level: "Intermediate",
    lessons: [
      {
        slug: "loss-aversion",
        title: "Loss Aversion",
        subtitle: "Why losses hurt more than gains feel good",
        emoji: "🧠",
        level: "Intermediate",
        body: "Psychologists Kahneman and Tversky found that losses feel roughly twice as painful as equivalent gains feel good. This causes investors to hold losing positions too long (hoping to 'break even') and sell winners too early. Recognising this bias is the first step to overcoming it — a decision to sell should be based on the stock's future, not your entry price.",
        quiz: {
          question: "What does loss aversion cause most investors to do?",
          options: [
            "Sell too early when a stock rises",
            "Hold losing stocks too long and sell winners too early",
            "Always invest in bonds",
            "Ignore market news",
          ],
          correctIndex: 1,
          explanation: "Loss aversion makes the pain of a loss feel ~2× stronger than the pleasure of a gain. Investors hold losers hoping to get back to even, while booking gains early to feel the relief.",
        },
      },
      {
        slug: "confirmation-bias",
        title: "Confirmation Bias",
        subtitle: "Only seeing what you want to see",
        emoji: "👁️",
        level: "Intermediate",
        body: "Confirmation bias is the tendency to search for, interpret, and remember information that confirms your existing beliefs. If you already own a stock, you unconsciously seek out bullish news and dismiss bearish signals. Counter it by deliberately reading the bear case — ask yourself: what would have to be true for this to be a bad investment?",
        quiz: {
          question: "What's the best way to counter confirmation bias?",
          options: [
            "Only read financial news from one source",
            "Actively seek out and seriously consider the bear case",
            "Trust your gut feeling",
            "Never sell a stock you believe in",
          ],
          correctIndex: 1,
          explanation: "Deliberately steelmanning the opposite view forces you to evaluate evidence fairly instead of filtering for what confirms your thesis.",
        },
      },
      {
        slug: "herd-mentality",
        title: "Herd Mentality",
        subtitle: "Why 'everyone is buying' is dangerous",
        emoji: "🐑",
        level: "Intermediate",
        body: "When everyone piles into a stock, price often detaches from fundamentals. The dot-com bubble and 2021 meme stocks are examples. Warren Buffett's rule: 'Be fearful when others are greedy, greedy when others are fearful.' If a stock is on the front page of every news outlet, most of the upside may already be priced in.",
        quiz: {
          question: "What does Buffett mean by 'be fearful when others are greedy'?",
          options: [
            "Sell all stocks during bull markets",
            "Avoid investing at peaks when euphoria is widespread",
            "Only invest in fear-driven markets forever",
            "Read the news daily",
          ],
          correctIndex: 1,
          explanation: "When euphoria is universal, prices often reflect best-case scenarios with no margin for error. Contrarian thinking means buying when quality assets are unloved.",
        },
      },
      {
        slug: "sunk-cost",
        title: "The Sunk Cost Trap",
        subtitle: "Past losses don't justify future ones",
        emoji: "🗑️",
        level: "Intermediate",
        body: "A sunk cost is money already spent that cannot be recovered. 'I can't sell — I'm down 40%' is a sunk cost fallacy. The only question that matters is: given what I know today, is this stock the best use of this capital? If not, selling and redeploying into a better opportunity is rational, even if it means realising a loss.",
        quiz: {
          question: "A stock you bought is down 50%. The right question to ask is:",
          options: [
            "How do I get back to break-even?",
            "Given today's information, is this the best use of my capital?",
            "How long should I wait?",
            "Should I average down automatically?",
          ],
          correctIndex: 1,
          explanation: "The entry price is irrelevant to the future return. The right question is always forward-looking: what's the best investment from today?",
        },
      },
      {
        slug: "patience",
        title: "The Power of Patience",
        subtitle: "Time in the market vs timing the market",
        emoji: "⏳",
        level: "Intermediate",
        body: "Studies consistently show that missing the market's best 10 days in a year devastates returns — yet those days often occur during crashes when everyone is selling. Investors who stayed invested through the 2020 COVID crash earned 70%+ gains in 12 months. The urge to 'wait for a better entry' usually costs more than it saves.",
        quiz: {
          question: "Why is 'time in the market' generally better than 'timing the market'?",
          options: [
            "Markets always go up every day",
            "Missing the best few days in a year dramatically reduces total returns",
            "Timing the market is illegal",
            "Brokers charge less for long-term holders",
          ],
          correctIndex: 1,
          explanation: "The stock market's best days cluster near its worst days. Sitting on the sidelines to avoid volatility often means missing the fastest recoveries.",
        },
      },
      {
        slug: "position-sizing",
        title: "Position Sizing",
        subtitle: "How much to bet — and why it matters more than stock picking",
        emoji: "🎚️",
        level: "Intermediate",
        body: "Position sizing determines how much of your portfolio goes into each trade. A common rule: don't put more than 5–10% in any single stock. Even if you're right 60% of the time, a single 50% position that goes to zero can wipe out years of gains. Kelly Criterion and fixed-percentage rules help ensure no single bet can permanently damage your portfolio.",
        quiz: {
          question: "Why does position sizing matter even if you're a good stock picker?",
          options: [
            "It doesn't — picking is everything",
            "One oversized losing position can erase years of gains",
            "Regulators require it",
            "It reduces your taxes",
          ],
          correctIndex: 1,
          explanation: "Even skilled investors suffer large losses. Limiting position sizes ensures no single mistake is catastrophic — survival lets compounding work.",
        },
      },
    ],
  },
  {
    title: "Going Deeper",
    level: "Advanced",
    lessons: [
      {
        slug: "support-resistance",
        title: "Support & Resistance",
        subtitle: "Price levels where the market pauses",
        emoji: "↕️",
        level: "Advanced",
        body: "Support is a price level where a falling stock tends to pause or bounce — many buyers step in there. Resistance is where a rising stock tends to stall — sellers dominate. When price breaks through resistance convincingly, that level often flips to become new support. These zones guide entry and exit decisions.",
        quiz: {
          question: "What often happens when a stock price breaks above a resistance level?",
          options: [
            "It immediately crashes back down",
            "The resistance level becomes the new support",
            "Trading halts for the day",
            "The company issues new shares",
          ],
          correctIndex: 1,
          explanation: "A breakout above resistance often 'flips' that level — it becomes support because buyers who missed the breakout wait for a pullback to that price.",
        },
      },
      {
        slug: "moving-averages",
        title: "Moving Averages",
        subtitle: "Smoothing price noise to see the trend",
        emoji: "〰️",
        level: "Advanced",
        body: "A moving average smooths out short-term noise by averaging the closing price over N days. The 50-day MA and 200-day MA are widely watched. When the 50-day crosses above the 200-day (the 'golden cross'), it signals an uptrend. The opposite (the 'death cross') signals a downtrend.",
        quiz: {
          question: "What is the 'golden cross' signal?",
          options: [
            "A stock hitting a new all-time high",
            "The 50-day MA crossing above the 200-day MA",
            "A dividend increase announcement",
            "A CEO buying shares",
          ],
          correctIndex: 1,
          explanation: "The golden cross — 50-day MA crossing above 200-day MA — is a classic bullish momentum signal used by technical traders.",
        },
      },
      {
        slug: "intrinsic-value",
        title: "What Is Intrinsic Value?",
        subtitle: "What a company is actually worth",
        emoji: "💲",
        level: "Advanced",
        body: "Intrinsic value is what a stock is truly worth based on its future cash flows — independent of what the market currently prices it at. Value investors like Warren Buffett look for stocks trading below intrinsic value (a 'margin of safety'). When the market price is above intrinsic value, the stock is overvalued.",
        quiz: {
          question: "What does 'margin of safety' mean in value investing?",
          options: [
            "Only investing in government bonds",
            "Buying a stock well below its estimated intrinsic value",
            "Diversifying into 100+ stocks",
            "Keeping 50% of your portfolio in cash",
          ],
          correctIndex: 1,
          explanation: "Margin of safety means buying at a significant discount to intrinsic value — so even if your estimate is wrong, you're protected.",
        },
      },
    ],
  },
  {
    title: "Markets & Instruments",
    level: "Advanced",
    lessons: [
      {
        slug: "what-is-bond",
        title: "What Is a Bond?",
        subtitle: "Lending money to governments and companies",
        emoji: "🏦",
        level: "Advanced",
        body: "A bond is a loan you give to a government or company in exchange for regular interest payments and the return of your principal at maturity. Bonds are generally safer than stocks but offer lower returns. When interest rates rise, existing bond prices fall — and vice versa. The 10-year US Treasury yield is the most closely watched bond in the world.",
        quiz: {
          question: "When interest rates rise, what happens to existing bond prices?",
          options: ["They rise", "They fall", "They stay the same", "They double"],
          correctIndex: 1,
          explanation: "Bond prices and yields move inversely. If new bonds pay more, existing bonds paying less become less attractive — so their price drops.",
        },
      },
      {
        slug: "bond-yield",
        title: "Bond Yield vs. Price",
        subtitle: "Why they always move in opposite directions",
        emoji: "🔀",
        level: "Advanced",
        body: "Yield is the return you earn on a bond relative to its price. If a bond pays $50/year and you paid $1,000 for it, the yield is 5%. If the price rises to $1,100, the yield falls to 4.5% — same $50 payment, higher price. This inverse relationship means watching the yield tells you what the market thinks about the future of interest rates.",
        quiz: {
          question: "A bond pays $80/year. You buy it for $800. What is the yield?",
          options: ["8%", "10%", "6%", "12%"],
          correctIndex: 1,
          explanation: "$80 ÷ $800 = 10% yield. Because you paid less than face value, your yield is higher than the stated coupon rate.",
        },
      },
      {
        slug: "what-is-futures",
        title: "What Is a Futures Contract?",
        subtitle: "Buying or selling something tomorrow, at today's price",
        emoji: "⏰",
        level: "Advanced",
        body: "A futures contract is an agreement to buy or sell an asset at a set price on a future date. Oil companies buy futures to lock in prices. Airlines hedge jet fuel costs with them. Traders speculate on price direction. Unlike stocks, futures expire — you must close the position or take delivery. The CME Group is the world's largest futures exchange.",
        quiz: {
          question: "What is the primary original purpose of futures contracts?",
          options: [
            "To speculate on price moves",
            "To hedge against price risk",
            "To earn dividends",
            "To short sell stocks",
          ],
          correctIndex: 1,
          explanation: "Futures were invented for hedging — a farmer locks in a wheat selling price before harvest, eliminating the risk that prices fall.",
        },
      },
      {
        slug: "oil-commodities",
        title: "Oil & Commodity Trading",
        subtitle: "Trading physical goods, not companies",
        emoji: "🛢️",
        level: "Advanced",
        body: "Commodities are raw materials: oil, gold, wheat, copper. Oil (Crude WTI and Brent) is the world's most-traded commodity. Prices are driven by OPEC supply decisions, global demand, the US dollar strength, and geopolitical risk. Commodity prices often move opposite to stocks — making them useful portfolio diversifiers.",
        quiz: {
          question: "Which factor does NOT directly drive oil prices?",
          options: [
            "OPEC production decisions",
            "Global economic demand",
            "A tech company's earnings",
            "Geopolitical tensions",
          ],
          correctIndex: 2,
          explanation: "Oil prices respond to supply (OPEC), demand (global economy), and risk events. A single tech company's earnings has no direct effect on oil.",
        },
      },
      {
        slug: "short-selling",
        title: "Short Selling",
        subtitle: "Profiting when a stock falls",
        emoji: "📉",
        level: "Advanced",
        body: "Short selling means borrowing shares you don't own, selling them, and hoping to buy them back cheaper later. If you short 100 shares at $50 and buy them back at $30, you profit $2,000. But your risk is theoretically unlimited — if the stock rises to $200, your loss is massive. The 2021 GameStop short squeeze showed what happens when shorts are forced to cover.",
        quiz: {
          question: "What is the maximum possible profit from shorting a stock?",
          options: [
            "Unlimited",
            "The stock price × shares shorted (if it goes to zero)",
            "Fixed at 10%",
            "The same as going long",
          ],
          correctIndex: 1,
          explanation: "A stock can only fall to zero — so the maximum short profit is the full price at which you shorted (if the company goes bankrupt).",
        },
      },
      {
        slug: "short-squeeze",
        title: "What Is a Short Squeeze?",
        subtitle: "When shorts panic and drive prices higher",
        emoji: "🚀",
        level: "Advanced",
        body: "A short squeeze happens when a heavily-shorted stock rises, forcing short sellers to buy back shares to cover their losses — which drives the price even higher, triggering more covering. GameStop in January 2021 is the most famous example: retail traders on Reddit drove shares from $20 to $483, obliterating hedge fund short positions worth billions.",
        quiz: {
          question: "What triggers the buying pressure in a short squeeze?",
          options: [
            "Good company earnings",
            "Short sellers forced to buy to cover losses",
            "Dividend announcements",
            "IPO activity",
          ],
          correctIndex: 1,
          explanation: "Short sellers have unlimited loss potential. As prices rise, they're forced to close positions by buying — which itself pushes the price higher, accelerating the squeeze.",
        },
      },
    ],
  },
  {
    title: "Advanced Strategies",
    level: "Advanced",
    lessons: [
      {
        slug: "buy-sell-strategy",
        title: "Buying & Selling Strategy",
        subtitle: "When to enter, when to exit, and why it matters",
        emoji: "🔁",
        level: "Advanced",
        body: `Great investing is not about picking winners — it's about having a repeatable system for when to buy and when to sell.

**When to Buy**
• Buy when you have a clear thesis: you understand the business and believe the price undervalues it.
• Use limit orders to set your entry price rather than chasing momentum.
• Dollar-cost average into positions — buy in 3–5 tranches rather than all at once.
• Look for buying opportunities when the broader market is fearful (sentiment low, VIX high).

**Setting Price Targets**
• Set a price target before you buy — know what "fair value" means to you.
• Analyst consensus targets (visible on the stock page) give a benchmark.
• A simple method: P/E-based target = expected EPS × reasonable P/E multiple.

**When to Sell**
• Your original thesis is broken (the reason you bought no longer holds).
• The stock hits your price target — take some or all profits.
• Position sizing: no single position should exceed 10–15% of your portfolio.
• Cut losers when they fall 15–20% from your entry (a pre-defined stop-loss).

**The Hardest Part**
Emotions drive most bad trades. FOMO pushes you to chase already-risen stocks. Panic selling locks in losses. Set your rules in advance — entry price, target, stop-loss — and follow the plan.`,
        quiz: {
          question: "What is the best time to set your price target and stop-loss?",
          options: [
            "After the stock moves significantly",
            "While watching market news",
            "Before you buy — as part of your entry plan",
            "Once you're already down 30%",
          ],
          correctIndex: 2,
          explanation: "Setting your target and stop-loss before entering removes emotion from the decision. You follow the plan rather than reacting to fear or greed.",
        },
      },
      {
        slug: "options-basics",
        title: "Options Basics",
        subtitle: "The right — but not obligation — to buy or sell",
        emoji: "🎯",
        level: "Advanced",
        body: "An option gives you the right (not obligation) to buy (call) or sell (put) a stock at a specific price before a specific date. You pay a premium for this right. Options can hedge risk, generate income, or amplify gains. They're complex — 'theta decay' means options lose value every day just from time passing, even if the stock doesn't move.",
        quiz: {
          question: "What does a 'call option' give you the right to do?",
          options: [
            "Sell shares at a fixed price",
            "Buy shares at a fixed price",
            "Receive dividends",
            "Vote at shareholder meetings",
          ],
          correctIndex: 1,
          explanation: "A call option is the right to BUY shares at the strike price. You'd exercise it when the stock trades above the strike — buying cheap, selling at market price.",
        },
      },
    ],
  },
]

export const LESSONS: Lesson[] = TRACKS.flatMap((t) => t.lessons)

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug)
}
