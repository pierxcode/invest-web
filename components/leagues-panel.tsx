"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Users, ChevronRight, Trophy } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { createLeague, joinLeague, getMyLeagues, type League } from "@/lib/leagues"
import { Button } from "@/components/ui/button"

export function LeaguesPanel() {
  const router = useRouter()
  const { hydrated, isOnboarded } = usePortfolio()
  const [leagues, setLeagues] = useState<League[]>([])
  const [mode, setMode] = useState<"none" | "create" | "join">("none")
  const [name, setName] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOnboarded) getMyLeagues().then(setLeagues)
    else setLeagues([])
  }, [isOnboarded])

  async function submitCreate(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await createLeague(name)
    setBusy(false)
    if (res.ok) router.push(`/league/${res.code}`)
    else setError(res.error)
  }
  async function submitJoin(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await joinLeague(code)
    setBusy(false)
    if (res.ok) router.push(`/league/${res.code}`)
    else setError(res.error)
  }

  if (!hydrated) return null

  return (
    <div className="mb-10 rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-warning" />
          <h2 className="text-base font-semibold text-white">Your leagues</h2>
        </div>
        {isOnboarded && mode === "none" && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => { setMode("join"); setError(null) }}>Join</Button>
            <Button size="sm" onClick={() => { setMode("create"); setError(null) }}><Plus size={14} /> Create</Button>
          </div>
        )}
      </div>

      {!isOnboarded ? (
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">Create a private league for your class or friends — and invite them with a link.</p>
          <Link href="/onboarding" className="shrink-0">
            <Button size="sm">Sign up to start</Button>
          </Link>
        </div>
      ) : mode === "create" ? (
        <form onSubmit={submitCreate} className="flex flex-col gap-2 sm:flex-row">
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="League name (e.g. Econ 101)" maxLength={40} className="flex-1 rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
          <Button type="submit" disabled={busy || name.trim().length < 2}>{busy ? "Creating…" : "Create league"}</Button>
          <Button type="button" variant="ghost" onClick={() => setMode("none")}>Cancel</Button>
        </form>
      ) : mode === "join" ? (
        <form onSubmit={submitJoin} className="flex flex-col gap-2 sm:flex-row">
          <input autoFocus value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Invite code" maxLength={6} className="flex-1 rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-foreground outline-none focus:border-ring/60" />
          <Button type="submit" disabled={busy || code.trim().length < 4}>{busy ? "Joining…" : "Join"}</Button>
          <Button type="button" variant="ghost" onClick={() => setMode("none")}>Cancel</Button>
        </form>
      ) : leagues.length === 0 ? (
        <p className="text-sm text-muted-foreground">You&apos;re not in any leagues yet. Create one or join with an invite code.</p>
      ) : (
        <div className="space-y-1">
          {leagues.map((l) => (
            <Link key={l.id} href={`/league/${l.invite_code}`} className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.03]">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] text-muted-foreground"><Users size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{l.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{l.invite_code}</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}

      {error && <p className="mt-3 rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}
    </div>
  )
}
