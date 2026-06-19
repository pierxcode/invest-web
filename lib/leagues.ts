"use client"

import { supabase } from "@/lib/supabase/client"

// Leagues are stored in the existing `pools` / `pool_members` tables (shared
// with the iOS app). Create / join / list run client-side under RLS.

export interface League {
  id: string
  name: string
  invite_code: string
}

type Result = { ok: true; code: string } | { ok: false; error: string }

function randomCode() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let s = ""
  for (let i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)]
  return s
}

export async function createLeague(name: string): Promise<Result> {
  const { data: au } = await supabase.auth.getUser()
  const u = au.user
  if (!u) return { ok: false, error: "Please sign in first." }
  if (!name.trim()) return { ok: false, error: "Name your league." }
  const code = randomCode()
  const { data, error } = await supabase
    .from("pools")
    .insert({ name: name.trim(), created_by: u.id, invite_code: code })
    .select()
    .single()
  if (error || !data) return { ok: false, error: error?.message ?? "Could not create league." }
  await supabase.from("pool_members").insert({ pool_id: data.id, user_id: u.id })
  return { ok: true, code }
}

export async function joinLeague(code: string): Promise<Result> {
  const { data: au } = await supabase.auth.getUser()
  const u = au.user
  if (!u) return { ok: false, error: "Please sign in first." }
  const cc = code.toUpperCase().trim()
  const { data: pools } = await supabase.from("pools").select("id, invite_code").eq("invite_code", cc).limit(1)
  const pool = pools?.[0]
  if (!pool) return { ok: false, error: "No league found with that code." }
  const { data: existing } = await supabase
    .from("pool_members")
    .select("id")
    .eq("pool_id", pool.id)
    .eq("user_id", u.id)
    .limit(1)
  if (!existing?.length) {
    const { error } = await supabase.from("pool_members").insert({ pool_id: pool.id, user_id: u.id })
    if (error) return { ok: false, error: error.message }
  }
  return { ok: true, code: pool.invite_code }
}

export async function getMyLeagues(): Promise<League[]> {
  const { data: au } = await supabase.auth.getUser()
  const u = au.user
  if (!u) return []
  const { data: mems } = await supabase.from("pool_members").select("pool_id").eq("user_id", u.id)
  const ids = (mems ?? []).map((m) => m.pool_id)
  if (!ids.length) return []
  const { data: pools } = await supabase.from("pools").select("id, name, invite_code").in("id", ids)
  return (pools ?? []) as League[]
}

export async function isMember(poolId: string): Promise<boolean> {
  const { data: au } = await supabase.auth.getUser()
  const u = au.user
  if (!u) return false
  const { data } = await supabase.from("pool_members").select("id").eq("pool_id", poolId).eq("user_id", u.id).limit(1)
  return !!data?.length
}
