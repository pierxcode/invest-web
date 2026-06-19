"use client"

import Link from "next/link"
import { Check } from "lucide-react"
import { TRACKS, LESSONS } from "@/lib/lessons"
import { useLearning } from "@/lib/store/learning"
import { LearningStreak } from "@/components/learning-streak"
import { Badge } from "@/components/ui/badge"

const levelVariant = { Beginner: "success", Intermediate: "blue", Advanced: "warning" } as const

export function LearnHub() {
  const { isComplete } = useLearning()

  return (
    <>
      <LearningStreak />

      {TRACKS.map((track) => {
        const done = track.lessons.filter((l) => isComplete(l.slug)).length
        return (
          <section key={track.title} className="mt-10">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-xl font-semibold tracking-tight text-white">{track.title}</h2>
              <Badge variant={levelVariant[track.level]}>{track.level}</Badge>
              <span className="text-xs text-muted-foreground">
                {done}/{track.lessons.length}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {track.lessons.map((l) => {
                const complete = isComplete(l.slug)
                return (
                  <Link
                    key={l.slug}
                    href={`/learn/${l.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-zinc-700"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-xl">
                      {l.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{l.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{l.subtitle}</p>
                    </div>
                    {complete && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}

      <p className="mt-10 text-center text-xs text-muted-foreground/60">{LESSONS.length} lessons · learn at your own pace</p>
    </>
  )
}
