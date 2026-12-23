import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/pro/auth"
import { claimPro } from "@/lib/pro/entitlements"

// The app posts its StoreKit signed transaction here after a purchase, a
// restore, and on every launch. Body: { "jws": "<signed transaction>" }.

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const userId = await userFromRequest(req)
  if (!userId) return NextResponse.json({ pro: false, error: "Sign in to activate Invest Pro." }, { status: 401 })

  let jws = ""
  try {
    jws = String(((await req.json()) as { jws?: unknown }).jws ?? "")
  } catch {
    /* handled below */
  }
  if (!jws || jws.length > 20_000) return NextResponse.json({ pro: false, error: "Missing transaction." }, { status: 400 })

  const result = await claimPro(userId, jws)
  if (!result.ok) return NextResponse.json({ pro: false, error: result.reason }, { status: 200 })
  return NextResponse.json({ pro: true, expiresAt: result.record.expiresAt })
}
