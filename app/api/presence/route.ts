import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// Real registered-investor count (server-only service key). Cheap COUNT query,
// cached — used to drive the "investors live" indicator off actual app numbers
// instead of a fabricated figure.

export const revalidate = 120

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPA_SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY

export async function GET() {
  if (!SUPA_URL || !SUPA_SECRET) return NextResponse.json({ total: 0 })
  try {
    const admin = createClient(SUPA_URL, SUPA_SECRET, { auth: { persistSession: false, autoRefreshToken: false } })
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true })
    return NextResponse.json({ total: count ?? 0 })
  } catch {
    return NextResponse.json({ total: 0 })
  }
}
