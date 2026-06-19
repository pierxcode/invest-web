"use client"

import { useEffect, useState } from "react"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const OPEN = 9 * 60 + 30 // 9:30 ET
const CLOSE = 16 * 60 // 16:00 ET

function etInfo(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)
  const wd = parts.find((p) => p.type === "weekday")?.value ?? "Mon"
  let hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0")
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0")
  if (hour === 24) hour = 0
  return { dayIdx: DAYS.indexOf(wd), mins: hour * 60 + minute }
}

function fmtDur(m: number) {
  const h = Math.floor(m / 60)
  const mm = m % 60
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`
}

export function MarketStatus({ compact = false }: { compact?: boolean }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])

  if (!now) return <div className={`${compact ? "h-9 w-44" : "h-[78px]"} animate-pulse rounded-xl border border-border bg-card`} />

  const { dayIdx, mins } = etInfo(now)
  const weekday = dayIdx >= 1 && dayIdx <= 5
  const isOpen = weekday && mins >= OPEN && mins < CLOSE

  let dot = "bg-danger"
  let label = "Market closed"
  let sub = "Opens Monday 9:30 AM ET"

  if (isOpen) {
    dot = "bg-success"
    label = "Market open"
    sub = `Closes in ${fmtDur(CLOSE - mins)}`
  } else if (weekday && mins < OPEN) {
    dot = "bg-warning"
    label = "Pre-market"
    sub = `Opens in ${fmtDur(OPEN - mins)}`
  } else {
    const next = dayIdx === 5 || dayIdx === 6 || dayIdx === 0 ? "Monday" : "tomorrow"
    dot = weekday ? "bg-warning" : "bg-danger"
    label = weekday && mins >= CLOSE ? "After hours" : "Market closed"
    sub = `Opens ${next} 9:30 AM ET`
  }

  const dotEl = (
    <span className="relative flex h-2.5 w-2.5">
      {isOpen && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dot} opacity-70`} />}
      <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`} />
    </span>
  )

  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
        {dotEl}
        <span className="text-xs font-semibold text-foreground">{label}</span>
        <span className="truncate text-[11px] text-muted-foreground">· {sub}</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4">
      {dotEl}
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </div>
      <span className="ml-auto font-mono text-xs text-muted-foreground">
        {new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(now)} ET
      </span>
    </div>
  )
}
