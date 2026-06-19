"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { Button } from "@/components/ui/button"

/** Prompts a guest to create an account so their portfolio is saved + synced. */
export function GuestSaveBanner() {
  const { isOnboarded, transactions, signUp, rename } = usePortfolio()
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isOnboarded) return null
  const hasTrades = transactions.length > 0

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const res = await signUp(email.trim(), password)
    if (!res.ok) {
      setError(res.error)
      setBusy(false)
      return
    }
    if (username.trim()) await rename(username.trim())
    setBusy(false)
  }

  return (
    <div className="mb-6 rounded-2xl border border-success/25 bg-success/[0.04] p-5">
      {!open ? (
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {hasTrades ? "Save your trades & track their performance" : "Save your portfolio"}
              </p>
              <p className="text-xs text-muted-foreground">
                Create a free account — keep your progress and sync with the iOS app.
              </p>
            </div>
          </div>
          <Button size="sm" className="shrink-0" onClick={() => setOpen(true)}>
            Create free account
          </Button>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-2.5">
          <p className="text-sm font-semibold text-foreground">Create your account to save this portfolio</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" maxLength={24} className="rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
            <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6)" className="rounded-lg border border-input bg-white/[0.04] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-ring/60" />
          </div>
          {error && <p className="rounded-lg bg-danger/15 px-3 py-2 text-xs font-medium text-danger">{error}</p>}
          <div className="flex items-center gap-3">
            <Button size="sm" type="submit" disabled={busy || !email || password.length < 6}>
              {busy ? "Saving…" : "Save my portfolio"}
            </Button>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground hover:text-foreground">
              Not now
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
