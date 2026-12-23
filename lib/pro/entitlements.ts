// Invest Pro entitlements.
//
// The app buys the subscription with StoreKit, then posts the signed
// transaction to /api/pro/verify. We verify Apple's signature and record
// "this user is Pro until <date>" in the private storage bucket. The app
// re-posts on every launch, so renewals extend the date and lapsed or refunded
// subscriptions simply run out.

import { getStore, type Store } from "../market/store"
import { verifyAppleJws, type VerifyOptions } from "./apple"

export interface ProRecord {
  productId: string
  expiresAt: number // ms
  originalTransactionId: string
  environment?: string
  updatedAt: number
}

export const proConfig = () => ({
  bundleId: process.env.APP_BUNDLE_ID ?? "com.pierstein.simon",
  productIds: (process.env.PRO_PRODUCT_IDS ?? "com.pierstein.simon.pro.yearly").split(",").map((s) => s.trim()),
  dailyLimit: Number(process.env.PRO_DAILY_AI_LIMIT ?? 100),
  supportDailyLimit: Number(process.env.SUPPORT_DAILY_AI_LIMIT ?? 15),
})

const safeId = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, "")
const proKey = (userId: string) => `pro/${safeId(userId)}.json`
const txKey = (txId: string) => `pro-tx/${safeId(txId)}.json`

export async function getPro(userId: string, now = Date.now(), store: Store = getStore()): Promise<ProRecord | null> {
  const rec = await store.get<ProRecord>(proKey(userId))
  return rec && rec.expiresAt > now ? rec : null
}

export type ClaimResult = { ok: true; record: ProRecord } | { ok: false; reason: string }

/** Verify a signed transaction and grant Pro to `userId` until it expires. */
export async function claimPro(
  userId: string,
  jws: string,
  opts: VerifyOptions & { store?: Store } = {}
): Promise<ClaimResult> {
  const store = opts.store ?? getStore()
  const now = (opts.now ?? new Date()).getTime()
  const cfg = proConfig()

  let tx
  try {
    tx = verifyAppleJws(jws, opts)
  } catch (err) {
    return { ok: false, reason: `invalid transaction: ${(err as Error).message}` }
  }
  if (tx.bundleId !== cfg.bundleId) return { ok: false, reason: "transaction is for another app" }
  if (!cfg.productIds.includes(tx.productId)) return { ok: false, reason: "not a Pro product" }
  if (tx.revocationDate) return { ok: false, reason: "purchase was refunded" }
  if (!tx.expiresDate || tx.expiresDate <= now) return { ok: false, reason: "subscription has expired" }

  // One subscription unlocks one account: the most recent claimant keeps it.
  const owner = await store.get<{ userId: string }>(txKey(tx.originalTransactionId))
  if (owner && owner.userId !== userId) await store.remove([proKey(owner.userId)])
  await store.put(txKey(tx.originalTransactionId), { userId })

  const record: ProRecord = {
    productId: tx.productId,
    expiresAt: tx.expiresDate,
    originalTransactionId: tx.originalTransactionId,
    environment: tx.environment,
    updatedAt: now,
  }
  await store.put(proKey(userId), record)
  return { ok: true, record }
}

/** Count one AI request against a daily cap. Returns false when over the cap. */
export async function countUsage(
  bucket: string,
  id: string,
  limit: number,
  now = new Date(),
  store: Store = getStore()
): Promise<boolean> {
  const key = `usage/${bucket}/${safeId(id)}.json`
  const day = now.toISOString().slice(0, 10)
  const rec = (await store.get<{ day: string; n: number }>(key)) ?? { day, n: 0 }
  const n = rec.day === day ? rec.n : 0
  if (n >= limit) return false
  await store.put(key, { day, n: n + 1 })
  return true
}
