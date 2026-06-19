import type { Metadata } from "next"
import { SiteNav } from "@/components/site-nav"
import { LearnHub } from "@/components/learn-hub"
import { IconLearn } from "@/components/nav-icons"

export const metadata: Metadata = {
  title: "Learn — Invest",
  description: "Master investing with 30 plain-English lessons and quizzes. Build a learning streak.",
}

export default function LearnPage() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <IconLearn size={22} />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Learn to invest</h1>
            <p className="text-sm text-muted-foreground">Short lessons with quizzes. Keep your streak alive.</p>
          </div>
        </div>

        <LearnHub />
      </div>
    </main>
  )
}
