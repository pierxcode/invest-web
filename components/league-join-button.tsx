"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { joinLeague, isMember } from "@/lib/leagues"
import { Button } from "@/components/ui/button"

export function LeagueJoinButton({ poolId, code }: { poolId: string; code: string }) {
  const router = useRouter()
  const { hydrated, isOnboarded, signUp, rename } = usePortfolio()
  const [member, setMember] = useState(false)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  useEffect(() => {
    if (isOnboarded) isMember(poolId).then(setMember)
  }, [isOnboarded, poolId])

  if (!hydrated) return null

  if (member) {
    return (
      <div className="flex items-center gap-1.5 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">
        <Check size={15} /> You&apos;re in this league
      </div>
    )
  }

  async function joinNow() {
    setBusy(true)
    setError(null)
    const r = await joinLeague(code)
    setBusy(false)
    if (r.ok) {
      setMember(true)
      router.refresh()
    } else setError(r.error)
  }

  async function signupJoin(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const a = await signUp(email.trim(), password)
    if (!a.ok) {
      setError(a.error)
      setBusy(false)
      return
    }
    if (username.trim()) await rename(username.trim())
    const r = await joinLeague(code)
    setBusy(false)
    if (r.ok) {
      setMember(true)
      router.refresh()
    } else setError(r.error)
  }

  if (isOnboarded) {
    return (
      <div>
        <Button onClick={joinNow} disabled={busy}>
          {busy ? "Joining…" : "Join this league"}
        </Button>
        {error && <p className="mt-2 text-xs font-medium text-danger">{error}</p>}
      </div>
    )
  }

  // Logged out → quick sign-up + join
  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>Sign up &amp; join</Button>
    )
  }
  return (
    <form onSubmit={signupJoin} className="w-full max-w-sm space-y-2">
      <p className="text-sm font-semibold text-foreground">Create an account to join</p>
      <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" maxLength={24} className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6)" className="w-full rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
      <Button type="submit" disabled={busy || !email || password.length < 6} className="w-full">
        {busy ? "Joining…" : "Sign up & join"}
      </Button>
    </form>
  )
}
