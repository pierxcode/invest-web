// Persistent JSON store for market data, backed by a private Supabase Storage
// bucket (created on first write, so there is no schema migration to run).
//
// The sync job (./sync.ts) is the only writer. Pages and API routes only read,
// through a short per-instance memory cache, so no visitor request ever spends
// one of the five API calls per minute the free data plan allows.

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

export interface Store {
  get<T>(key: string): Promise<T | null>
  put(key: string, value: unknown): Promise<void>
  list(prefix: string): Promise<string[]>
  remove(keys: string[]): Promise<void>
}

const BUCKET = process.env.MARKET_DATA_BUCKET ?? "market-data"

class SupabaseStore implements Store {
  private db: SupabaseClient | null = null

  private client(): SupabaseClient | null {
    if (this.db) return this.db
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return null
    this.db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    return this.db
  }

  async get<T>(key: string): Promise<T | null> {
    const db = this.client()
    if (!db) return null
    try {
      const { data, error } = await db.storage.from(BUCKET).download(key)
      if (error || !data) return null
      return JSON.parse(await data.text()) as T
    } catch {
      return null
    }
  }

  async put(key: string, value: unknown): Promise<void> {
    const db = this.client()
    if (!db) throw new Error("market store: Supabase is not configured")
    const body = JSON.stringify(value)
    const upload = () =>
      db.storage.from(BUCKET).upload(key, body, { upsert: true, contentType: "application/json", cacheControl: "0" })
    let { error } = await upload()
    if (error && /bucket.*not.*found/i.test(error.message)) {
      await db.storage.createBucket(BUCKET, { public: false })
      ;({ error } = await upload())
    }
    if (error) throw new Error(`market store: could not write ${key}: ${error.message}`)
  }

  async list(prefix: string): Promise<string[]> {
    const db = this.client()
    if (!db) return []
    const { data } = await db.storage.from(BUCKET).list(prefix, { limit: 1000 })
    return (data ?? []).map((f) => `${prefix}/${f.name}`)
  }

  async remove(keys: string[]): Promise<void> {
    const db = this.client()
    if (!db || keys.length === 0) return
    await db.storage.from(BUCKET).remove(keys)
  }
}

/** In-memory store, used by the tests. */
export class MemoryStore implements Store {
  data = new Map<string, string>()
  async get<T>(key: string): Promise<T | null> {
    const raw = this.data.get(key)
    return raw == null ? null : (JSON.parse(raw) as T)
  }
  async put(key: string, value: unknown): Promise<void> {
    this.data.set(key, JSON.stringify(value))
  }
  async list(prefix: string): Promise<string[]> {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix + "/"))
  }
  async remove(keys: string[]): Promise<void> {
    keys.forEach((k) => this.data.delete(k))
  }
}

let active: Store = new SupabaseStore()
const cache = new Map<string, { at: number; value: unknown }>()

export function getStore(): Store {
  return active
}

/** Swap the backing store (tests). Clears the read cache. */
export function setStore(store: Store): void {
  active = store
  cache.clear()
}

export function clearReadCache(): void {
  cache.clear()
}

/** Cached read for pages and routes. Misses are cached briefly too. */
export async function readCached<T>(key: string, ttlMs = 5 * 60_000): Promise<T | null> {
  const hit = cache.get(key)
  const now = Date.now()
  if (hit && now - hit.at < (hit.value == null ? 30_000 : ttlMs)) return hit.value as T | null
  const value = await active.get<T>(key)
  cache.set(key, { at: now, value })
  return value
}

// ─── Stored shapes ───────────────────────────────────────────────────────────

/** [close, previous close, open, high, low, volume] for the latest session. */
export type QuoteRow = [number, number | null, number, number, number, number]

export interface QuotesBlob {
  date: string // YYYY-MM-DD of the session these closes belong to
  q: Record<string, QuoteRow>
}

export interface HistoryBlob {
  days: number[] // trading days as days since the Unix epoch, ascending
  s: Record<string, (number | null)[]> // closes aligned to `days`
}

export interface StoredDetails {
  name: string
  description?: string
  market_cap?: number
  shares?: number
  total_employees?: number
  homepage_url?: string
  primary_exchange?: string
  currency_name?: string
  at: number
}

export interface StoredFinancialPeriod {
  label: string
  revenue: number | null
  eps: number | null
  netIncome?: number | null
}

export interface MetaBlob {
  details: Record<string, StoredDetails>
  financials: Record<string, { periods: StoredFinancialPeriod[]; at: number }>
}

export interface StoredNews {
  id: string
  title: string
  publisher: string
  publisherLogo?: string
  url: string
  published: string
  tickers: string[]
  image?: string
  description?: string
}

export interface NewsBlob {
  at: number
  items: StoredNews[]
}

export interface TickersBlob {
  at: number
  list: [string, string][] // [symbol, name]
}

export const KEYS = {
  quotes: "quotes.json",
  history: "history.json",
  meta: "meta.json",
  news: "news.json",
  tickers: "tickers.json",
  tickersPartial: "tickers.partial.json",
  state: "state.json",
  wanted: "wanted", // folder of marker objects: symbols a visitor asked for
} as const
