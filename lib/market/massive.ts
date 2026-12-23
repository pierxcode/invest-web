// Thin client for the Massive (formerly Polygon.io) REST API.
//
// Only the sync job should call this. The free "Stocks Basic" plan allows five
// calls a minute and end-of-day data, so every call is budgeted by the caller.

const BASE = process.env.MASSIVE_API_BASE ?? "https://api.massive.com"

export function massiveKey(): string {
  return process.env.MASSIVE_API_KEY ?? process.env.POLYGON_API_KEY ?? ""
}

/** "basic" (free, end of day) unless MASSIVE_PLAN says the key is on a paid plan. */
export function massivePlan(): "basic" | "paid" {
  const plan = (process.env.MASSIVE_PLAN ?? "basic").toLowerCase()
  return plan === "basic" || plan === "free" ? "basic" : "paid"
}

export type MassiveResult =
  | { ok: true; data: any } // eslint-disable-line @typescript-eslint/no-explicit-any
  | { ok: false; status: number; reason: "rate_limited" | "not_authorized" | "not_found" | "error" }

export type MassiveFetch = (pathAndQuery: string) => Promise<MassiveResult>

export const massiveFetch: MassiveFetch = async (pathAndQuery) => {
  const key = massiveKey()
  if (!key) return { ok: false, status: 0, reason: "error" }
  const url = pathAndQuery.startsWith("http") ? pathAndQuery : BASE + pathAndQuery
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" })
    if (r.status === 429) return { ok: false, status: 429, reason: "rate_limited" }
    if (r.status === 401 || r.status === 403) return { ok: false, status: r.status, reason: "not_authorized" }
    if (r.status === 404) return { ok: false, status: 404, reason: "not_found" }
    if (!r.ok) return { ok: false, status: r.status, reason: "error" }
    const data = await r.json()
    if (data?.status === "NOT_AUTHORIZED") return { ok: false, status: 403, reason: "not_authorized" }
    return { ok: true, data }
  } catch {
    return { ok: false, status: 0, reason: "error" }
  }
}
