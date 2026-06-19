"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Pencil, Trophy, Star, Trash2, LogOut, Camera } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { usePortfolioValue } from "@/lib/store/use-portfolio-value"
import { useAvatar, fileToAvatar } from "@/lib/store/avatar"
import { computeAchievements } from "@/lib/achievements"
import { SiteNav } from "@/components/site-nav"
import { ShareButton } from "@/components/share-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })

export default function ProfilePage() {
  const router = useRouter()
  const { hydrated, isOnboarded, account, email, positions, transactions, watchlist, rename, toggleWatch, reset, signOut } =
    usePortfolio()
  const { totalValue, totalReturn } = usePortfolioValue()
  const { avatar, setAvatar } = useAvatar()
  const a = useMemo(() => computeAchievements({ transactions, positions, totalValue }), [transactions, positions, totalValue])

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setAvatar(await fileToAvatar(file))
    } catch {
      /* ignore */
    }
  }

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")

  if (hydrated && !isOnboarded) {
    return (
      <main className="min-h-screen bg-background text-foreground antialiased">
        <SiteNav />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Your profile</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted-foreground">Claim your €1M to create your trader profile.</p>
          <Link href="/onboarding" className="mt-8 inline-block">
            <Button size="lg">Get started</Button>
          </Link>
        </div>
      </main>
    )
  }

  const up = totalReturn >= 0
  const memberSince = account ? new Date(account.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : ""

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        {/* Identity */}
        <div className="flex items-center gap-4">
          <label className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-white">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-black">
                {account?.username.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera size={18} className="text-white" />
            </span>
            <input type="file" accept="image/*" onChange={onUpload} className="hidden" />
          </label>
          <div className="min-w-0 flex-1">
            {editing ? (
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  rename(name)
                  setEditing(false)
                }}
              >
                <Input autoFocus defaultValue={account?.username} onChange={(e) => setName(e.target.value)} maxLength={24} className="h-9 max-w-[200px]" />
                <Button size="sm" type="submit"><Check size={15} /></Button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="truncate text-2xl font-bold text-white">{account?.username}</h1>
                <button onClick={() => { setName(account?.username ?? ""); setEditing(true) }} className="text-muted-foreground hover:text-foreground">
                  <Pencil size={15} />
                </button>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {email ? <>{email} · </> : null}Member since {memberSince}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ShareButton />
            <button
              onClick={async () => { await signOut(); router.push("/") }}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        </div>

        {/* Level strip */}
        <Link href="/achievements" className="mt-6 flex items-center gap-3 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-zinc-700">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-foreground">
            <Star size={20} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Level {a.level} · {a.levelTitle}</p>
            <p className="text-xs text-muted-foreground">{a.points.toLocaleString()} points · {a.earnedCount}/{a.badges.length} badges</p>
          </div>
          <Trophy size={18} className="text-muted-foreground" />
        </Link>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Total value", value: eur(totalValue) },
            { label: "All-time return", value: `${up ? "+" : ""}${eur(totalReturn)}` },
            { label: "Trades", value: String(transactions.length) },
            { label: "Holdings", value: String(positions.length) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
              <p className={`text-[15px] font-semibold tabular-nums ${s.label === "All-time return" ? (up ? "text-success" : "text-danger") : "text-foreground"}`}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Watchlist */}
        <div className="mt-4 rounded-2xl border border-border bg-card p-6">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Watchlist</p>
          {watchlist.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No watched stocks yet. Tap the star on any stock page to add it.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {watchlist.map((s) => (
                <div key={s} className="flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.02] py-1.5 pl-3 pr-1.5">
                  <Link href={`/stocks/${s}`} className="font-mono text-sm font-semibold text-foreground hover:underline">{s}</Link>
                  <button onClick={() => toggleWatch(s)} className="rounded p-1 text-muted-foreground hover:text-danger" aria-label={`Remove ${s}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="mt-4 rounded-2xl border border-danger/20 bg-danger/[0.03] p-6">
          <p className="mb-1 text-sm font-semibold text-foreground">Reset account</p>
          <p className="mb-4 text-xs text-muted-foreground">
            Wipe your portfolio, trades, and badges and start over. This can&apos;t be undone.
          </p>
          <button
            onClick={() => {
              if (confirm("Reset your account? This wipes your portfolio, trades, and badges.")) reset()
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 px-4 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
          >
            <Trash2 size={14} /> Reset account
          </button>
        </div>
      </div>
    </main>
  )
}
