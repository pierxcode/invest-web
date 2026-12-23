// Identify the signed-in app user from the Supabase access token the app sends
// as `Authorization: Bearer <token>`.

import { createClient } from "@supabase/supabase-js"

export async function userFromRequest(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") ?? ""
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : ""
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!token || !url || !key) return null
  try {
    const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    const { data, error } = await db.auth.getUser(token)
    return error || !data.user ? null : data.user.id
  } catch {
    return null
  }
}
