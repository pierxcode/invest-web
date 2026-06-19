"use client"

import { useMemo, useRef, useState } from "react"
import { selectFrame } from "@/lib/chart/engine"
import type { ChartPoint, ChartFrame } from "@/lib/chart/engine"
import { cn } from "@/lib/utils"

// Tab → engine frame. 1D/5D draw the intraday series; the rest draw the daily one.
const TABS: { key: string; frame: ChartFrame; intraday?: boolean }[] = [
  { key: "1D", frame: "1D", intraday: true },
  { key: "5D", frame: "1W", intraday: true },
  { key: "1M", frame: "1M" },
  { key: "6M", frame: "6M" },
  { key: "1Y", frame: "1Y" },
  { key: "5Y", frame: "5Y" },
  { key: "MAX", frame: "MAX" },
]

/**
 * Engine-backed interactive stock chart with timeframe tabs. Daily and intraday
 * series are sliced per frame by the shared `selectFrame` (same windowing /
 * reference / extremes / direction-color semantics as the iOS app), with hover
 * scrub and the Vercel palette.
 */
export default function EngineChart({
  points,
  intraday = [],
  livePrice = null,
}: {
  points: ChartPoint[]
  intraday?: ChartPoint[]
  livePrice?: number | null
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const hasIntraday = intraday.length >= 2
  const [tabKey, setTabKey] = useState<string>(hasIntraday ? "1D" : "1M")

  const W = 1000
  const H = 300

  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[2]

  // Extend each series to the live price "as of right now" so the line reaches
  // the current quote, not just the last recorded point.
  const withLive = (base: ChartPoint[]): ChartPoint[] => {
    if (livePrice == null || base.length === 0) return base
    const last = base[base.length - 1]
    if (livePrice === last.v) return base
    return [...base, { t: Date.now(), v: livePrice }]
  }
  const daily = useMemo(() => withLive(points), [points, livePrice])
  const intra = useMemo(() => withLive(intraday), [intraday, livePrice])

  const series = tab.intraday && hasIntraday ? intra : daily

  const sel = useMemo(
    () =>
      selectFrame({
        points: series,
        frame: tab.frame,
        now: Date.now(),
        reference: null,
        inception: series.length ? series[0].t : null,
      }),
    [series, tab.frame, tab.intraday, hasIntraday]
  )

  const pts = sel.points
  const intradayFrame = tab.intraday === true

  const geometry = useMemo(() => {
    if (pts.length < 2) return null
    const vs = pts.map((p) => p.v)
    let minV = Math.min(...vs)
    let maxV = Math.max(...vs)
    if (sel.reference != null) {
      minV = Math.min(minV, sel.reference)
      maxV = Math.max(maxV, sel.reference)
    }
    const pad = Math.max((maxV - minV) * 0.06, 1e-9)
    minV -= pad
    maxV += pad
    const spanV = Math.max(maxV - minV, 1e-9)
    const spanT = Math.max(sel.window.end - sel.window.start, 1)
    const x = (t: number) => ((t - sel.window.start) / spanT) * W
    const y = (v: number) => H - ((v - minV) / spanV) * H
    const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ")
    const area = `${line} L${x(pts[pts.length - 1].t).toFixed(1)} ${H} L${x(pts[0].t).toFixed(1)} ${H} Z`
    return { x, y, line, area }
  }, [pts, sel.reference, sel.window.start, sel.window.end])

  const color = sel.isUp ? "#2ed3a0" : "#ff4d4d"

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current
    if (!svg || !geometry) return
    const rect = svg.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < pts.length; i++) {
      const d = Math.abs(geometry.x(pts[i].t) - px)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    setHover(best)
  }

  const hv = hover != null && hover < pts.length ? pts[hover] : null
  const fmtDate = (t: number) =>
    new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  const fmtTime = (t: number) =>
    new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

  return (
    <div className="w-full">
      {/* Timeframe tabs */}
      <div className="mb-3 inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1">
        {TABS.map((t) => {
          const disabled = t.intraday && !hasIntraday
          return (
            <button
              key={t.key}
              type="button"
              disabled={disabled}
              onClick={() => {
                setTabKey(t.key)
                setHover(null)
              }}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                t.key === tabKey
                  ? "bg-white text-black"
                  : disabled
                    ? "cursor-not-allowed text-muted-foreground/30"
                    : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.key}
            </button>
          )
        })}
      </div>

      <div className="relative w-full">
        {hv && geometry && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs"
            style={{ left: `${Math.min(Math.max((geometry.x(hv.t) / W) * 100, 6), 94)}%` }}
          >
            <span className="font-mono text-foreground">${hv.v.toFixed(2)}</span>
            <span className="ml-2 text-muted-foreground">
              {intradayFrame ? fmtTime(hv.t) : fmtDate(hv.t)}
            </span>
          </div>
        )}

        {geometry ? (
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
            aria-label="Price chart"
          >
            <defs>
              <linearGradient id="engine-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.18" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {sel.reference != null && (
              <line
                x1="0"
                y1={geometry.y(sel.reference)}
                x2={W}
                y2={geometry.y(sel.reference)}
                stroke="#fff"
                strokeOpacity="0.2"
                strokeWidth="1"
                strokeDasharray="2 4"
                vectorEffect="non-scaling-stroke"
              />
            )}

            <path d={geometry.area} fill="url(#engine-fill)" />
            <path
              d={geometry.line}
              fill="none"
              stroke={color}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            {hv && (
              <>
                <line
                  x1={geometry.x(hv.t)}
                  y1="0"
                  x2={geometry.x(hv.t)}
                  y2={H}
                  stroke="#fff"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <circle cx={geometry.x(hv.t)} cy={geometry.y(hv.v)} r="4" fill={color} />
              </>
            )}
          </svg>
        ) : (
          <div className="mt-7 flex h-[300px] items-center justify-center text-sm text-muted-foreground">
            No data for this range
          </div>
        )}
      </div>
    </div>
  )
}
