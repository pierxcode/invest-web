import type { StockDef } from "@/lib/market"

export interface Industry {
  slug: string
  name: string
  icon: string // key mapped to a lucide icon in the tile component
  proxy: string // ETF/ticker used for the day's % move
  blurb: string
  stocks: StockDef[]
}

export const INDUSTRIES: Industry[] = [
  {
    slug: "ai",
    name: "AI",
    icon: "cpu",
    proxy: "BOTZ",
    blurb: "The chips, models, and platforms powering artificial intelligence.",
    stocks: [
      { symbol: "NVDA", name: "NVIDIA" },
      { symbol: "MSFT", name: "Microsoft" },
      { symbol: "GOOGL", name: "Alphabet" },
      { symbol: "AMD", name: "AMD" },
      { symbol: "PLTR", name: "Palantir" },
      { symbol: "SMCI", name: "Super Micro" },
    ],
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    icon: "health",
    proxy: "XLV",
    blurb: "Pharma, insurers, and medical-device leaders.",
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
