"use client"

import { useMemo, useRef, useState } from "react"
import type { ChartPoint } from "@/lib/chart/engine"

/** Neutral (white) total-portfolio line — per the chart-color rule. */
export function PortfolioChart({ points }: { points: ChartPoint[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const W = 1000
  const H = 240

  const geometry = useMemo(() => {
    if (points.length < 2) return null
    const vs = points.map((p) => p.v)
    let minV = Math.min(...vs)
    let maxV = Math.max(...vs)
    const pad = Math.max((maxV - minV) * 0.08, 1e-9)
    minV -= pad
    maxV += pad
    const spanV = Math.max(maxV - minV, 1e-9)
    const t0 = points[0].t
    const spanT = Math.max(points[points.length - 1].t - t0, 1)
    const x = (t: number) => ((t - t0) / spanT) * W
    const y = (v: number) => H - ((v - minV) / spanV) * H
    const line = points.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ")
    const area = `${line} L${x(points[points.length - 1].t).toFixed(1)} ${H} L${x(points[0].t).toFixed(1)} ${H} Z`
    return { x, y, line, area }
  }, [points])

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current
    if (!svg || !geometry) return
    const rect = svg.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < points.length; i++) {
      const d = Math.abs(geometry.x(points[i].t) - px)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    setHover(best)
  }

  if (!geometry) {
    return <div className="flex h-[240px] items-center justify-center text-sm text-muted-foreground">Building chart…</div>
  }

  const hv = hover != null && hover < points.length ? points[hover] : null
  const fmt = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })
  const fmtDate = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })

  return (
    <div className="relative w-full">
      {hv && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs"
          style={{ left: `${Math.min(Math.max((geometry.x(hv.t) / W) * 100, 6), 94)}%` }}
        >
          <span className="font-mono text-foreground">{fmt(hv.v)}</span>
          <span className="ml-2 text-muted-foreground">{fmtDate(hv.t)}</span>
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        preserveAspectRatio="none"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        className="mt-7 w-full touch-none"
        role="img"
        aria-label="Portfolio value"
      >
        <defs>
          <linearGradient id="pf-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ededed" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ededed" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={geometry.area} fill="url(#pf-fill)" />
        <path
          d={geometry.line}
          fill="none"
          stroke="#ededed"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {hv && (
          <>
            <line x1={geometry.x(hv.t)} y1="0" x2={geometry.x(hv.t)} y2={H} stroke="#fff" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle cx={geometry.x(hv.t)} cy={geometry.y(hv.v)} r="4" fill="#ededed" />
          </>
        )}
      </svg>
    </div>
  )
}
