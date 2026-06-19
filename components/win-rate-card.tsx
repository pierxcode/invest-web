import type { ChartPoint } from "@/lib/chart/engine"

function arc(cx: number, cy: number, r: number, ir: number, startDeg: number, endDeg: number) {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180
  const large = endDeg - startDeg > 180 ? 1 : 0
  const x1o = cx + r * Math.cos(rad(startDeg)), y1o = cy + r * Math.sin(rad(startDeg))
  const x2o = cx + r * Math.cos(rad(endDeg)), y2o = cy + r * Math.sin(rad(endDeg))
  const x1i = cx + ir * Math.cos(rad(endDeg)), y1i = cy + ir * Math.sin(rad(endDeg))
  const x2i = cx + ir * Math.cos(rad(startDeg)), y2i = cy + ir * Math.sin(rad(startDeg))
  return `M${x1o} ${y1o} A${r} ${r} 0 ${large} 1 ${x2o} ${y2o} L${x1i} ${y1i} A${ir} ${ir} 0 ${large} 0 ${x2i} ${y2i} Z`
}

/**
 * Full-width "30-day win rate" panel for the home page. Black & white by design:
 * up days in white, down days in zinc.
 */
export function WinRateCard({ symbol, spark }: { symbol: string; spark: ChartPoint[] }) {
  if (spark.length < 2) return null

  let upDays = 0
  for (let i = 1; i < spark.length; i++) {
    if (spark[i].v >= spark[i - 1].v) upDays++
  }
  const total = spark.length - 1
  const downDays = total - upDays
  const upPct = Math.round((upDays / total) * 100)
  const gap = 4
  const upEnd = (upDays / total) * 360 - gap / 2
  const downStart = (upDays / total) * 360 + gap / 2

  return (
    <div className="rounded-2xl border border-border bg-card p-8 sm:p-10">
      <p className="mb-8 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
        30-day win rate · {symbol}
      </p>

      <div className="flex flex-col items-center gap-10 sm:flex-row sm:justify-between">
        <svg width={180} height={180} viewBox="0 0 140 140" className="shrink-0">
          <circle cx={70} cy={70} r={52} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={18} />
          <path d={arc(70, 70, 61, 43, gap / 2, upEnd)} fill="#ededed" />
          <path d={arc(70, 70, 61, 43, downStart, 360 - gap / 2)} fill="#3f3f46" />
          <text x={70} y={66} textAnchor="middle" fill="#fff" fontSize="26" fontWeight="700" fontFamily="system-ui">
            {upPct}%
          </text>
          <text x={70} y={82} textAnchor="middle" fill="#71717a" fontSize="8" fontWeight="600" letterSpacing="1.5">
            WIN RATE
          </text>
        </svg>

        <div className="flex w-full max-w-sm flex-col gap-6 sm:w-auto">
          {[
            { label: "Up days", value: upDays, dot: "#ededed", text: "text-foreground" },
            { label: "Down days", value: downDays, dot: "#71717a", text: "text-muted-foreground" },
          ].map(({ label, value, dot, text }) => (
            <div key={label}>
              <div className="mb-1 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                  {label}
                </span>
              </div>
              <p className={`text-3xl font-bold tabular-nums ${text}`}>
                {value} <span className="text-sm font-medium text-muted-foreground">days</span>
              </p>
            </div>
          ))}
          <p className="text-[11px] text-muted-foreground/50">Last {total} sessions · real prices</p>
        </div>
      </div>
    </div>
  )
}
