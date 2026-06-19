"use client"

import { useMemo, useRef, useState, type ReactNode } from "react"
import { selectFrame } from "@/lib/chart/engine"
import type { ChartPoint, ChartFrame } from "@/lib/chart/engine"
import { ArrowUpRight, ArrowDownRight, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

const TABS: { key: string; frame: ChartFrame; label: string; pro?: boolean }[] = [
  { key: "1D", frame: "1D", label: "today", pro: true },
  { key: "1M", frame: "1M", label: "past month" },
  { key: "6M", frame: "6M", label: "past 6 months" },
  { key: "1Y", frame: "1Y", label: "past year" },
  { key: "5Y", frame: "5Y", label: "past 5 years" },
  { key: "MAX", frame: "MAX", label: "all time" },
]

function fmt(n: number | null | undefined) {
  if (n == null) return "—"
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/**
 * The hero stock chart + price header. Owns the selected timeframe so the
 * headline delta tracks the chart window (e.g. 1Y shows the 1-year return, not
 * today's move). Daily series only; 1D is a Pro-gated upsell. Wrapped in a
 * thin rounded outline.
 */
export default function StockChart({
  identity,
  price,
  points,
  dayChange,
  dayChangePct,
}: {
  identity: ReactNode
  price: number | null
  points: ChartPoint[]
  dayChange?: number
  dayChangePct?: number
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [tabKey, setTabKey] = useState("1Y")

  const W = 1000
  const H = 300
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[3]
  const isPro = tab.pro === true

  // Extend the series to the live price so the line + delta reach "now".
  const series = useMemo<ChartPoint[]>(() => {
    if (price == null || points.length === 0) return points
    const last = points[points.length - 1]
    if (price === last.v) return points
    return [...points, { t: Date.now(), v: price }]
  }, [points, price])

  const sel = useMemo(
    () =>
      selectFrame({
        points: series,
        frame: tab.frame,
        now: Date.now(),
        reference: null,
        inception: series.length ? series[0].t : null,
      }),
    [series, tab.frame]
  )

  const pts = sel.points
  const lastV = series.length ? series[series.length - 1].v : price

  // Headline delta tracks the selected window (window-start → now). 1D falls
  // back to the provided day move (it's gated, no intraday data shown).
  const ref = sel.reference
  const frameChange = ref != null && lastV != null ? lastV - ref : undefined
  const frameChangePct = frameChange != null && ref ? (frameChange / ref) * 100 : undefined
  const change = isPro ? dayChange : frameChange
  const changePct = isPro ? dayChangePct : frameChangePct
  const up = (changePct ?? 0) >= 0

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

  const color = up ? "#2ed3a0" : "#ff4d4d"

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

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      {/* Identity + price/delta */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {identity}
        {price != null && (
          <div className="text-right">
            <p className="text-4xl font-bold tracking-tight tabular-nums text-foreground">{fmt(price)}</p>
            {changePct != null && (
              <div className="mt-1.5 flex items-center justify-end gap-1.5">
                {up ? (
                  <ArrowUpRight size={16} className="text-success" />
                ) : (
                  <ArrowDownRight size={16} className="text-danger" />
                )}
                <span className={cn("text-sm font-semibold tabular-nums", up ? "text-success" : "text-danger")}>
                  {up ? "+" : ""}
                  {change?.toFixed(2)} ({up ? "+" : ""}
                  {changePct.toFixed(2)}%)
                </span>
                <span className="text-sm text-muted-foreground">{tab.label}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-5 inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTabKey(t.key)
              setHover(null)
            }}
            className={cn(
              "flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors",
              t.key === tabKey ? "bg-white text-black" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.pro && <Lock size={10} className={t.key === tabKey ? "text-black" : ""} />}
            {t.key}
          </button>
        ))}
      </div>

      {/* Chart / Pro gate */}
      <div className="relative mt-7 w-full">
        {isPro ? (
          <div className="flex h-[300px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-background/40 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground">
              <Lock size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Intraday charts are a Pro feature</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Unlock minute-by-minute 1D &amp; 5D price action.
              </p>
            </div>
            <a
              href="/#pricing"
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black transition-opacity hover:opacity-90"
            >
              Upgrade to Pro <ArrowUpRight size={13} strokeWidth={2.5} />
            </a>
          </div>
        ) : geometry ? (
          <>
            {hv && (
              <div
                className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs"
                style={{ left: `${Math.min(Math.max((geometry.x(hv.t) / W) * 100, 6), 94)}%` }}
              >
                <span className="font-mono text-foreground">${hv.v.toFixed(2)}</span>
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
              className="w-full touch-none"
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
          </>
        ) : (
          <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
            No data for this range
          </div>
        )}
      </div>
    </div>
  )
}
