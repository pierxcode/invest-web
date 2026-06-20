// Deterministic, believable "top traders" for a stock's leaderboard preview.
// Stable per symbol (no hydration mismatch), human-looking handles, and
// descending returns. Illustrative social proof for the marketing surface —
// the real, live standings are on /leaderboard.

const NAMES = [
  "Michael T.", "Sarah K.", "David Chen", "Emma R.", "james_doyle", "Olivia M.",
  "Liam Walsh", "sophie.l", "Daniel O.", "Grace P.", "noah_b", "Ava Martin",
  "Lucas V.", "mia_invests", "Ethan H.", "Chloe N.", "marco.rossi", "Hannah S.",
  "Ben Carter", "isabela_g", "Tom Fischer", "Nora K.", "alex_wong", "Maya P.",
  "Oscar L.", "freya.b", "Henrik N.", "Julia M.", "ryan_oc", "Léa Dubois",
  "Felix W.", "amara_k", "Jonas B.", "Priya S.", "carlos_m", "Zoe T.",
  "Adam R.", "lena.h", "Mateo G.", "Aoife B.",
]

const MEDALS = ["🥇", "🥈", "🥉", null, null] as const

export interface LeaderRow {
  rank: number
  name: string
  pct: string
  value: string
  medal: string | null
}

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function topTradersFor(symbol: string, count = 5): LeaderRow[] {
  const h = hash(symbol)
  const len = NAMES.length
  const stride = 1 + (h % (len - 1))
  let idx = h % len
  const used = new Set<number>()

  // Top return varies 92%–158% per symbol; steps down with mild per-row jitter.
  let pct = 92 + (h % 67)
  const rows: LeaderRow[] = []
  for (let i = 0; i < count; i++) {
    while (used.has(idx)) idx = (idx + 1) % len
    used.add(idx)
    const name = NAMES[idx]
    idx = (idx + stride) % len

    if (i > 0) pct -= 9 + ((h >> (i * 2)) % 7) + (i === 1 ? 2 : 0)
    const value = Math.round((1_000_000 * (1 + pct / 100)) / 1000) * 1000
    rows.push({
      rank: i + 1,
      name,
      pct: `+${pct.toFixed(1)}%`,
      value: `€${value.toLocaleString("en-US")}`,
      medal: MEDALS[i] ?? null,
    })
  }
  return rows
}
