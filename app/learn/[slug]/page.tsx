import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, Clock } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LESSONS, getLesson } from "@/lib/lessons"

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const lesson = getLesson(slug)
  if (!lesson) return { title: "Lesson — Invest" }
  return { title: `${lesson.title} — Learn | Invest`, description: lesson.summary }
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params
  const lesson = getLesson(slug)
  if (!lesson) notFound()

  const idx = LESSONS.findIndex((l) => l.slug === slug)
  const next = LESSONS[idx + 1]

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <article className="mx-auto max-w-2xl px-6 pb-24 pt-12">
        <Link href="/learn" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> All lessons
        </Link>

        <div className="mb-3 flex items-center gap-2">
          <Badge variant={lesson.level === "Beginner" ? "success" : "blue"}>{lesson.level}</Badge>
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock size={11} /> {lesson.minutes} min read
          </span>
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-white">{lesson.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{lesson.summary}</p>

        <div className="mt-10 space-y-8">
          {lesson.sections.map((s, i) => (
            <section key={i}>
              <h2 className="mb-2 text-xl font-semibold text-white">{s.heading}</h2>
              <p className="text-[15px] leading-relaxed text-foreground/80">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          {next ? (
            <Link href={`/learn/${next.slug}`} className="group">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Next lesson</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-semibold text-white">
                {next.title} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          ) : (
            <Link href="/onboarding">
              <Button size="lg">Start investing with €1M</Button>
            </Link>
          )}
          <Link href="/market" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            Browse the market →
          </Link>
        </div>
      </article>
    </main>
  )
}
