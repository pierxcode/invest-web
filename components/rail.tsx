import Link from "next/link"
import { ArrowRight } from "lucide-react"

/**
 * A horizontally scrolling row of cards under a tappable heading — the shape
 * that reads best on a phone, because it shows there is more to the right
 * instead of stacking twenty tiles down the page.
 *
 * Scroll snapping keeps cards aligned; the right-hand card is deliberately
 * allowed to bleed past the edge so the rail looks scrollable at rest.
 */
export function Rail({
  title,
  sub,
  href,
  children,
}: {
  title: string
  sub?: string
  href?: string
  children: React.ReactNode
}) {
  const heading = (
    <span className="group inline-flex items-center gap-2">
      <span className="text-xl font-semibold tracking-tight text-white">{title}</span>
      {href && (
        <ArrowRight
          size={18}
          className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      )}
    </span>
  )

  return (
    <section className="mb-12">
      <div className="mb-4">
        {href ? <Link href={href}>{heading}</Link> : heading}
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>

      {/* Negative margin lets the rail bleed to the screen edge on mobile while
          the page keeps its gutter. */}
      <div className="-mx-6 px-6">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
          {/* Trailing spacer so the last card can scroll clear of the gutter. */}
          <div className="w-2 shrink-0" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
