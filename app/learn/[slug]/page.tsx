import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { LESSONS, getLesson } from "@/lib/lessons"
import { SiteNav } from "@/components/site-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LessonQuiz } from "@/components/lesson-quiz"

const levelVariant = { Beginner: "success", Intermediate: "blue", Advanced: "warning" } as const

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
  return { title: `${lesson.title} — Learn | Invest`, description: lesson.subtitle }
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params
  const lesson = getLesson(slug)
  if (!lesson) notFound()

  const idx = LESSONS.findIndex((l) => l.slug === slug)
  const next = LESSONS[idx + 1]
  const paragraphs = lesson.body.split(/\n{2,}|\n/).map((p) => p.trim()).filter(Boolean)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <article className="mx-auto max-w-2xl px-6 pb-24 pt-12">
        <Link href="/learn" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> All lessons
        </Link>

        <div className="mb-3 flex items-center gap-2">
          <span className="text-2xl">{lesson.emoji}</span>
          <Badge variant={levelVariant[lesson.level]}>{lesson.level}</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{lesson.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{lesson.subtitle}</p>

        <div className="mt-8 space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-foreground/85">{p}</p>
          ))}
        </div>

        <div className="mt-10">
          <LessonQuiz slug={lesson.slug} quiz={lesson.quiz} />
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          {next ? (
            <Link href={`/learn/${next.slug}`} className="group">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Next lesson</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-semibold text-white">
                {next.emoji} {next.title} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          ) : (
            <Link href="/onboarding">
              <Button size="lg">Start investing with €1M</Button>
            </Link>
          )}
          <Link href="/learn" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            All lessons →
          </Link>
        </div>
      </article>
    </main>
  )
}
