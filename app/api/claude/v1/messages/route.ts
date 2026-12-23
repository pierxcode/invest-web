import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/pro/auth"
import { countUsage, getPro, proConfig } from "@/lib/pro/entitlements"

// The app's AI features call this instead of api.anthropic.com, so the
// Anthropic key lives on the server and never ships inside the app. Requests
// and responses use the Anthropic Messages format.
//
// - AI is an Invest Pro feature: the caller must be signed in with an active
//   subscription, and each user has a daily cap.
// - One exception: the in-app support chat (header `X-Invest-Feature: support`)
//   works for everyone, with a small daily cap per user or IP.
// - The model and reply length are set here, not by the client.

export const dynamic = "force-dynamic"
export const maxDuration = 60

const CLAUDE_KEY = process.env.CLAUDE_API_KEY ?? ""
const MODEL = process.env.PRO_AI_MODEL ?? "claude-haiku-4-5-20251001"

const fail = (status: number, type: string, message: string) =>
  NextResponse.json({ type: "error", error: { type, message } }, { status })

interface Msg {
  role: string
  content: unknown
}

export async function POST(req: Request) {
  const cfg = proConfig()
  const support = req.headers.get("x-invest-feature") === "support"
  const userId = await userFromRequest(req)

  if (support) {
    const who = userId ?? `ip-${(req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim()}`
    if (!(await countUsage("support", who, cfg.supportDailyLimit))) {
      return fail(429, "rate_limit_error", "You've reached today's support chat limit. Please try again tomorrow.")
    }
  } else {
    if (!userId) return fail(401, "authentication_error", "Sign in and upgrade to Invest Pro to use the AI analyst.")
    if (!(await getPro(userId))) return fail(402, "permission_error", "The AI analyst is part of Invest Pro.")
    if (!(await countUsage("ai", userId, cfg.dailyLimit))) {
      return fail(429, "rate_limit_error", "You've reached today's AI limit. It resets tomorrow.")
    }
  }

  if (!CLAUDE_KEY) return fail(503, "api_error", "The AI analyst is temporarily unavailable.")

  let body: { system?: unknown; messages?: Msg[]; max_tokens?: unknown }
  try {
    body = await req.json()
  } catch {
    return fail(400, "invalid_request_error", "Unreadable request.")
  }
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-40)
    .map((m) => ({ role: m.role, content: m.content as string }))
  const system = typeof body.system === "string" ? body.system : undefined
  const size = messages.reduce((n, m) => n + m.content.length, 0) + (system?.length ?? 0)
  if (messages.length === 0 || size > (support ? 20_000 : 80_000)) {
    return fail(400, "invalid_request_error", "That request is too long.")
  }
  const requested = typeof body.max_tokens === "number" ? body.max_tokens : 1024
  const max_tokens = Math.max(1, Math.min(requested, support ? 400 : 1500))

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CLAUDE_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens, ...(system ? { system } : {}), messages }),
      cache: "no-store",
    })
    const data = await res.json()
    if (!res.ok) {
      // Never pass billing or account errors through to users.
      console.error("[claude proxy]", res.status, data?.error?.type, data?.error?.message)
      return fail(503, "api_error", "The AI analyst is temporarily unavailable. Please try again later.")
    }
    return NextResponse.json(data)
  } catch (err) {
    console.error("[claude proxy]", err)
    return fail(503, "api_error", "The AI analyst is temporarily unavailable. Please try again later.")
  }
}
