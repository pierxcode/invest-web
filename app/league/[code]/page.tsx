import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Trophy, Crown } from "lucide-react"
import { getLeagueBoard } from "@/lib/league-data"
import { SiteNav } from "@/components/site-nav"
import { CopyButton } from "@/components/copy-button"
import { LeagueJoinButton } from "@/components/league-join-button"

export const revalidate = 30

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })
const STARTING = 1_000_000

interface Props {
  params: Promise<{ code: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const board = await getLeagueBoard(code)
  if (!board.found) return { title: "League — Invest" }
  return { title: `${board.name} — League | Invest`, description: `Private trading league on Invest. ${board.rows.length} members competing with €1M each.` }
}

export default async function LeaguePage({ params }: Props) {
  const { code } = await params
  const board = await getLeagueBoard(code)
  if (!board.found) notFound()

  const medals = ["🥇", "🥈", "🥉"]

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card text-warning">
              <Trophy size={24} />
            </span>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">{board.name}</h1>
              <p className="text-sm text-muted-foreground">
                Private league · {board.rows.length} member{board.rows.length === 1 ? "" : "s"} · code{" "}
                <span className="font-mono text-foreground">{board.code}</span>
              </p>
            </div>
          </div>
          <CopyButton text={`https://stocksimulator.io/league/${board.code}`} />
        </div>

        <div className="mb-6">
          {board.poolId && <LeagueJoinButton poolId={board.poolId} code={board.code!} />}
        </div>

        {board.rows.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No members yet — share the invite link to get the competition started.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {board.rows.map((r, i) => {
              const ret = ((r.value - STARTING) / STARTING) * 100
              const up = ret >= 0
              return (
                <div key={i} className={`flex items-center gap-3 px-5 py-3.5 ${i < board.rows.length - 1 ? "border-b border-border" : ""}`}>
                  <span className="w-7 text-center text-sm">
                    {i < 3 ? medals[i] : <span className="font-mono text-xs text-muted-foreground">#{i + 1}</span>}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-bold text-muted-foreground">
                    {r.username.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="flex flex-1 items-center gap-1.5 truncate text-sm font-medium text-foreground">
                    {r.username}
                    {r.isOwner && <Crown size={13} className="text-warning" />}
                  </span>
                  <span className={`hidden text-xs tabular-nums sm:block ${up ? "text-success" : "text-danger"}`}>
                    {up ? "+" : ""}
                    {ret.toFixed(1)}%
                  </span>
                  <span className="w-28 text-right text-sm font-semibold tabular-nums text-foreground">{eur(r.value)}</span>
                </div>
              )
            })}
          </div>
        )}

        <p className="mt-4 text-center text-xs text-muted-foreground/60">Ranked by total portfolio value · everyone starts with €1,000,000.</p>
      </div>
    </main>
  )
}
