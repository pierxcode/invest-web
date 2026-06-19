import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Clock } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconLearn } from "@/components/nav-icons"
import { LESSONS } from "@/lib/lessons"

export const metadata: Metadata = {
  title: "Learn — Invest",
  description: "Learn to invest with plain-English lessons and zero risk.",
}

export default function LearnPage() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-12">
        <div className="mb-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <IconLearn size={22} />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Learn to invest</h1>
            <p className="text-sm text-muted-foreground">Short, plain-English lessons. Practise everything risk-free.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {LESSONS.map((l) => (
            <Link
              key={l.slug}
              href={`/learn/${l.slug}`}
              className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-zinc-700"
            >
              <div className="mb-3 flex items-center gap-2">
                <Badge variant={l.level === "Beginner" ? "success" : "blue"}>{l.level}</Badge>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock size={11} /> {l.minutes} min
                </span>
              </div>
              <h2 className="text-lg font-semibold text-white">{l.title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{l.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-foreground">
                Read lesson <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card p-7 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-lg font-semibold text-white">Ready to practise?</h3>
            <p className="mt-1 text-sm text-muted-foreground">Put these lessons to work with €1,000,000 in virtual cash.</p>
          </div>
          <Link href="/onboarding" className="shrink-0">
            <Button size="lg">Start investing</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
