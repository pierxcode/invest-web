import Link from "next/link"
import { CompanyLogo } from "@/components/company-logo"
import { compareSlug, type Comparison } from "@/lib/comparisons"

/**
 * Head-to-head shortcuts. "AAPL or MSFT" is how beginners actually think about
 * picking a first stock — and the /compare pages already exist, so the home
 * page just needs to point at them.
 */
export function CompareStrip({ pairs }: { pairs: Comparison[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {pairs.map((c) => (
        <Link
          key={`${c.a}-${c.b}`}
          href={`/compare/${compareSlug(c.a, c.b)}`}
          className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 transition-colors hover:border-zinc-700"
        >
          <span className="flex items-center gap-2">
            <CompanyLogo symbol={c.a} size={26} />
            <span className="text-sm font-semibold text-foreground">{c.a}</span>
          </span>
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">vs</span>
          <span className="flex items-center gap-2">
            <CompanyLogo symbol={c.b} size={26} />
            <span className="text-sm font-semibold text-foreground">{c.b}</span>
          </span>
        </Link>
      ))}
    </div>
  )
}
