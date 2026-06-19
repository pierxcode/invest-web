import type { FinancialPeriod } from "@/lib/financials"

function fmtRevenue(n: number): string {
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T"
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + "B"
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(0) + "M"
  return "$" + n.toLocaleString()
}

function BarRow({
  label,
  value,
  display,
  ratio,
  negative,
}: {
  label: string
  value: number | null
  display: string
  ratio: number
  negative?: boolean
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 font-mono text-[11px] text-muted-foreground">{label}</span>
      <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-white/[0.03]">
        {value != null && (
          <div
            className={`absolute inset-y-0 left-0 rounded-md ${negative ? "bg-danger/70" : "bg-foreground/80"}`}
            style={{ width: `${Math.max(ratio * 100, 2)}%` }}
          />
        )}
      </div>
      <span className="w-16 shrink-0 text-right font-mono text-[11px] tabular-nums text-foreground">
        {display}
      </span>
    </div>
  )
}

export default function FinancialsCharts({ periods }: { periods: FinancialPeriod[] }) {
  if (periods.length < 2) return null

  const revs = periods.map((p) => p.revenue).filter((v): v is number => v != null)
  const maxRev = revs.length ? Math.max(...revs) : 0
  const epsVals = periods.map((p) => p.eps).filter((v): v is number => v != null)
  const maxEpsAbs = epsVals.length ? Math.max(...epsVals.map(Math.abs)) : 0

  const latest = periods[periods.length - 1]
  const prior = periods[periods.length - 2]
  const revGrowth =
    latest.revenue != null && prior?.revenue
      ? ((latest.revenue - prior.revenue) / prior.revenue) * 100
      : null

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
          Revenue &amp; EPS — last {periods.length} quarters
        </p>
        {revGrowth != null && (
          <span className="font-mono text-[11px] text-muted-foreground">
            QoQ rev {revGrowth >= 0 ? "+" : ""}
            {revGrowth.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-medium text-foreground">Revenue</p>
          <div className="space-y-2">
            {periods.map((p) => (
              <BarRow
                key={`rev-${p.label}`}
                label={p.label}
                value={p.revenue}
                display={p.revenue != null ? fmtRevenue(p.revenue) : "—"}
                ratio={p.revenue != null && maxRev > 0 ? p.revenue / maxRev : 0}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-medium text-foreground">EPS (diluted)</p>
          <div className="space-y-2">
            {periods.map((p) => (
              <BarRow
                key={`eps-${p.label}`}
                label={p.label}
                value={p.eps}
                display={p.eps != null ? `$${p.eps.toFixed(2)}` : "—"}
                ratio={p.eps != null && maxEpsAbs > 0 ? Math.abs(p.eps) / maxEpsAbs : 0}
                negative={p.eps != null && p.eps < 0}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
