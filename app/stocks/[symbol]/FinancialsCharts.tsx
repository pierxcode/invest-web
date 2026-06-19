import type { FinancialPeriod } from "@/lib/financials"

function fmtRevenue(n: number): string {
  if (Math.abs(n) >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T"
  if (Math.abs(n) >= 1e9) return "$" + (n / 1e9).toFixed(0) + "B"
  if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(0) + "M"
  return "$" + n.toLocaleString()
}

function ColumnChart({
  title,
  items,
  format,
}: {
  title: string
  items: { label: string; value: number | null; display: string }[]
  format: string
}) {
  const vals = items.map((i) => i.value).filter((v): v is number => v != null)
  const maxAbs = vals.length ? Math.max(...vals.map(Math.abs)) : 1
  const latest = items[items.length - 1]

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-xs font-medium text-foreground">{title}</p>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {latest?.display ?? "—"} <span className="text-muted-foreground/50">{format}</span>
        </span>
      </div>
      <div className="flex h-32 items-end gap-1.5 sm:gap-2">
        {items.map((it, i) => {
          const h = it.value != null ? Math.max((Math.abs(it.value) / maxAbs) * 100, 3) : 0
          const neg = it.value != null && it.value < 0
          const isLast = i === items.length - 1
          return (
            <div key={it.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${it.label}: ${it.display}`}>
              <span className="hidden font-mono text-[9px] tabular-nums text-muted-foreground sm:block">
                {it.display}
              </span>
              <div
                className={`w-full rounded-t-[3px] transition-colors ${
                  neg ? "bg-danger/70" : isLast ? "bg-foreground" : "bg-foreground/55"
                }`}
                style={{ height: `${h}%` }}
              />
              <span className="font-mono text-[9px] text-muted-foreground/70">{it.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function FinancialsCharts({ periods }: { periods: FinancialPeriod[] }) {
  if (periods.length < 2) return null

  const latest = periods[periods.length - 1]
  const prior = periods[periods.length - 2]
  const revGrowth =
    latest.revenue != null && prior?.revenue
      ? ((latest.revenue - prior.revenue) / prior.revenue) * 100
      : null

  const revItems = periods.map((p) => ({
    label: p.label,
    value: p.revenue,
    display: p.revenue != null ? fmtRevenue(p.revenue) : "—",
  }))
  const epsItems = periods.map((p) => ({
    label: p.label,
    value: p.eps,
    display: p.eps != null ? `$${p.eps.toFixed(2)}` : "—",
  }))

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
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

      <div className="grid gap-10 sm:grid-cols-2">
        <ColumnChart title="Revenue" items={revItems} format="" />
        <ColumnChart title="EPS (diluted)" items={epsItems} format="per share" />
      </div>
    </div>
  )
}
