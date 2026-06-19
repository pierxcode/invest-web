function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180
  return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) }
}

const BANDS: [number, number, string][] = [
  [0, 20, "#ff4d4d"],
  [20, 40, "#f59e0b"],
  [40, 60, "#eab308"],
  [60, 80, "#84cc16"],
  [80, 100, "#2ed3a0"],
]

function labelFor(v: number) {
  if (v < 20) return "Extreme Fear"
  if (v < 40) return "Fear"
  if (v < 60) return "Neutral"
  if (v < 80) return "Greed"
  return "Extreme Greed"
}

/** Fear → Greed market-sentiment speedometer (0–100). */
export function SentimentGauge({ value, compact = false }: { value: number; compact?: boolean }) {
  const v = Math.max(0, Math.min(100, value))
  const cx = 100
  const cy = 104
  const r = 80
  const sw = 15
  const ang = 180 - (v / 100) * 180
  const tip = polar(cx, cy, r - 4, ang)
  const color = BANDS.find(([a, b]) => v >= a && v < b)?.[2] ?? "#eab308"

  const gauge = (
    <svg viewBox="0 0 200 116" className={compact ? "w-14" : "w-full max-w-[210px]"} aria-hidden>
      {BANDS.map(([a, b, c]) => {
        const a1 = 180 - (a / 100) * 180
        const a2 = 180 - (b / 100) * 180
        const p1 = polar(cx, cy, r, a1)
        const p2 = polar(cx, cy, r, a2)
        return <path key={a} d={`M${p1.x} ${p1.y} A${r} ${r} 0 0 1 ${p2.x} ${p2.y}`} fill="none" stroke={c} strokeWidth={sw} />
      })}
      <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#fff" />
    </svg>
  )

  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5">
        {gauge}
        <div className="leading-tight">
          <p className="text-base font-bold tabular-nums" style={{ color }}>{v}</p>
          <p className="text-[10px] font-semibold text-muted-foreground">{labelFor(v)}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-5 py-4">
      <p className="mb-1 self-start text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Market sentiment</p>
      {gauge}
      <p className="text-2xl font-bold tabular-nums text-white" style={{ color }}>{v}</p>
      <p className="text-xs font-semibold text-muted-foreground">{labelFor(v)}</p>
    </div>
  )
}
