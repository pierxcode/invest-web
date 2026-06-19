import * as React from "react"
import { cn } from "@/lib/utils"

/** Determinate progress bar. `value` is 0–100. */
export function Progress({
  value = 0,
  className,
  indicatorClassName,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { value?: number; indicatorClassName?: string }) {
  const pct = Math.min(Math.max(value, 0), 100)
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-secondary", className)}
      {...props}
    >
      <div
        className={cn("h-full rounded-full bg-foreground transition-all", indicatorClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
