import type { ChartPoint } from "@/lib/chart/engine"

/** Tiny inline SVG sparkline. Neutral by default; green/red when `up` is set. */
export function Sparkline({
  points,
  up,
  width = 120,
  height = 36,
  className,
}: {
  points: ChartPoint[]
  up?: boolean
  width?: number
  height?: number
  className?: string
}) {
  if (points.length < 2) {
    return <svg width={width} height={height} className={className} aria-hidden />
  }

  const ts = points.map((p) => p.t)
  const vs = points.map((p) => p.v)
  const minT = Math.min(...ts)
  const maxT = Math.max(...ts)
  const minV = Math.min(...vs)
  const maxV = Math.max(...vs)
  const spanT = Math.max(maxT - minT, 1)
  const spanV = Math.max(maxV - minV, 1e-9)

  const x = (t: number) => ((t - minT) / spanT) * width
  const y = (v: number) => height - ((v - minV) / spanV) * height
  // Catmull-Rom → cubic Bézier, so the line curves through its points instead
  // of hinging at every one of them.
  const xy = points.map((p) => [x(p.t), y(p.v)] as const)
  let d = `M${xy[0][0].toFixed(2)} ${xy[0][1].toFixed(2)}`
  for (let i = 0; i < xy.length - 1; i++) {
    const p0 = xy[i - 1] ?? xy[i]
    const p1 = xy[i]
    const p2 = xy[i + 1]
    const p3 = xy[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)},${c2x.toFixed(2)} ${c2y.toFixed(2)},${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }

  const color = up === undefined ? "#ededed" : up ? "#2ed3a0" : "#ff4d4d"

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className={className} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
