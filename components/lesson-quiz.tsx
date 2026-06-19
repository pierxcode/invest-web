"use client"

import { useState } from "react"
import { Check, X, Sparkles } from "lucide-react"
import type { QuizQuestion } from "@/lib/lessons"
import { useLearning } from "@/lib/store/learning"

export function LessonQuiz({ slug, quiz }: { slug: string; quiz: QuizQuestion }) {
  const { markComplete, isComplete } = useLearning()
  const [picked, setPicked] = useState<number | null>(null)
  const [solved, setSolved] = useState(false)

  // Reflect prior completion after hydration.
  const alreadyDone = isComplete(slug)
  const isSolved = solved || alreadyDone

  function choose(i: number) {
    if (isSolved) return
    setPicked(i)
    if (i === quiz.correctIndex) {
      setSolved(true)
      markComplete(slug)
    }
  }

  const wrongPick = picked != null && picked !== quiz.correctIndex && !isSolved

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={14} className="text-muted-foreground" />
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Quick check</p>
      </div>

      <p className="mb-4 text-base font-semibold text-foreground">{quiz.question}</p>

      <div className="space-y-2">
        {quiz.options.map((opt, i) => {
          const correct = i === quiz.correctIndex
          const showCorrect = isSolved && correct
          const showWrong = picked === i && !correct && !isSolved
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={isSolved}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                showCorrect
                  ? "border-success/40 bg-success/10 text-foreground"
                  : showWrong
                    ? "border-danger/40 bg-danger/10 text-foreground"
                    : isSolved
                      ? "border-border text-muted-foreground"
                      : "border-border text-foreground hover:border-zinc-600 hover:bg-white/[0.03]"
              }`}
            >
              <span>{opt}</span>
              {showCorrect && <Check size={16} className="shrink-0 text-success" strokeWidth={3} />}
              {showWrong && <X size={16} className="shrink-0 text-danger" strokeWidth={3} />}
            </button>
          )
        })}
      </div>

      {wrongPick && <p className="mt-3 text-sm font-medium text-danger">Not quite — try again.</p>}

      {isSolved && (
        <div className="mt-4 rounded-xl border border-success/20 bg-success/[0.04] p-4">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-success">
            <Check size={15} strokeWidth={3} /> Correct
          </p>
          <p className="text-[13px] leading-relaxed text-muted-foreground">{quiz.explanation}</p>
        </div>
      )}
    </div>
  )
}
