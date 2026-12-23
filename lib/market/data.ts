// Read side of the market-data store. Everything a page or API route needs
// comes from here, and nothing in this file spends a rate-limited API call.
//
// Prices are end of day (the latest session's close). If the Massive key is on
// a paid plan (MASSIVE_PLAN=starter or higher), delayed intraday quotes are
// layered on top for the symbols asked for.

import {
  KEYS,
  getStore,
  readCached,
  type HistoryBlob,
  type MetaBlob,
  type NewsBlob,
  type QuotesBlob,
  type StoredDetails,
  type StoredFinancialPeriod,
  type StoredNews,
  type TickersBlob,
} from "./store"
import { massiveKey, massivePlan } from "./massive"

const DAY_MS = 86_400_000
const SYMBOL_RE = /^[A-Z]{1,5}(\.[A-Z])?$/

export interface EodQuote {
  price: number
  prevClose: number | null
  changePct: number | null
  open: number | null
  high: number | null
  low: number | null
  volume: number | null
  date: string | null // session the price belongs to
  live?: boolean // true when a delayed intraday quote replaced the close
}

export interface Bar {
  t: number // ms timestamp (20:00 UTC on the trading day)
  c: number
}

const norm = (s: string) => s.trim().toUpperCase()
const pct = (price: number, base: number | null) => (base && base > 0 ? ((price - base) / base) * 100 : null)

function seriesToBars(h: HistoryBlob, series: (number | null)[] | undefined): Bar[] {
  if (!series) return []
  const out: Bar[] = []
  for (let i = 0; i < h.days.length; i++) {
    const c = series[i]
    if (c != null && c > 0) out.push({ t: h.days[i] * DAY_MS + 20 * 3_600_000, c })
  }
  return out
}

const askedFor = new Set<string>()

/** Ask the sync job to start tracking a symbol a visitor looked at. */
function want(symbol: string, quotes: QuotesBlob | null): void {
  if (askedFor.has(symbol) || !SYMBOL_RE.test(symbol) || !quotes?.q?.[symbol]) return
  askedFor.add(symbol)
  getStore()
    .put(`${KEYS.wanted}/${symbol}`, 1)
    .catch(() => {})
}

// ─── Quotes ──────────────────────────────────────────────────────────────────

async function liveOverlay(symbols: string[]): Promise<Record<string, { price: number; changePct: number | null }>> {
  const out: Record<string, { price: number; changePct: number | null }> = {}
  const key = massiveKey()
  if (massivePlan() !== "paid" || !key || symbols.length === 0) return out
  try {
    const base = process.env.MASSIVE_API_BASE ?? "https://api.massive.com"
    for (let i = 0; i < symbols.length; i += 100) {
      const r = await fetch(
        `${base}/v2/snapshot/locale/us/markets/stocks/tickers?tickers=${symbols.slice(i, i + 100).join(",")}&apiKey=${key}`,
        { next: { revalidate: 60 } } as RequestInit
      )
      if (!r.ok) continue
      const j = (await r.json()) as {
        tickers?: { ticker: string; todaysChangePerc?: number; lastTrade?: { p?: number }; day?: { c?: number } }[]
      }
      for (const t of j.tickers ?? []) {
        const p = [t.lastTrade?.p, t.day?.c].find((v) => v != null && v > 0)
        if (p != null) out[t.ticker] = { price: p, changePct: t.todaysChangePerc ?? null }
      }
    }
  } catch {
    /* fall back to closes */
  }
  return out
}

export async function getQuotesMap(symbols: string[]): Promise<Record<string, EodQuote>> {
  const list = [...new Set(symbols.map(norm).filter(Boolean))]
  const out: Record<string, EodQuote> = {}
  if (list.length === 0) return out
  const [quotes, live] = await Promise.all([readCached<QuotesBlob>(KEYS.quotes), liveOverlay(list)])
  let history: HistoryBlob | null = null
  for (const sym of list) {
    const row = quotes?.q?.[sym]
    if (row) {
      out[sym] = {
        price: row[0],
        prevClose: row[1],
        changePct: pct(row[0], row[1]),
        open: row[2],
        high: row[3],
        low: row[4],
        volume: row[5],
        date: quotes?.date ?? null,
      }
    } else {
      // Not in the daily file (or it has not been built yet): use stored closes.
      history ??= (await readCached<HistoryBlob>(KEYS.history)) ?? { days: [], s: {} }
      const bars = seriesToBars(history, history.s?.[sym])
      if (bars.length) {
        const last = bars[bars.length - 1]
        const prev = bars.length >= 2 ? bars[bars.length - 2].c : null
        out[sym] = {
          price: last.c,
          prevClose: prev,
          changePct: pct(last.c, prev),
          open: null,
          high: null,
          low: null,
          volume: null,
          date: new Date(last.t).toISOString().slice(0, 10),
        }
      }
    }
    const l = live[sym]
    if (l && out[sym]) out[sym] = { ...out[sym], price: l.price, changePct: l.changePct ?? out[sym].changePct, live: true }
    else if (l) out[sym] = { price: l.price, prevClose: null, changePct: l.changePct, open: null, high: null, low: null, volume: null, date: null, live: true }
  }
  return out
}

/** Symbol -> price, the shape most callers want. */
export async function getPriceMap(symbols: string[]): Promise<Record<string, number>> {
  const quotes = await getQuotesMap(symbols)
  const out: Record<string, number> = {}
  for (const [sym, q] of Object.entries(quotes)) out[sym] = q.price
  return out
}

/** The session the stored closes belong to, e.g. "2026-12-22". */
export async function quotesDate(): Promise<string | null> {
  return (await readCached<QuotesBlob>(KEYS.quotes))?.date || null
}

// ─── History ─────────────────────────────────────────────────────────────────

/** Daily closes, oldest first (up to two years). Empty until the symbol is synced. */
export async function getBars(symbol: string, last?: number): Promise<Bar[]> {
  return (await getBarsMany([symbol], last))[norm(symbol)] ?? []
}

export async function getBarsMany(symbols: string[], last?: number): Promise<Record<string, Bar[]>> {
  const out: Record<string, Bar[]> = {}
  const history = await readCached<HistoryBlob>(KEYS.history)
  let quotes: QuotesBlob | null | undefined
  for (const raw of symbols) {
    const sym = norm(raw)
    const series = history?.s?.[sym]
    if (!series) {
      if (quotes === undefined) quotes = await readCached<QuotesBlob>(KEYS.quotes)
      want(sym, quotes)
      out[sym] = []
      continue
    }
    const bars = seriesToBars(history!, series)
    out[sym] = last ? bars.slice(-last) : bars
  }
  return out
}

// ─── Company details, financials, news, search ───────────────────────────────

export async function getDetails(symbol: string): Promise<StoredDetails | null> {
  const sym = norm(symbol)
  const meta = await readCached<MetaBlob>(KEYS.meta, 30 * 60_000)
  const d = meta?.details?.[sym]
  if (!d || !d.name) return null
  // Keep the market cap current: shares outstanding x latest close.
  if (d.shares) {
    const price = (await getQuotesMap([sym]))[sym]?.price
    if (price) return { ...d, market_cap: d.shares * price }
  }
  return d
}

export async function getDetailsMany(symbols: string[]): Promise<Record<string, StoredDetails>> {
  const meta = await readCached<MetaBlob>(KEYS.meta, 30 * 60_000)
  const list = symbols.map(norm)
  const prices = await getPriceMap(list)
  const out: Record<string, StoredDetails> = {}
  for (const sym of list) {
    const d = meta?.details?.[sym]
    if (!d || !d.name) continue
    out[sym] = d.shares && prices[sym] ? { ...d, market_cap: d.shares * prices[sym] } : d
  }
  return out
}

export async function getStoredFinancials(symbol: string): Promise<StoredFinancialPeriod[]> {
  const meta = await readCached<MetaBlob>(KEYS.meta, 30 * 60_000)
  return meta?.financials?.[norm(symbol)]?.periods ?? []
}

export async function getNewsItems(): Promise<StoredNews[]> {
  return (await readCached<NewsBlob>(KEYS.news))?.items ?? []
}

/** Ticker search over the stored list: exact symbol, symbol prefix, then name. */
export async function searchTickers(
  query: string,
  limit = 8,
  fallback: { symbol: string; name: string }[] = []
): Promise<{ symbol: string; name: string }[]> {
  const q = query.trim().toUpperCase()
  if (!q) return []
  const stored = (await readCached<TickersBlob>(KEYS.tickers, 60 * 60_000))?.list
  const list: [string, string][] = stored?.length ? stored : fallback.map((c) => [c.symbol, c.name])
  const exact: [string, string][] = []
  const prefix: [string, string][] = []
  const nameStart: [string, string][] = []
  const nameHas: [string, string][] = []
  for (const row of list) {
    const sym = row[0]
    const name = row[1].toUpperCase()
    if (sym === q) exact.push(row)
    else if (sym.startsWith(q)) prefix.push(row)
    else if (name.startsWith(q)) nameStart.push(row)
    else if (q.length >= 3 && name.includes(q)) nameHas.push(row)
  }
  prefix.sort((a, b) => a[0].length - b[0].length || a[0].localeCompare(b[0]))
  return [...exact, ...nameStart, ...prefix, ...nameHas].slice(0, limit).map(([symbol, name]) => ({ symbol, name }))
}
