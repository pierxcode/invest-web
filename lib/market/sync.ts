// The market-data sync job: the only code that spends Massive API calls.
//
// Each run does at most `budget` calls (default 4, under the free plan's five
// per minute) and then stops, saving where it got to. Call it about once a
// minute while there is work left and it fills the store on its own:
//
//   1. the latest session's closes for every US stock (one "grouped daily" call)
//   2. splits on that day, so affected price histories are rebuilt
//   3. market news (one call, at most every 50 minutes)
//   4. two years of daily closes for each tracked symbol that has none yet
//   5. the full ticker list, for search (weekly)
//   6. company details, then quarterly financials (monthly per symbol)
//
// Anything the plan does not allow is skipped and retried later, never fatal.

import {
  KEYS,
  getStore,
  clearReadCache,
  type HistoryBlob,
  type MetaBlob,
  type NewsBlob,
  type QuoteRow,
  type QuotesBlob,
  type StoredFinancialPeriod,
  type StoredNews,
  type Store,
  type TickersBlob,
} from "./store"
import { massiveFetch, type MassiveFetch, type MassiveResult } from "./massive"

const DAY_MS = 86_400_000
const MIN = 60_000

export const SYMBOL_RE = /^[A-Z]{1,5}(\.[A-Z])?$/

export interface SyncState {
  lastRun?: number
  lastDailyDate?: string
  newsAt?: number
  tickersAt?: number
  tickersCursor?: string | null
  blocked?: Record<string, number> // feature -> do not retry before this time
  redo?: string[] // symbols whose history must be rebuilt (splits)
  noHistory?: Record<string, number> // symbols the API has no bars for
  histAt?: Record<string, number> // epoch day each history was last fetched
}

export interface SyncOptions {
  universe: string[]
  budget?: number
  now?: Date
  fetcher?: MassiveFetch
  store?: Store
  force?: boolean
}

export interface SyncReport {
  ok: boolean
  skipped?: string
  calls: number
  idle: boolean
  rateLimited: boolean
  did: string[]
  quotesDate?: string
  pending: { history: number; details: number; financials: number }
}

// ─── Dates ───────────────────────────────────────────────────────────────────

export const epochDay = (date: string): number => Math.round(Date.parse(date + "T00:00:00Z") / DAY_MS)
export const dayToDate = (day: number): string => new Date(day * DAY_MS).toISOString().slice(0, 10)
const isWeekday = (date: string): boolean => {
  const d = new Date(date + "T00:00:00Z").getUTCDay()
  return d !== 0 && d !== 6
}
const addDays = (date: string, n: number): string => dayToDate(epochDay(date) + n)

/** The most recent session whose closing prices should exist by `now`. */
export function latestSession(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00"
  let date = `${get("year")}-${get("month")}-${get("day")}`
  const minutes = (Number(get("hour")) % 24) * 60 + Number(get("minute"))
  if (minutes < 16 * 60 + 20) date = addDays(date, -1) // before ~4:20pm New York
  while (!isWeekday(date)) date = addDays(date, -1)
  return date
}

function weekdaysAfter(from: string, through: string): string[] {
  const out: string[] = []
  for (let d = addDays(from, 1); d <= through; d = addDays(d, 1)) if (isWeekday(d)) out.push(d)
  return out
}

// ─── History grid ────────────────────────────────────────────────────────────

/** Index of `day` in the grid, inserting it (and a gap in every series) if new. */
export function ensureDay(h: HistoryBlob, day: number): number {
  let lo = 0
  let hi = h.days.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (h.days[mid] < day) lo = mid + 1
    else hi = mid
  }
  if (h.days[lo] === day) return lo
  h.days.splice(lo, 0, day)
  for (const sym in h.s) h.s[sym].splice(lo, 0, null)
  return lo
}

const round = (n: number): number => Math.round(n * 10_000) / 10_000

class Stop extends Error {}

// ─── The job ─────────────────────────────────────────────────────────────────

export async function runSync(opts: SyncOptions): Promise<SyncReport> {
  const store = opts.store ?? getStore()
  const fetcher = opts.fetcher ?? massiveFetch
  const budget = opts.budget ?? 4
  const now = opts.now ?? new Date()
  const nowMs = now.getTime()

  const report: SyncReport = {
    ok: true,
    calls: 0,
    idle: false,
    rateLimited: false,
    did: [],
    pending: { history: 0, details: 0, financials: 0 },
  }

  const state = (await store.get<SyncState>(KEYS.state)) ?? {}
  if (!opts.force && state.lastRun && nowMs - state.lastRun < 50_000) {
    return { ...report, skipped: "cooldown" }
  }
  state.lastRun = nowMs
  state.blocked ??= {}
  state.redo ??= []
  state.noHistory ??= {}
  state.histAt ??= {}
  await store.put(KEYS.state, state)

  const api = async (path: string): Promise<MassiveResult> => {
    if (report.calls >= budget) throw new Stop()
    report.calls++
    const res = await fetcher(path)
    if (!res.ok && res.reason === "rate_limited") {
      report.rateLimited = true
      throw new Stop()
    }
    return res
  }
  const blocked = (feature: string) => (state.blocked![feature] ?? 0) > nowMs
  const block = (feature: string, ms: number) => {
    state.blocked![feature] = nowMs + ms
    report.did.push(`${feature}: not available on this plan, retrying later`)
  }

  // Blobs are loaded on first use and written back only if changed.
  const blobs: Record<string, { value: unknown; dirty: boolean }> = {}
  const load = async <T>(key: string, empty: T): Promise<T> => {
    if (!blobs[key]) blobs[key] = { value: (await store.get<T>(key)) ?? empty, dirty: false }
    return blobs[key].value as T
  }
  const touch = (key: string) => {
    blobs[key].dirty = true
  }

  const history = await load<HistoryBlob>(KEYS.history, { days: [], s: {} })
  const meta = await load<MetaBlob>(KEYS.meta, { details: {}, financials: {} })
  history.s ??= {}
  history.days ??= []
  meta.details ??= {}
  meta.financials ??= {}

  // Symbols a visitor asked for that are not tracked yet.
  const wantedKeys = await store.list(KEYS.wanted)
  const wanted = wantedKeys.map((k) => k.slice(KEYS.wanted.length + 1)).filter((s) => SYMBOL_RE.test(s))
  const universe = [...new Set([...opts.universe.map((s) => s.toUpperCase()), ...wanted])].filter((s) =>
    SYMBOL_RE.test(s)
  )
  const tracked = () => [...new Set([...universe, ...Object.keys(history.s)])]

  const target = latestSession(now)
  const targetDay = epochDay(target)
  let budgetLeft = true

  try {
    // 1 + 2. Daily closes for every stock, then splits on that day.
    if (!blocked("grouped")) {
      let dates: string[]
      if (!state.lastDailyDate) {
        dates = weekdaysAfter(addDays(target, -4), target).slice(-2) // two sessions: price + change
      } else {
        dates = weekdaysAfter(state.lastDailyDate, target)
        if (dates.length > 8) {
          // The job was off for a while: rebuild histories instead of leaving a hole.
          history.days = []
          history.s = {}
          state.histAt = {}
          touch(KEYS.history)
          dates = dates.slice(-2)
          report.did.push("long gap: histories will be rebuilt")
        }
      }
      for (const date of dates) {
        const res = await api(`/v2/aggs/grouped/locale/us/market/stocks/${date}?adjusted=true`)
        if (!res.ok) {
          // The newest session is refused until its data is published; an older
          // one being refused means the plan has no grouped endpoint at all.
          if (res.reason === "not_authorized" && date !== target) block("grouped", DAY_MS)
          break
        }
        const rows: { T?: string; o?: number; h?: number; l?: number; c?: number; v?: number }[] =
          res.data?.results ?? []
        if (rows.length === 0) {
          if (date === target) break // not published yet
          state.lastDailyDate = date // market holiday
          continue
        }
        const quotes = await load<QuotesBlob>(KEYS.quotes, { date: "", q: {} })
        const prev = quotes.q ?? {}
        const sameDay = quotes.date === date
        const next: Record<string, QuoteRow> = { ...prev }
        const idx = ensureDay(history, epochDay(date))
        for (const r of rows) {
          const sym = r.T
          if (!sym || !SYMBOL_RE.test(sym) || !(r.c && r.c > 0)) continue
          const before = prev[sym]
          const prevClose = before ? (sameDay ? before[1] : before[0]) : null
          next[sym] = [round(r.c), prevClose, round(r.o ?? r.c), round(r.h ?? r.c), round(r.l ?? r.c), Math.round(r.v ?? 0)]
          const series = history.s[sym]
          if (series) series[idx] = round(r.c)
        }
        quotes.date = date
        quotes.q = next
        touch(KEYS.quotes)
        touch(KEYS.history)
        state.lastDailyDate = date
        report.did.push(`closes ${date} (${rows.length} tickers)`)

        if (!blocked("splits")) {
          const sp = await api(`/v3/reference/splits?execution_date=${date}&limit=1000`)
          if (sp.ok) {
            for (const s of (sp.data?.results ?? []) as { ticker?: string }[]) {
              if (s.ticker && history.s[s.ticker] && !state.redo!.includes(s.ticker)) state.redo!.push(s.ticker)
            }
          } else if (sp.reason === "not_authorized") block("splits", 7 * DAY_MS)
        }
      }
    }

    // 3. News.
    if (!blocked("news") && nowMs - (state.newsAt ?? 0) > 50 * MIN) {
      const res = await api(`/v2/reference/news?order=desc&limit=1000&sort=published_utc`)
      if (res.ok) {
        const items: StoredNews[] = ((res.data?.results ?? []) as Record<string, any>[]) // eslint-disable-line @typescript-eslint/no-explicit-any
          .filter((r) => r.id && r.title && r.article_url)
          .slice(0, 600)
          .map((r) => ({
            id: String(r.id),
            title: String(r.title),
            publisher: r.publisher?.name ?? "Newswire",
            publisherLogo: r.publisher?.logo_url,
            url: String(r.article_url),
            published: String(r.published_utc ?? ""),
            tickers: ((r.tickers ?? []) as string[]).slice(0, 8),
            image: r.image_url,
            description: typeof r.description === "string" ? r.description.slice(0, 320) : undefined,
          }))
        if (items.length) {
          blobs[KEYS.news] = { value: { at: nowMs, items } satisfies NewsBlob, dirty: true }
          report.did.push(`news (${items.length})`)
        }
        state.newsAt = nowMs
      } else if (res.reason === "not_authorized") block("news", 7 * DAY_MS)
    }

    // 4. Price history for tracked symbols.
    if (!blocked("range")) {
      const noBars = (s: string) => nowMs - (state.noHistory![s] ?? 0) < 30 * DAY_MS
      let queue = [...state.redo!, ...universe.filter((s) => !history.s[s] && !noBars(s))]
      if (blocked("grouped")) {
        // No market-wide daily call on this plan: refresh histories one by one, oldest first.
        const stale = tracked()
          .filter((s) => history.s[s] && (state.histAt![s] ?? 0) < targetDay)
          .sort((a, b) => (state.histAt![a] ?? 0) - (state.histAt![b] ?? 0))
        queue = [...queue, ...stale]
      }
      queue = [...new Set(queue)]
      const from = addDays(target, -730)
      for (const sym of queue) {
        const res = await api(`/v2/aggs/ticker/${sym}/range/1/day/${from}/${target}?adjusted=true&sort=asc&limit=5000`)
        if (!res.ok && res.reason === "not_authorized") {
          block("range", DAY_MS)
          break
        }
        if (!res.ok && res.reason === "error") continue // transient: try again next run
        state.redo = state.redo!.filter((s) => s !== sym)
        const bars = res.ok ? ((res.data?.results ?? []) as { t: number; c: number }[]).filter((b) => b.c > 0) : []
        if (bars.length === 0) {
          if (!history.s[sym]) state.noHistory![sym] = nowMs
        } else {
          for (const b of bars) ensureDay(history, Math.floor(b.t / DAY_MS))
          const series: (number | null)[] = new Array(history.days.length).fill(null)
          for (const b of bars) series[ensureDay(history, Math.floor(b.t / DAY_MS))] = round(b.c)
          history.s[sym] = series
          state.histAt![sym] = targetDay
          delete state.noHistory![sym]
          touch(KEYS.history)
          report.did.push(`history ${sym}`)
        }
        if (wanted.includes(sym)) await store.remove([`${KEYS.wanted}/${sym}`])
      }
    }

    // 5. Ticker list for search.
    if (!blocked("tickers") && (state.tickersCursor || nowMs - (state.tickersAt ?? 0) > 7 * DAY_MS)) {
      const partial = state.tickersCursor ? await load<[string, string][]>(KEYS.tickersPartial, []) : []
      blobs[KEYS.tickersPartial] = { value: partial, dirty: true }
      let url: string | null =
        state.tickersCursor ?? `/v3/reference/tickers?market=stocks&active=true&order=asc&sort=ticker&limit=1000`
      while (url) {
        const res = await api(url)
        if (!res.ok) {
          if (res.reason === "not_authorized") block("tickers", 7 * DAY_MS)
          state.tickersCursor = null
          break
        }
        for (const t of (res.data?.results ?? []) as { ticker?: string; name?: string }[]) {
          if (t.ticker && t.name && SYMBOL_RE.test(t.ticker)) partial.push([t.ticker, t.name])
        }
        url = (res.data?.next_url as string | undefined) ?? null
        state.tickersCursor = url
        if (!url) {
          blobs[KEYS.tickers] = { value: { at: nowMs, list: partial } satisfies TickersBlob, dirty: true }
          blobs[KEYS.tickersPartial] = { value: [], dirty: true }
          state.tickersAt = nowMs
          report.did.push(`ticker list (${partial.length})`)
        }
      }
    }

    // 6. Company details, then financials.
    if (!blocked("details")) {
      for (const sym of tracked().filter((s) => nowMs - (meta.details[s]?.at ?? 0) > 30 * DAY_MS)) {
        const res = await api(`/v3/reference/tickers/${sym}`)
        if (!res.ok && res.reason === "not_authorized") {
          block("details", 7 * DAY_MS)
          break
        }
        if (!res.ok && res.reason === "error") continue
        const d = res.ok ? res.data?.results : null
        meta.details[sym] = d
          ? {
              name: d.name ?? "",
              description: d.description,
              market_cap: d.market_cap,
              shares: d.weighted_shares_outstanding ?? d.share_class_shares_outstanding,
              total_employees: d.total_employees,
              homepage_url: d.homepage_url,
              primary_exchange: d.primary_exchange,
              currency_name: d.currency_name,
              at: nowMs,
            }
          : { name: "", at: nowMs }
        touch(KEYS.meta)
      }
    }
    if (!blocked("financials")) {
      for (const sym of tracked().filter((s) => nowMs - (meta.financials[s]?.at ?? 0) > 45 * DAY_MS)) {
        const res = await api(
          `/vX/reference/financials?ticker=${sym}&timeframe=quarterly&limit=9&order=desc&sort=period_of_report_date`
        )
        if (!res.ok && res.reason === "not_authorized") {
          block("financials", 7 * DAY_MS)
          break
        }
        if (!res.ok && res.reason === "error") continue
        const periods: StoredFinancialPeriod[] = res.ok
          ? ((res.data?.results ?? []) as Record<string, any>[]) // eslint-disable-line @typescript-eslint/no-explicit-any
              .map((row) => {
                const inc = row.financials?.income_statement ?? {}
                const fy = String(row.fiscal_year ?? "").slice(-2)
                const fp = String(row.fiscal_period ?? "")
                const rev = inc.revenues?.value
                const eps = inc.diluted_earnings_per_share?.value ?? inc.basic_earnings_per_share?.value
                return {
                  label: fy ? `${fp} '${fy}` : fp,
                  revenue: typeof rev === "number" ? rev : null,
                  eps: typeof eps === "number" ? eps : null,
                  netIncome: typeof inc.net_income_loss?.value === "number" ? inc.net_income_loss.value : null,
                }
              })
              .filter((p) => p.revenue != null || p.eps != null)
              .reverse()
              .slice(-8)
          : []
        meta.financials[sym] = { periods, at: nowMs }
        touch(KEYS.meta)
      }
    }
  } catch (err) {
    if (!(err instanceof Stop)) {
      report.ok = false
      report.did.push(`error: ${String(err)}`)
    }
    budgetLeft = false
  } finally {
    for (const [key, blob] of Object.entries(blobs)) if (blob.dirty) await store.put(key, blob.value)
    await store.put(KEYS.state, state)
    clearReadCache()
  }

  const all = tracked()
  report.pending = {
    history: universe.filter((s) => !history.s[s] && !(nowMs - (state.noHistory![s] ?? 0) < 30 * DAY_MS)).length,
    details: blocked("details") ? 0 : all.filter((s) => !meta.details[s]).length,
    financials: blocked("financials") ? 0 : all.filter((s) => !meta.financials[s]).length,
  }
  report.quotesDate = state.lastDailyDate
  report.idle = budgetLeft && report.ok
  return report
}
