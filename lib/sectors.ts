import type { StockDef } from "@/lib/market"

export interface Sector {
  slug: string
  name: string
  emoji: string
  blurb: string
  stocks: StockDef[]
}

export const SECTORS: Sector[] = [
  {
    slug: "technology",
    name: "Technology",
    emoji: "💻",
    blurb: "Chipmakers, software, and the platforms powering modern computing.",
    stocks: [
      { symbol: "AAPL", name: "Apple", desc: "iPhone, Mac, and a vast services ecosystem." },
      { symbol: "MSFT", name: "Microsoft", desc: "Windows, Office, and Azure cloud." },
      { symbol: "NVDA", name: "NVIDIA", desc: "Leading AI and gaming GPU designer." },
      { symbol: "AVGO", name: "Broadcom", desc: "Semiconductors and infrastructure software." },
      { symbol: "ORCL", name: "Oracle", desc: "Databases, enterprise software, and cloud." },
      { symbol: "CRM", name: "Salesforce", desc: "Cloud customer-relationship software." },
      { symbol: "ADBE", name: "Adobe", desc: "Creative software and digital documents." },
      { symbol: "AMD", name: "AMD", desc: "CPUs and GPUs rivaling Intel and NVIDIA." },
    ],
  },
  {
    slug: "consumer",
    name: "Consumer",
    emoji: "🛒",
    blurb: "Retail, restaurants, and the brands people buy every day.",
    stocks: [
      { symbol: "AMZN", name: "Amazon", desc: "E-commerce giant and AWS cloud leader." },
      { symbol: "TSLA", name: "Tesla", desc: "Electric vehicles and energy storage." },
      { symbol: "HD", name: "Home Depot", desc: "The largest US home-improvement retailer." },
      { symbol: "NKE", name: "Nike", desc: "The world's largest athletic brand." },
      { symbol: "MCD", name: "McDonald's", desc: "The largest global fast-food chain." },
      { symbol: "SBUX", name: "Starbucks", desc: "The world's largest coffeehouse chain." },
      { symbol: "COST", name: "Costco", desc: "Membership warehouse retail club." },
      { symbol: "WMT", name: "Walmart", desc: "The world's largest retailer by revenue." },
    ],
  },
  {
    slug: "financials",
    name: "Financials",
    emoji: "🏦",
    blurb: "Banks, payment networks, and insurers that move the economy.",
    stocks: [
      { symbol: "JPM", name: "JPMorgan Chase", desc: "The largest US bank by assets." },
      { symbol: "V", name: "Visa", desc: "Global card payments network." },
      { symbol: "MA", name: "Mastercard", desc: "Global payments and card network." },
      { symbol: "BAC", name: "Bank of America", desc: "A leading US consumer bank." },
      { symbol: "GS", name: "Goldman Sachs", desc: "Investment banking and markets." },
      { symbol: "WFC", name: "Wells Fargo", desc: "Major US retail and commercial bank." },
      { symbol: "BRK.B", name: "Berkshire Hathaway", desc: "Buffett's diversified holding company." },
      { symbol: "AXP", name: "American Express", desc: "Premium cards and payments." },
    ],
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    emoji: "🧬",
    blurb: "Pharma, insurers, and medical-device leaders.",
    stocks: [
      { symbol: "LLY", name: "Eli Lilly", desc: "Pharma leader in diabetes and obesity." },
      { symbol: "UNH", name: "UnitedHealth", desc: "The largest US health insurer." },
      { symbol: "JNJ", name: "Johnson & Johnson", desc: "Pharma and medical devices." },
      { symbol: "ABBV", name: "AbbVie", desc: "Biopharma behind Humira and Skyrizi." },
      { symbol: "MRK", name: "Merck", desc: "Pharma giant behind Keytruda." },
      { symbol: "PFE", name: "Pfizer", desc: "Global pharmaceutical company." },
      { symbol: "TMO", name: "Thermo Fisher", desc: "Lab equipment and life sciences." },
      { symbol: "ABT", name: "Abbott", desc: "Diagnostics, devices, and nutrition." },
    ],
  },
  {
    slug: "communication",
    name: "Communication",
    emoji: "📡",
    blurb: "Internet platforms, streaming, media, and telecom.",
    stocks: [
      { symbol: "GOOGL", name: "Alphabet", desc: "Google Search, YouTube, and Android." },
      { symbol: "META", name: "Meta Platforms", desc: "Facebook, Instagram, and WhatsApp." },
      { symbol: "NFLX", name: "Netflix", desc: "The largest streaming subscription service." },
      { symbol: "DIS", name: "Disney", desc: "Media, streaming, parks, and films." },
      { symbol: "T", name: "AT&T", desc: "Telecom and wireless connectivity." },
      { symbol: "VZ", name: "Verizon", desc: "Major US wireless carrier." },
      { symbol: "CMCSA", name: "Comcast", desc: "Cable, broadband, and NBCUniversal." },
      { symbol: "TMUS", name: "T-Mobile", desc: "Fast-growing US wireless carrier." },
    ],
  },
  {
    slug: "energy",
    name: "Energy",
    emoji: "⚡",
    blurb: "Oil, gas, and the companies that fuel industry.",
    stocks: [
      { symbol: "XOM", name: "ExxonMobil", desc: "Integrated oil and gas supermajor." },
      { symbol: "CVX", name: "Chevron", desc: "Integrated oil and gas major." },
      { symbol: "COP", name: "ConocoPhillips", desc: "Large oil and gas explorer." },
      { symbol: "SLB", name: "Schlumberger", desc: "Oilfield services leader." },
      { symbol: "EOG", name: "EOG Resources", desc: "US shale oil producer." },
      { symbol: "MPC", name: "Marathon Petroleum", desc: "Refining and marketing." },
      { symbol: "PSX", name: "Phillips 66", desc: "Refining, chemicals, and midstream." },
      { symbol: "OXY", name: "Occidental", desc: "Oil, gas, and chemicals." },
    ],
  },
  {
    slug: "industrials",
    name: "Industrials",
    emoji: "🏗️",
    blurb: "Aerospace, machinery, and logistics backbones.",
    stocks: [
      { symbol: "CAT", name: "Caterpillar", desc: "Heavy construction and mining machinery." },
      { symbol: "BA", name: "Boeing", desc: "Commercial jets and defense systems." },
      { symbol: "GE", name: "GE Aerospace", desc: "Jet engines and aerospace systems." },
      { symbol: "UPS", name: "UPS", desc: "Global package delivery and logistics." },
      { symbol: "HON", name: "Honeywell", desc: "Diversified industrial technology." },
      { symbol: "RTX", name: "RTX", desc: "Aerospace and defense systems." },
      { symbol: "DE", name: "Deere", desc: "Agricultural and construction equipment." },
      { symbol: "LMT", name: "Lockheed Martin", desc: "Defense and aerospace contractor." },
    ],
  },
  {
    slug: "crypto-fintech",
    name: "Crypto & fintech",
    emoji: "🪙",
    blurb: "Digital payments, neobanks, and crypto plays.",
    stocks: [
      { symbol: "COIN", name: "Coinbase", desc: "The largest US crypto exchange." },
      { symbol: "PYPL", name: "PayPal", desc: "Global digital payments platform." },
      { symbol: "HOOD", name: "Robinhood", desc: "Commission-free trading app." },
      { symbol: "MSTR", name: "MicroStrategy", desc: "Software firm and Bitcoin holder." },
      { symbol: "SOFI", name: "SoFi", desc: "Digital personal-finance and banking." },
      { symbol: "AFRM", name: "Affirm", desc: "Buy-now-pay-later lending." },
    ],
  },
]

export function getSector(slug: string): Sector | undefined {
  return SECTORS.find((s) => s.slug === slug)
}
