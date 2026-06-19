"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

// Tracks completed lessons + a daily learning streak (localStorage).

const KEY = "invest.learn.v1"

function dayStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

interface LearnState {
  completed: string[]
  streak: number
  best: number
  lastDate: string | null
  days: string[] // ISO day strings on which a lesson was completed
}

const EMPTY: LearnState = { completed: [], streak: 0, best: 0, lastDate: null, days: [] }

interface Ctx {
  hydrated: boolean
  completed: string[]
  streak: number
  best: number
  days: string[]
  isComplete: (slug: string) => boolean
  markComplete: (slug: string) => void
}

const LearningContext = createContext<Ctx | null>(null)

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnState>(EMPTY)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) })
    } catch {
      /* ignore */
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state, hydrated])

  const markComplete = useCallback((slug: string) => {
    setState((s) => {
      const completed = s.completed.includes(slug) ? s.completed : [...s.completed, slug]
      const today = dayStr()
      if (s.lastDate === today) return { ...s, completed }
      const yesterday = dayStr(new Date(Date.now() - 86_400_000))
      const streak = s.lastDate === yesterday ? s.streak + 1 : 1
      const days = s.days.includes(today) ? s.days : [...s.days, today]
      return { completed, streak, best: Math.max(s.best, streak), lastDate: today, days }
    })
  }, [])

  const isComplete = useCallback((slug: string) => state.completed.includes(slug), [state.completed])

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      completed: state.completed,
      streak: state.streak,
      best: state.best,
      days: state.days,
      isComplete,
      markComplete,
    }),
    [hydrated, state.completed, state.streak, state.best, state.days, isComplete, markComplete]
  )

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>
}

export function useLearning() {
  const ctx = useContext(LearningContext)
  if (!ctx) throw new Error("useLearning must be used within LearningProvider")
  return ctx
}
