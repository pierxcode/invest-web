// Run with: npm test
import { test } from "node:test"
import assert from "node:assert/strict"
import { MemoryStore, KEYS, setStore, type HistoryBlob, type QuotesBlob, type MetaBlob, type TickersBlob } from "./store"
import { runSync, latestSession, ensureDay, epochDay, type SyncState } from "./sync"
import type { MassiveFetch, MassiveResult } from "./massive"
import { getQuotesMap, getBars, getDetails, searchTickers, getBarsMany } from "./data"

const DAY = 86_400_000
const ok = (data: unknown): MassiveResult => ({ ok: true, data })

/** A fake Massive API: closes depend on the symbol and the day, so they are checkable. */
function fakeApi(opts: { denyToday?: string; deny?: RegExp; splitOn?: Record<string, string[]> } = {}) {
  const calls: string[] = []
  const price = (sym: string, day: number) => 100 + sym.charCodeAt(0) + (day % 50)
  const fetcher: MassiveFetch = async (path) => {
    calls.push(path)
    if (opts.deny?.test(path)) return { ok: false, status: 403, reason: "not_authorized" }
    let m = path.match(/grouped\/locale\/us\/market\/stocks\/(\d{4}-\d{2}-\d{2})/)
    if (m) {
      if (m[1] === opts.denyToday) return { ok: false, status: 403, reason: "not_authorized" }
      const d = epochDay(m[1])
      if (m[1] === "2026-12-25") return ok({ results: [] }) // holiday
      return ok({
        results: ["AAPL", "MSFT", "SPY", "ZZZZ", "BRK.B", "BACpK"].map((T) => ({ T, o: 1, h: 2, l: 0.5, c: price(T, d), v: 1000 })),
      })
    }
    m = path.match(/reference\/splits\?execution_date=(\d{4}-\d{2}-\d{2})/)
    if (m) return ok({ results: (opts.splitOn?.[m[1]] ?? []).map((ticker) => ({ ticker })) })
    if (path.includes("/v2/reference/news")) {
      return ok({ results: [{ id: "n1", title: "Apple news", article_url: "https://x.test/a", published_utc: "2026-12-22T10:00:00Z", tickers: ["AAPL"], publisher: { name: "Wire" } }] })
    }
    m = path.match(/aggs\/ticker\/([A-Z.]+)\/range\/1\/day\/(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})/)
    if (m) {
      if (m[1] === "NOPE") return ok({ results: [] })
      const results = []
      for (let d = epochDay(m[3]) - 30; d <= epochDay(m[3]); d++) {
        const wd = new Date(d * DAY).getUTCDay()
        if (wd !== 0 && wd !== 6 && d !== epochDay("2026-12-25")) results.push({ t: d * DAY + 5 * 3_600_000, c: price(m[1], d) })
      }
      return ok({ results })
    }
    if (path.includes("cursor=abc")) return ok({ results: [{ ticker: "MSFT", name: "Microsoft Corp" }] })
    if (path.includes("/v3/reference/tickers?")) {
      return ok({ results: [{ ticker: "AAPL", name: "Apple Inc." }, { ticker: "APP", name: "AppLovin" }], next_url: "https://api.massive.com/v3/reference/tickers?cursor=abc" })
    }
    m = path.match(/\/v3\/reference\/tickers\/([A-Z.]+)$/)
    if (m) return ok({ results: { name: m[1] + " Inc", weighted_shares_outstanding: 1000, market_cap: 1 } })
    if (path.includes("/vX/reference/financials")) {
      return ok({ results: [{ fiscal_period: "Q3", fiscal_year: 2026, financials: { income_statement: { revenues: { value: 10 }, diluted_earnings_per_share: { value: 1.5 } } } }] })
    }
    return { ok: false, status: 404, reason: "not_found" }
  }
  return { fetcher, calls }
}

// Tuesday 22 Dec 2026, 23:00 UTC = 6pm New York: that day's closes are due.
const T0 = new Date("2026-12-22T23:00:00Z")
const at = (minutes: number) => new Date(T0.getTime() + minutes * 60_000)

test("latestSession: before the close, weekends, and after the close", () => {
  assert.equal(latestSession(new Date("2026-12-22T23:00:00Z")), "2026-12-22")
  assert.equal(latestSession(new Date("2026-12-22T15:00:00Z")), "2026-12-21") // 10am NY Tuesday
  assert.equal(latestSession(new Date("2026-12-20T15:00:00Z")), "2026-12-18") // Sunday -> Friday
  assert.equal(latestSession(new Date("2026-12-21T12:00:00Z")), "2026-12-18") // Monday morning -> Friday
})

test("ensureDay keeps every series aligned when a day is inserted in the middle", () => {
  const h: HistoryBlob = { days: [10, 12], s: { A: [1, 3] } }
  assert.equal(ensureDay(h, 11), 1)
  assert.deepEqual(h.days, [10, 11, 12])
  assert.deepEqual(h.s.A, [1, null, 3])
  assert.equal(ensureDay(h, 12), 2)
  assert.equal(h.days.length, 3)
})

test("a run never spends more than its budget, and repeated runs fill the store", async () => {
  const store = new MemoryStore()
  setStore(store)
  const { fetcher, calls } = fakeApi()
  const universe = ["SPY", "AAPL", "MSFT", "NOPE"]

  const first = await runSync({ universe, store, fetcher, now: at(0) })
  assert.equal(first.calls, 4)
  assert.equal(calls.length, 4)
  assert.equal(first.idle, false)

  // Two sessions of closes were loaded first: price and previous close.
  const quotes = (await store.get<QuotesBlob>(KEYS.quotes))!
  assert.equal(quotes.date, "2026-12-22")
  const d22 = epochDay("2026-12-22")
  assert.deepEqual(quotes.q.AAPL, [100 + 65 + (d22 % 50), 100 + 65 + ((d22 - 1) % 50), 1, 2, 0.5, 1000])
  assert.ok(quotes.q["BRK.B"], "class shares are kept")
  assert.equal(quotes.q.BACpK, undefined, "preferred/odd tickers are dropped")

  // A second call inside the cooldown does nothing.
  const tooSoon = await runSync({ universe, store, fetcher, now: at(0.5) })
  assert.equal(tooSoon.skipped, "cooldown")
  assert.equal(calls.length, 4)

  let report = first
  for (let i = 1; i <= 12 && !report.idle; i++) {
    const before = calls.length
    report = await runSync({ universe, store, fetcher, now: at(i) })
    assert.ok(calls.length - before <= 4, "budget respected")
  }
  assert.equal(report.idle, true)
  assert.deepEqual(report.pending, { history: 0, details: 0, financials: 0 })

  const history = (await store.get<HistoryBlob>(KEYS.history))!
  assert.deepEqual(Object.keys(history.s).sort(), ["AAPL", "MSFT", "SPY"])
  for (const sym of ["AAPL", "MSFT", "SPY"]) assert.equal(history.s[sym].length, history.days.length)
  const state = (await store.get<SyncState>(KEYS.state))!
  assert.ok(state.noHistory!.NOPE, "symbols without bars are not retried every run")
  assert.equal((await store.get<TickersBlob>(KEYS.tickers))!.list.length, 3)
  const meta = (await store.get<MetaBlob>(KEYS.meta))!
  assert.equal(meta.financials.AAPL.periods[0].label, "Q3 '26")

  // Once idle, a later run in the same hour spends nothing.
  const before = calls.length
  const quiet = await runSync({ universe, store, fetcher, now: at(20) })
  assert.equal(quiet.idle, true)
  assert.equal(calls.length - before, 0)

  // Readers see the data without any API call.
  const q = await getQuotesMap(["aapl", "ZZZZ", "UNKNOWN"])
  assert.equal(q.AAPL.price, 100 + 65 + (d22 % 50))
  assert.ok(Math.abs(q.AAPL.changePct! - ((q.AAPL.price - q.AAPL.prevClose!) / q.AAPL.prevClose!) * 100) < 1e-9)
  assert.equal(q.ZZZZ.date, "2026-12-22")
  assert.equal(q.UNKNOWN, undefined)
  const bars = await getBars("AAPL")
  assert.ok(bars.length >= 20)
  assert.equal(bars[bars.length - 1].c, q.AAPL.price)
  assert.equal(new Date(bars[bars.length - 1].t).toISOString().slice(0, 10), "2026-12-22")
  const details = (await getDetails("AAPL"))!
  assert.equal(details.market_cap, 1000 * q.AAPL.price, "market cap follows the latest close")
  assert.deepEqual((await searchTickers("app")).map((r) => r.symbol), ["APP", "AAPL"])
  assert.deepEqual((await searchTickers("micro")).map((r) => r.symbol), ["MSFT"])
  assert.equal(calls.length - before, 0)
})

test("the next sessions are appended, holidays are skipped, splits trigger a rebuild", async () => {
  const store = new MemoryStore()
  setStore(store)
  const universe = ["SPY", "AAPL"]
  let api = fakeApi()
  for (let i = 0; i < 8; i++) await runSync({ universe, store, fetcher: api.fetcher, now: at(i) })
  const daysBefore = (await store.get<HistoryBlob>(KEYS.history))!.days.length

  // Monday 28 Dec, after the close: 23rd, 24th, (25th holiday), 28th are due. AAPL splits on the 24th.
  api = fakeApi({ splitOn: { "2026-12-24": ["AAPL", "NOTTRACKED"] } })
  const monday = new Date("2026-12-28T23:00:00Z")
  let report = await runSync({ universe, store, fetcher: api.fetcher, now: monday })
  for (let i = 1; i < 6 && !report.idle; i++) {
    report = await runSync({ universe, store, fetcher: api.fetcher, now: new Date(monday.getTime() + i * 60_000) })
  }
  assert.equal(report.idle, true)
  assert.equal(report.quotesDate, "2026-12-28")
  const history = (await store.get<HistoryBlob>(KEYS.history))!
  assert.equal(history.days.length, daysBefore + 3, "three sessions added, the holiday is not a session")
  assert.ok(!history.days.includes(epochDay("2026-12-25")))
  const spy = history.s.SPY
  assert.equal(spy[spy.length - 1], 100 + 83 + (epochDay("2026-12-28") % 50))
  assert.ok(api.calls.some((c) => c.includes("/aggs/ticker/AAPL/range")), "split symbol history is refetched")
  assert.ok(!api.calls.some((c) => c.includes("/aggs/ticker/SPY/range")), "others are not")
  const quotes = (await store.get<QuotesBlob>(KEYS.quotes))!
  assert.equal(quotes.q.SPY[1], 100 + 83 + (epochDay("2026-12-24") % 50), "previous close is the prior session")
})

test("today's closes not published yet: nothing breaks and it is retried", async () => {
  const store = new MemoryStore()
  setStore(store)
  const api = fakeApi({ denyToday: "2026-12-22" })
  const r = await runSync({ universe: ["SPY"], store, fetcher: api.fetcher, now: T0 })
  assert.equal(r.ok, true)
  assert.equal(r.quotesDate, "2026-12-21")
  const state = (await store.get<SyncState>(KEYS.state))!
  assert.equal(state.blocked!.grouped, undefined, "not treated as a plan limit")
  const later = fakeApi()
  const r2 = await runSync({ universe: ["SPY"], store, fetcher: later.fetcher, now: at(120) })
  assert.equal(r2.quotesDate, "2026-12-22")
})

test("endpoints the plan refuses are skipped; quotes then come from stored history", async () => {
  const store = new MemoryStore()
  setStore(store)
  const api = fakeApi({ deny: /grouped|financials|reference\/news|reference\/splits/ })
  let report = await runSync({ universe: ["SPY", "AAPL"], store, fetcher: api.fetcher, now: at(0) })
  for (let i = 1; i < 10 && !report.idle; i++) {
    report = await runSync({ universe: ["SPY", "AAPL"], store, fetcher: api.fetcher, now: at(i) })
  }
  assert.equal(report.ok, true)
  assert.equal(report.idle, true)
  const state = (await store.get<SyncState>(KEYS.state))!
  assert.ok(state.blocked!.financials && state.blocked!.grouped && state.blocked!.news)
  const q = await getQuotesMap(["AAPL"])
  assert.equal(q.AAPL.date, "2026-12-22")
  assert.ok(q.AAPL.changePct != null)
  // Refused endpoints are not hammered on every run.
  const before = api.calls.length
  await runSync({ universe: ["SPY", "AAPL"], store, fetcher: api.fetcher, now: at(30) })
  assert.equal(api.calls.length - before, 0)
})

test("a rate-limit response stops the run and keeps what was saved", async () => {
  const store = new MemoryStore()
  setStore(store)
  const inner = fakeApi()
  let n = 0
  const fetcher: MassiveFetch = async (p) => (++n === 3 ? { ok: false, status: 429, reason: "rate_limited" } : inner.fetcher(p))
  const r = await runSync({ universe: ["SPY"], store, fetcher, now: T0 })
  assert.equal(r.rateLimited, true)
  assert.equal(r.idle, false)
  assert.equal(r.calls, 3)
  assert.ok((await store.get<QuotesBlob>(KEYS.quotes))!.q.SPY)
})

test("a symbol a visitor looks up gets tracked on the next run", async () => {
  const store = new MemoryStore()
  setStore(store)
  const api = fakeApi()
  for (let i = 0; i < 6; i++) await runSync({ universe: ["SPY"], store, fetcher: api.fetcher, now: at(i) })
  assert.deepEqual((await getBarsMany(["ZZZZ"])).ZZZZ, [])
  await new Promise((r) => setTimeout(r, 10))
  assert.deepEqual(await store.list(KEYS.wanted), ["wanted/ZZZZ"])
  for (let i = 60; i < 64; i++) await runSync({ universe: ["SPY"], store, fetcher: api.fetcher, now: at(i) })
  assert.ok((await getBars("ZZZZ")).length > 0)
  assert.deepEqual(await store.list(KEYS.wanted), [])
})
