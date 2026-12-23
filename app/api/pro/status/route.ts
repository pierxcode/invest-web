import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/pro/auth"
import { getPro } from "@/lib/pro/entitlements"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const userId = await userFromRequest(req)
  if (!userId) return NextResponse.json({ pro: false })
  const rec = await getPro(userId)
  return NextResponse.json({ pro: !!rec, expiresAt: rec?.expiresAt ?? null })
}
