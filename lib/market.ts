import type { ChartPoint } from "@/lib/chart/engine"

// Server-side market data for the collection page. Uses Polygon (same source as
// the stock page), with Next fetch caching so we don't hammer the API.

const API = process.env.POLYGON_API_KEY

export interface MarketStock {
  symbol: string
  name: string
  desc?: string
  price: number | null
  changePercent: number | null
  spark: ChartPoint[]
}

export interface StockDef {
  symbol: string
  name: string
  desc?: string
}

const POPULAR: StockDef[] = [
  { symbol: "AAPL", name: "Apple", desc: "Designs the iPhone, Mac, and a huge services ecosystem." },
  { symbol: "MSFT", name: "Microsoft", desc: "Windows, Office, Azure cloud, and enterprise software." },
  { symbol: "NVDA", name: "NVIDIA", desc: "The leading designer of AI and gaming GPUs." },
  { symbol: "AMZN", name: "Amazon", desc: "E-commerce giant and the largest cloud provider (AWS)." },
  { symbol: "GOOGL", name: "Alphabet", desc: "Google Search, YouTube, Android, and cloud." },
  { symbol: "META", name: "Meta Platforms", desc: "Facebook, Instagram, WhatsApp, and the metaverse." },
  { symbol: "TSLA", name: "Tesla", desc: "Electric vehicles, energy storage, and autonomy." },
  { symbol: "AMD", name: "Advanced Micro Devices", desc: "Designs CPUs and GPUs rivaling Intel and NVIDIA." },
  { symbol: "NFLX", name: "Netflix", desc: "The world's largest streaming subscription service." },
  { symbol: "PLTR", name: "Palantir", desc: "Big-data analytics software for governments and enterprise." },
  { symbol: "AVGO", name: "Broadcom", desc: "Semiconductors and infrastructure software." },
  { symbol: "ORCL", name: "Oracle", desc: "Databases, enterprise software, and cloud services." },
  { symbol: "CRM", name: "Salesforce", desc: "Cloud-based customer relationship management software." },
  { symbol: "ADBE", name: "Adobe", desc: "Creative software (Photoshop) and digital documents." },
  { symbol: "QCOM", name: "Qualcomm", desc: "Mobile chipsets and wireless technology patents." },
  { symbol: "JPM", name: "JPMorgan Chase", desc: "The largest US bank by assets." },
  { symbol: "V", name: "Visa", desc: "Global payments network powering card transactions." },
  { symbol: "MA", name: "Mastercard", desc: "Global payments and card processing network." },
  { symbol: "BAC", name: "Bank of America", desc: "One of the largest US consumer banks." },
  { symbol: "DIS", name: "Disney", desc: "Media, streaming (Disney+), theme parks, and films." },
  { symbol: "KO", name: "Coca-Cola", desc: "The world's largest beverage company." },
  { symbol: "PEP", name: "PepsiCo", desc: "Snacks (Frito-Lay) and beverages worldwide." },
  { symbol: "NKE", name: "Nike", desc: "The world's largest athletic footwear and apparel brand." },
  { symbol: "MCD", name: "McDonald's", desc: "The largest fast-food restaurant chain globally." },
  { symbol: "COST", name: "Costco", desc: "Membership warehouse retail club." },
  { symbol: "WMT", name: "Walmart", desc: "The world's largest retailer by revenue." },
  { symbol: "XOM", name: "ExxonMobil", desc: "Integrated oil and gas supermajor." },
  { symbol: "CVX", name: "Chevron", desc: "Integrated oil and gas major." },
  { symbol: "BA", name: "Boeing", desc: "Builds commercial jets and defense systems." },
  { symbol: "COIN", name: "Coinbase", desc: "The largest US cryptocurrency exchange." },
]

interface SnapshotTicker {
  ticker: string
  todaysChangePerc?: number
  day?: { c?: number }
  prevDay?: { c?: number }
  lastTrade?: { p?: number }
}

async function fetchSnapshot(symbols: string[]): Promise<Record<string, SnapshotTicker>> {
  if (!API) return {}
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers?tickers=${symbols.join(",")}&apiKey=${API}`,
      { next: { revalidate: 60 } }
    )
    if (!r.ok) return {}
    const j = (await r.json()) as { tickers?: SnapshotTicker[] }
    const map: Record<string, SnapshotTicker> = {}
    for (const t of j.tickers ?? []) map[t.ticker] = t
    return map
  } catch {
    return {}
  }
}

async function fetchSpark(symbol: string): Promise<ChartPoint[]> {
  if (!API) return []
  const to = new Date()
  const from = new Date(to.getTime() - 40 * 86_400_000)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  try {
    const r = await fetch(
      `https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${fmt(from)}/${fmt(to)}?adjusted=true&sort=asc&limit=40&apiKey=${API}`,
      { next: { revalidate: 3600 } }
    )
    if (!r.ok) return []
    const j = (await r.json()) as { results?: { t: number; c: number }[] }
    return (j.results ?? []).map((b) => ({ t: b.t, v: b.c }))
  } catch {
    return []
  }
}

export interface Mover {
  symbol: string
  price: number | null
  changePercent: number | null
}

// Universe to rank for movers. Aggregates-derived (the gainers/losers snapshot
// endpoints return nothing on limited plans), so this always works.
const MOVER_UNIVERSE: StockDef[] = [
  ...POPULAR,
  { symbol: "SMCI", name: "Super Micro" },
  { symbol: "MU", name: "Micron" },
  { symbol: "INTC", name: "Intel" },
  { symbol: "UBER", name: "Uber" },
  { symbol: "SHOP", name: "Shopify" },
  { symbol: "SOFI", name: "SoFi" },
  { symbol: "MARA", name: "Marathon Digital" },
  { symbol: "RIVN", name: "Rivian" },
  { symbol: "F", name: "Ford" },
  { symbol: "BABA", name: "Alibaba" },
  { symbol: "DIS", name: "Disney" },
  { symbol: "PYPL", name: "PayPal" },
  { symbol: "CRM", name: "Salesforce" },
  { symbol: "ADBE", name: "Adobe" },
]

export async function getMovers(region: Region = "us"): Promise<{ gainers: Mover[]; losers: Mover[] }> {
  const all = await getStocks(region === "eu" ? EU_POPULAR : MOVER_UNIVERSE)
  const ranked = all
    .filter((s) => s.changePercent != null)
    .sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0))
  const toMover = (s: MarketStock): Mover => ({ symbol: s.symbol, price: s.price, changePercent: s.changePercent })
  return {
    gainers: ranked.slice(0, 6).map(toMover),
    losers: ranked.slice(-6).reverse().map(toMover),
  }
}

export async function getStocks(defs: StockDef[]): Promise<MarketStock[]> {
  const symbols = defs.map((p) => p.symbol)
  const [snap, sparks] = await Promise.all([fetchSnapshot(symbols), Promise.all(symbols.map(fetchSpark))])

  return defs.map((p, i) => {
    const s = snap[p.symbol]
    const spark = sparks[i] ?? []
    const lastClose = spark.length ? spark[spark.length - 1].v : null
    const prevClose = spark.length >= 2 ? spark[spark.length - 2].v : null

    // Prefer the live snapshot; fall back to the latest daily close from the
    // aggregates (the snapshot endpoint returns zeros when the market is closed
    // or on limited plans — which is why every price was $0.00).
    const snapPrice = [s?.lastTrade?.p, s?.day?.c, s?.prevDay?.c].find((v) => v != null && v > 0) ?? null
    const price = snapPrice ?? lastClose

    const snapChange = s?.todaysChangePerc
    const changePercent =
      snapChange != null && snapChange !== 0
        ? snapChange
        : price != null && prevClose && prevClose > 0
          ? ((price - prevClose) / prevClose) * 100
          : null

    return { symbol: p.symbol, name: p.name, desc: p.desc, price, changePercent, spark }
  })
}

export type Region = "us" | "eu"

// Europe via US-listed ADRs/ETFs (what the data plan covers).
const EU_POPULAR: StockDef[] = [
  { symbol: "ASML", name: "ASML", desc: "Dutch maker of EUV chip-making machines." },
  { symbol: "SAP", name: "SAP", desc: "German enterprise software leader." },
  { symbol: "NVO", name: "Novo Nordisk", desc: "Danish pharma behind Ozempic & Wegovy." },
  { symbol: "SHEL", name: "Shell", desc: "British oil & gas supermajor." },
  { symbol: "AZN", name: "AstraZeneca", desc: "UK-Swedish pharmaceutical giant." },
  { symbol: "NVS", name: "Novartis", desc: "Swiss pharmaceutical company." },
  { symbol: "HSBC", name: "HSBC", desc: "Global bank headquartered in London." },
  { symbol: "UL", name: "Unilever", desc: "British consumer-goods conglomerate." },
  { symbol: "TTE", name: "TotalEnergies", desc: "French integrated energy major." },
  { symbol: "SNY", name: "Sanofi", desc: "French pharmaceutical company." },
  { symbol: "SPOT", name: "Spotify", desc: "Swedish audio-streaming leader." },
  { symbol: "STLA", name: "Stellantis", desc: "Carmaker behind Jeep, Fiat, Peugeot." },
  { symbol: "BUD", name: "AB InBev", desc: "The world's largest brewer (Belgium)." },
  { symbol: "DEO", name: "Diageo", desc: "British spirits giant (Guinness, Johnnie Walker)." },
  { symbol: "RELX", name: "RELX", desc: "UK analytics and information group." },
  { symbol: "PHG", name: "Philips", desc: "Dutch health-technology company." },
  { symbol: "ERIC", name: "Ericsson", desc: "Swedish telecom-equipment maker." },
  { symbol: "BTI", name: "BAT", desc: "British American Tobacco." },
  { symbol: "RYAAY", name: "Ryanair", desc: "Irish low-cost airline." },
  { symbol: "ING", name: "ING Groep", desc: "Dutch multinational bank." },
]

const EU_WORLD: StockDef[] = [
  { symbol: "VGK", name: "Europe" },
  { symbol: "EZU", name: "Eurozone" },
  { symbol: "EWU", name: "UK · FTSE 100" },
  { symbol: "EWG", name: "Germany · DAX" },
  { symbol: "EWQ", name: "France · CAC 40" },
  { symbol: "EWI", name: "Italy" },
  { symbol: "EWP", name: "Spain" },
  { symbol: "EWN", name: "Netherlands" },
]

export function getPopular(region: Region = "us"): Promise<MarketStock[]> {
  return getStocks(region === "eu" ? EU_POPULAR : POPULAR)
}

// Index/commodity ETF proxies, shown with friendly names.
const WORLD: StockDef[] = [
  { symbol: "SPY", name: "S&P 500" },
  { symbol: "QQQ", name: "Nasdaq 100" },
  { symbol: "DIA", name: "Dow Jones" },
  { symbol: "IWM", name: "Russell 2000" },
  { symbol: "VGK", name: "Europe" },
  { symbol: "EWJ", name: "Japan" },
  { symbol: "FXI", name: "China" },
  { symbol: "GLD", name: "Gold" },
  { symbol: "USO", name: "Crude Oil" },
  { symbol: "SLV", name: "Silver" },
]

const ETFS: StockDef[] = [
  { symbol: "SPY", name: "SPDR S&P 500", desc: "Tracks the S&P 500 — 500 largest US companies." },
  { symbol: "QQQ", name: "Invesco QQQ", desc: "Tracks the Nasdaq-100, tech-heavy growth." },
  { symbol: "VTI", name: "Vanguard Total Market", desc: "The entire US stock market in one fund." },
  { symbol: "VOO", name: "Vanguard S&P 500", desc: "Low-cost S&P 500 index fund." },
  { symbol: "VEA", name: "Developed Markets", desc: "Stocks across developed economies ex-US." },
  { symbol: "VWO", name: "Emerging Markets", desc: "Stocks across emerging economies." },
  { symbol: "SCHD", name: "Schwab Dividend", desc: "High-quality US dividend payers." },
  { symbol: "ARKK", name: "ARK Innovation", desc: "Disruptive-innovation growth stocks." },
]

export function getWorldMarkets(region: Region = "us"): Promise<MarketStock[]> {
  return getStocks(region === "eu" ? EU_WORLD : WORLD)
}

export function getTopETFs(): Promise<MarketStock[]> {
  return getStocks(ETFS)
}

/** Quick market sentiment 0–100 (Fear→Greed) from a set of stocks' day moves. */
export function sentimentFrom(stocks: MarketStock[]): number {
  const withChange = stocks.filter((s) => s.changePercent != null)
  if (withChange.length === 0) return 50
  const upFrac = withChange.filter((s) => (s.changePercent ?? 0) >= 0).length / withChange.length
  const avg = withChange.reduce((sum, s) => sum + (s.changePercent ?? 0), 0) / withChange.length
  // Blend breadth (how many up) with magnitude (avg move), centered at 50.
  const score = 50 + (upFrac - 0.5) * 80 + Math.max(-15, Math.min(15, avg * 6))
  return Math.round(Math.max(2, Math.min(98, score)))
}

/**
 * Prices and day-change only — one snapshot request for the whole list, with no
 * per-symbol aggregate calls. Use this where a sparkline isn't rendered
 * (sector shortlists, cap rows) so extra sections don't cost a request each.
 */
export async function getQuotes(defs: StockDef[]): Promise<MarketStock[]> {
  const snap = await fetchSnapshot(defs.map((d) => d.symbol))
  return defs.map((d) => {
    const s = snap[d.symbol]
    const price = [s?.lastTrade?.p, s?.day?.c, s?.prevDay?.c].find((v) => v != null && v > 0) ?? null
    return {
      symbol: d.symbol,
      name: d.name,
      desc: d.desc,
      price,
      changePercent: s?.todaysChangePerc ?? null,
      spark: [],
    }
  })
}
