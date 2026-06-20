import type { ChartPoint } from "@/lib/chart/engine"

/**
 * Two stocks on one chart, each normalized to % change from the start of the
 * window, so very different price levels can be compared on the same axis.
 * Pure inline SVG — server-renderable, no client JS.
 */
export function CompareChart({
  a,
  b,
  height = 200,
}: {
  a: { symbol: string; series: ChartPoint[] }
  b: { symbol: string; series: ChartPoint[] }
  height?: number
}) {
  const W = 720
  const H = height
  const padTop = 16
  const padBot = 24
  const padX = 8

  const norm = (s: ChartPoint[]) => {
    if (s.length < 2 || s[0].v <= 0) return [] as { t: number; p: number }[]
    const base = s[0].v
    return s.map((pt) => ({ t: pt.t, p: ((pt.v - base) / base) * 100 }))
  }
  const na = norm(a.series)
  const nb = norm(b.series)
  if (na.length < 2 && nb.length < 2) return null

  const all = [...na, ...nb]
  const ts = all.map((d) => d.t)
  const ps = all.map((d) => d.p)
  const minT = Math.min(...ts)
  const maxT = Math.max(...ts)
  const minP = Math.min(...ps, 0)
  const maxP = Math.max(...ps, 0)
  const spanT = Math.max(maxT - minT, 1)
  const spanP = Math.max(maxP - minP, 1e-6)

  const x = (t: number) => padX + ((t - minT) / spanT) * (W - padX * 2)
  const y = (p: number) => padTop + (1 - (p - minP) / spanP) * (H - padTop - padBot)

  const path = (d: { t: number; p: number }[]) =>
    d.map((pt, i) => `${i ? "L" : "M"}${x(pt.t).toFixed(1)} ${y(pt.p).toFixed(1)}`).join(" ")

  const zeroY = y(0)
  const COLOR_A = "#2ed3a0"
  const COLOR_B = "#7aa2ff"
  const endA = na[na.length - 1]?.p ?? 0
  const endB = nb[nb.length - 1]?.p ?? 0
  const fmtPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <span className="flex items-center gap-1.5 text-sm">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_A }} />
          <span className="font-semibold text-foreground">{a.symbol}</span>
          <span className="tabular-nums text-muted-foreground">{fmtPct(endA)}</span>
        </span>
        <span className="flex items-center gap-1.5 text-sm">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_B }} />
          <span className="font-semibold text-foreground">{b.symbol}</span>
          <span className="tabular-nums text-muted-foreground">{fmtPct(endB)}</span>
        </span>
        <span className="ml-auto text-xs text-muted-foreground">1-year, indexed to 0%</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" aria-hidden className="overflow-visible">
        {/* zero baseline */}
        <line x1={padX} y1={zeroY} x2={W - padX} y2={zeroY} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={1} strokeDasharray="3 4" />
        {na.length >= 2 && <path d={path(na)} fill="none" stroke={COLOR_A} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
        {nb.length >= 2 && <path d={path(nb)} fill="none" stroke={COLOR_B} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
      </svg>
    </div>
  )
}
