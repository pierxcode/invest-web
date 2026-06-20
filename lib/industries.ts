import type { StockDef } from "@/lib/market"

export interface Industry {
  slug: string
  name: string
  icon: string // key mapped to a lucide icon in the tile component
  proxy: string // ETF/ticker used for the day's % move + sector performance
  blurb: string // short one-liner for tiles
  overview: string // entity-style definition for the hero + meta description
  about: string[] // beginner-friendly body paragraphs (SEO/AIEO content)
  drivers: string[] // "what moves this sector" bullets
  stocks: StockDef[]
}

export const INDUSTRIES: Industry[] = [
  {
    slug: "ai",
    name: "AI",
    icon: "cpu",
    proxy: "BOTZ",
    blurb: "The chips, models, and platforms powering artificial intelligence.",
    overview:
      "Artificial intelligence (AI) stocks are the companies building the chips, cloud infrastructure, and software behind the AI boom — from GPU makers to the hyperscalers training the largest models.",
    about: [
      "The AI sector spans the whole stack: semiconductor designers that make the chips models run on, cloud providers that rent out computing power, and software companies turning AI into products people use every day. Because a handful of these names also rank among the largest companies in the world, AI has become one of the most-watched themes in the market.",
      "For a beginner, the simplest way to think about AI investing is 'picks and shovels versus apps' — some companies sell the tools (chips, data centers) while others sell the finished applications. A diversified view holds a mix, which is why many investors start with a basket of leaders rather than a single bet.",
    ],
    drivers: [
      "Demand for GPUs and data-center buildout from cloud providers",
      "Enterprise adoption of AI software and the revenue it generates",
      "Model breakthroughs that expand what AI can do",
      "Power, supply-chain, and chip-export constraints",
    ],
    stocks: [
      { symbol: "NVDA", name: "NVIDIA" },
      { symbol: "MSFT", name: "Microsoft" },
      { symbol: "GOOGL", name: "Alphabet" },
      { symbol: "AVGO", name: "Broadcom" },
      { symbol: "AMD", name: "AMD" },
      { symbol: "PLTR", name: "Palantir" },
      { symbol: "SMCI", name: "Super Micro" },
      { symbol: "TSM", name: "TSMC" },
    ],
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    icon: "health",
    proxy: "XLV",
    blurb: "Pharma, insurers, and medical-device leaders.",
    overview:
      "Healthcare stocks include pharmaceutical makers, health insurers, and medical-device companies — a large, defensive sector that tends to hold up better than most when the economy slows.",
    about: [
      "Healthcare is one of the biggest sectors in the market and is often called 'defensive' because people need medicine and care regardless of the economic cycle. That steadier demand can make the sector less volatile than high-growth areas like technology.",
      "The sector is really several businesses in one: drugmakers that depend on patents and pipelines, insurers that manage risk and pricing, and device makers that sell equipment to hospitals. Each responds to different drivers, so a healthcare basket gives broad exposure to all of them.",
    ],
    drivers: [
      "Drug-pipeline results and FDA approvals",
      "Patent expirations and generic competition",
      "Health-policy and drug-pricing regulation",
      "An ageing population increasing long-term demand",
    ],
    stocks: [
      { symbol: "LLY", name: "Eli Lilly" },
      { symbol: "UNH", name: "UnitedHealth" },
      { symbol: "JNJ", name: "Johnson & Johnson" },
      { symbol: "MRK", name: "Merck" },
      { symbol: "ABBV", name: "AbbVie" },
      { symbol: "PFE", name: "Pfizer" },
    ],
  },
  {
    slug: "defense",
    name: "Defense",
    icon: "shield",
    proxy: "ITA",
    blurb: "Aerospace and defense contractors.",
    overview:
      "Defense stocks are the aerospace and defense contractors that build military aircraft, missiles, and systems — companies whose revenue is closely tied to government budgets and long-term contracts.",
    about: [
      "Defense companies sell primarily to governments, often under multi-year contracts. That gives them unusually predictable revenue and large order backlogs, which many investors view as a source of stability.",
      "The sector tends to react to geopolitics: rising global tensions and higher defense budgets can lift the whole group, while peace talks or budget cuts can weigh on it. Many defense names also have commercial aerospace exposure, linking them to air travel demand.",
    ],
    drivers: [
      "National defense budgets and procurement cycles",
      "Geopolitical tension and conflict",
      "Multi-year contract backlogs",
      "Commercial aerospace demand for dual-line makers",
    ],
    stocks: [
      { symbol: "LMT", name: "Lockheed Martin" },
      { symbol: "RTX", name: "RTX" },
      { symbol: "NOC", name: "Northrop Grumman" },
      { symbol: "GD", name: "General Dynamics" },
      { symbol: "LHX", name: "L3Harris" },
      { symbol: "BA", name: "Boeing" },
    ],
  },
  {
    slug: "biotech",
    name: "Biotech",
    icon: "flask",
    proxy: "XBI",
    blurb: "Drug discovery and biotechnology innovators.",
    overview:
      "Biotech stocks are the companies discovering and developing new drugs and therapies — a higher-risk, higher-reward corner of healthcare where clinical-trial results can move shares sharply.",
    about: [
      "Biotechnology focuses on inventing new treatments, often for diseases with no good options today. Success can be enormous, but many drug candidates fail in clinical trials — so individual biotech stocks can be far more volatile than the broader market.",
      "Because outcomes hinge on binary events like trial data and regulatory approvals, many beginners prefer a basket of biotech names to spread that risk rather than betting on one drug. The sector is also a frequent source of acquisitions, as larger pharma companies buy promising innovators.",
    ],
    drivers: [
      "Clinical-trial data readouts",
      "FDA and regulatory approvals or rejections",
      "Mergers and acquisitions by big pharma",
      "Interest rates, which affect funding for unprofitable developers",
    ],
    stocks: [
      { symbol: "AMGN", name: "Amgen" },
      { symbol: "GILD", name: "Gilead" },
      { symbol: "VRTX", name: "Vertex" },
      { symbol: "REGN", name: "Regeneron" },
      { symbol: "MRNA", name: "Moderna" },
      { symbol: "BIIB", name: "Biogen" },
    ],
  },
  {
    slug: "energy",
    name: "Energy",
    icon: "zap",
    proxy: "XLE",
    blurb: "Oil, gas, and the companies that fuel industry.",
    overview:
      "Energy stocks are the oil and gas producers, refiners, and service companies whose fortunes rise and fall with commodity prices — a cyclical sector often used as a hedge against inflation.",
    about: [
      "The energy sector explores for, produces, refines, and distributes oil and natural gas. Because its profits are tightly linked to commodity prices, the group can swing widely with the price of crude oil.",
      "Many large energy companies pay sizeable dividends, which attracts income-focused investors. The sector is also closely tied to inflation and global growth, so it often behaves very differently from technology or growth stocks — a reason some investors hold it for diversification.",
    ],
    drivers: [
      "Crude oil and natural-gas prices",
      "OPEC+ supply decisions",
      "Global economic growth and energy demand",
      "Dividends and share buybacks",
    ],
    stocks: [
      { symbol: "XOM", name: "ExxonMobil" },
      { symbol: "CVX", name: "Chevron" },
      { symbol: "COP", name: "ConocoPhillips" },
      { symbol: "SLB", name: "Schlumberger" },
      { symbol: "EOG", name: "EOG Resources" },
      { symbol: "OXY", name: "Occidental" },
    ],
  },
  {
    slug: "financials",
    name: "Financials",
    icon: "bank",
    proxy: "XLF",
    blurb: "Banks, payment networks, and insurers.",
    overview:
      "Financial stocks include banks, payment networks, and insurers — companies that make money on lending, transactions, and managing risk, and that tend to benefit when interest rates are higher.",
    about: [
      "Financials are the plumbing of the economy: banks take deposits and make loans, payment networks earn a fee on transactions, and insurers collect premiums to cover risk. The sector's health is often read as a barometer for the wider economy.",
      "Banks in particular tend to earn more when interest rates are higher, because the gap between what they pay on deposits and charge on loans widens. Payment networks, by contrast, grow with consumer spending and the long shift away from cash.",
    ],
    drivers: [
      "Interest rates and the yield curve",
      "Loan demand and credit quality",
      "Consumer spending and transaction volumes",
      "Financial regulation and capital rules",
    ],
    stocks: [
      { symbol: "JPM", name: "JPMorgan Chase" },
      { symbol: "V", name: "Visa" },
      { symbol: "MA", name: "Mastercard" },
      { symbol: "BAC", name: "Bank of America" },
      { symbol: "GS", name: "Goldman Sachs" },
      { symbol: "WFC", name: "Wells Fargo" },
    ],
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    icon: "home",
    proxy: "XLRE",
    blurb: "REITs across data centers, towers, retail, and logistics.",
    overview:
      "Real estate stocks are mostly REITs (real estate investment trusts) — companies that own income-producing property like data centers, cell towers, warehouses, and malls, and pass most of their rent to shareholders as dividends.",
    about: [
      "A REIT owns and operates real estate and is required to pay out most of its income as dividends, which makes the sector popular with income investors. Modern REITs go far beyond apartments and offices — the biggest own data centers, cell towers, and logistics warehouses tied to cloud computing and e-commerce.",
      "Because REITs borrow to buy property, they are sensitive to interest rates: higher rates raise borrowing costs and can pressure valuations, while falling rates often help. That makes real estate a useful sector for understanding how rates ripple through the market.",
    ],
    drivers: [
      "Interest rates and borrowing costs",
      "Occupancy rates and rent growth",
      "Demand for data centers and logistics space",
      "Dividend yields versus bonds",
    ],
    stocks: [
      { symbol: "PLD", name: "Prologis" },
      { symbol: "AMT", name: "American Tower" },
      { symbol: "EQIX", name: "Equinix" },
      { symbol: "SPG", name: "Simon Property" },
      { symbol: "O", name: "Realty Income" },
      { symbol: "CCI", name: "Crown Castle" },
    ],
  },
  {
    slug: "consumer",
    name: "Consumer",
    icon: "cart",
    proxy: "XLY",
    blurb: "Retail, restaurants, and the brands people buy daily.",
    overview:
      "Consumer stocks are the retailers, restaurants, and brands people spend on every day — a sector that tracks the health of the shopper and the strength of household budgets.",
    about: [
      "The consumer sector splits into two halves: 'discretionary' names like retailers, restaurants, and travel that depend on people having spare cash, and 'staples' like food and household goods that people buy in any economy. Together they offer a clear read on consumer confidence.",
      "Because spending is roughly two-thirds of the economy, big consumer companies are among the most recognizable stocks in the market. Their earnings often hinge on trends like e-commerce, brand strength, and how much room households have left to spend.",
    ],
    drivers: [
      "Consumer confidence and disposable income",
      "Inflation and the cost of everyday goods",
      "E-commerce and shifting shopping habits",
      "Brand strength and pricing power",
    ],
    stocks: [
      { symbol: "AMZN", name: "Amazon" },
      { symbol: "TSLA", name: "Tesla" },
      { symbol: "HD", name: "Home Depot" },
      { symbol: "NKE", name: "Nike" },
      { symbol: "MCD", name: "McDonald's" },
      { symbol: "COST", name: "Costco" },
    ],
  },
  {
    slug: "crypto",
    name: "Crypto",
    icon: "bitcoin",
    proxy: "BITO",
    blurb: "Exchanges, miners, and crypto-exposed equities.",
    overview:
      "Crypto stocks are publicly traded companies with exposure to digital assets — exchanges, bitcoin miners, and firms that hold crypto on their balance sheet — offering a way to track the crypto market through regular brokerage accounts.",
    about: [
      "Rather than buying coins directly, many investors get crypto exposure through stocks: exchanges that earn fees on trading, miners that produce bitcoin, and companies that hold large crypto treasuries. These shares often move with the price of bitcoin, sometimes amplifying its swings.",
      "This is one of the most volatile corners of the market, so it tends to attract higher-risk investors. A simulator is a particularly useful place to learn how sharply these names can rise and fall before risking real money.",
    ],
    drivers: [
      "The price of bitcoin and other digital assets",
      "Crypto trading volumes and exchange fees",
      "Regulation and ETF approvals",
      "Risk appetite across the broader market",
    ],
    stocks: [
      { symbol: "COIN", name: "Coinbase" },
      { symbol: "MSTR", name: "MicroStrategy" },
      { symbol: "MARA", name: "Marathon Digital" },
      { symbol: "RIOT", name: "Riot Platforms" },
      { symbol: "HOOD", name: "Robinhood" },
      { symbol: "SQ", name: "Block" },
    ],
  },
  {
    slug: "clean-energy",
    name: "Clean Energy",
    icon: "leaf",
    proxy: "ICLN",
    blurb: "Solar, wind, and renewable-energy companies.",
    overview:
      "Clean-energy stocks are the solar, wind, and renewable-power companies building the shift away from fossil fuels — a growth-oriented, policy-sensitive sector tied to the global energy transition.",
    about: [
      "Clean energy covers solar panel makers, wind developers, utilities investing in renewables, and the technology that stores and manages green power. The long-term story is the world's gradual move toward lower-carbon energy.",
      "The sector is highly sensitive to interest rates and government policy, because renewable projects are capital-intensive and often supported by subsidies. That makes it more volatile than traditional utilities, with bigger swings in both directions.",
    ],
    drivers: [
      "Government subsidies and climate policy",
      "Interest rates and project financing costs",
      "Solar and battery technology costs",
      "Electricity demand and grid investment",
    ],
    stocks: [
      { symbol: "ENPH", name: "Enphase" },
      { symbol: "FSLR", name: "First Solar" },
      { symbol: "NEE", name: "NextEra Energy" },
      { symbol: "SEDG", name: "SolarEdge" },
      { symbol: "RUN", name: "Sunrun" },
      { symbol: "PLUG", name: "Plug Power" },
    ],
  },
  {
    slug: "evs",
    name: "EVs",
    icon: "car",
    proxy: "DRIV",
    blurb: "Electric-vehicle makers and the supply chain.",
    overview:
      "EV stocks are the electric-vehicle makers and their supply chain — from established automakers to pure-play startups — riding the shift from gas-powered cars to electric ones.",
    about: [
      "The electric-vehicle sector mixes giant legacy automakers pivoting to electric with newer pure-play companies built around EVs from day one. Alongside the carmakers sit battery and charging suppliers that benefit no matter which brand wins.",
      "EV demand depends on prices, charging infrastructure, and incentives, and competition is fierce. Younger EV makers can be very volatile as investors weigh rapid growth against the heavy cost of building cars at scale.",
    ],
    drivers: [
      "EV adoption rates and consumer demand",
      "Battery costs and raw-material prices",
      "Government incentives and emissions rules",
      "Competition and production scale",
    ],
    stocks: [
      { symbol: "TSLA", name: "Tesla" },
      { symbol: "RIVN", name: "Rivian" },
      { symbol: "LCID", name: "Lucid" },
      { symbol: "NIO", name: "NIO" },
      { symbol: "F", name: "Ford" },
      { symbol: "GM", name: "General Motors" },
    ],
  },
  {
    slug: "industrials",
    name: "Industrials",
    icon: "wrench",
    proxy: "XLI",
    blurb: "Machinery, logistics, and industrial backbones.",
    overview:
      "Industrial stocks are the machinery, aerospace, logistics, and equipment companies that build and move the physical economy — a cyclical sector that tends to track the strength of manufacturing and trade.",
    about: [
      "Industrials make the heavy equipment, aircraft engines, and delivery networks the economy runs on. Because demand for machinery and shipping rises and falls with economic activity, the sector is considered cyclical — it often leads when growth accelerates.",
      "The group is broad, spanning construction equipment, railroads, package delivery, and factory automation. Investors watch it closely as an early read on whether the wider economy is speeding up or slowing down.",
    ],
    drivers: [
      "Manufacturing activity and capital spending",
      "Global trade and shipping volumes",
      "Infrastructure and construction demand",
      "Input costs and supply chains",
    ],
    stocks: [
      { symbol: "CAT", name: "Caterpillar" },
      { symbol: "GE", name: "GE Aerospace" },
      { symbol: "UPS", name: "UPS" },
      { symbol: "HON", name: "Honeywell" },
      { symbol: "DE", name: "Deere" },
      { symbol: "UNP", name: "Union Pacific" },
    ],
  },
]

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug)
}
