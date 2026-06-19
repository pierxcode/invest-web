"use client"

import { Flame } from "lucide-react"
import { useLearning } from "@/lib/store/learning"
import { LESSONS } from "@/lib/lessons"

function dayStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

const WD = ["S", "M", "T", "W", "T", "F", "S"]

export function LearningStreak() {
  const { hydrated, streak, best, days, completed } = useLearning()

  const now = new Date()
  const sunday = new Date(now)
  sunday.setDate(now.getDate() - now.getDay())
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + i)
    return d
  })
  const todayS = dayStr(now)
  const doneSet = new Set(days)
  const total = LESSONS.length
  const done = completed.length

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Flame size={30} className={streak > 0 ? "text-success" : "text-muted-foreground/40"} />
          <div>
            <p className="text-3xl font-bold leading-none text-white">
              {hydrated ? streak : 0} <span className="text-base font-medium text-muted-foreground">days</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{streak > 0 ? "Keep it going!" : "Start your streak today"}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Best</p>
          <p className="text-2xl font-bold leading-none text-white">{hydrated ? best : 0}</p>
          <p className="text-[11px] text-muted-foreground">days</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {week.map((d, i) => {
          const s = dayStr(d)
          const isToday = s === todayS
          const filled = doneSet.has(s)
          return (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground">{WD[d.getDay()]}</span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                  filled
                    ? "border-success/40 bg-success/15 text-success"
                    : isToday
                      ? "border-border bg-white/[0.04]"
                      : "border-border/60"
                }`}
              >
                {filled && <Flame size={15} />}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
        <span className="text-muted-foreground">
          {done === 0 ? "No lesson completed yet today" : `${done} of ${total} lessons completed`}
        </span>
        {done > 0 && <span className="font-semibold text-success">{Math.round((done / total) * 100)}%</span>}
      </div>
    </div>
  )
}
