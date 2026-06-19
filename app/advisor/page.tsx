"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp, Sparkles } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"
import { SiteNav } from "@/components/site-nav"

interface Msg {
  role: "user" | "assistant"
  content: string
}

const SUGGESTIONS = [
  "How diversified is my portfolio?",
  "Explain my biggest holding",
  "What should I research next?",
  "Teach me about P/E ratios",
]

export default function AdvisorPage() {
  const { cash, positions, isOnboarded } = usePortfolio()
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, loading])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    const next = [...messages, { role: "user" as const, content: trimmed }]
    setMessages(next)
    setInput("")
    setLoading(true)
    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          portfolio: {
            cash,
            positions: positions.map((p) => ({ symbol: p.symbol, quantity: p.quantity, averageCost: p.averageCost })),
          },
        }),
      })
      const j = await res.json()
      setMessages((m) => [...m, { role: "assistant", content: j.reply ?? "…" }])
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I couldn't connect just now. Please try again." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex h-screen flex-col bg-background text-foreground antialiased">
      <SiteNav />

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-8">
          {messages.length === 0 ? (
            <div className="pt-10 text-center">
              <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-foreground">
                <Sparkles size={26} />
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-white">Your AI advisor</h1>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Ask about your portfolio, a stock, or how investing works. Educational only — not financial advice.
              </p>
              {!isOnboarded && (
                <p className="mt-3 text-xs text-muted-foreground/70">
                  Tip: start with €1M to get portfolio-aware answers.
                </p>
              )}
              <div className="mx-auto mt-8 grid max-w-md gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground/80 transition-colors hover:border-zinc-700 hover:text-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-white text-black"
                        : "border border-border bg-card text-foreground/90"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl border border-border bg-card px-4 py-3">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border bg-background/80 backdrop-blur">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="mx-auto flex max-w-2xl items-end gap-2 px-6 py-4"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
            rows={1}
            placeholder="Ask your advisor…"
            className="max-h-32 flex-1 resize-none rounded-xl border border-input bg-white/[0.04] px-4 py-2.5 text-sm text-foreground outline-none focus:border-ring/60"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-black transition-opacity disabled:opacity-30"
            aria-label="Send"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        </form>
        <p className="pb-3 text-center text-[11px] text-muted-foreground/50">
          AI can make mistakes · educational only, not financial advice
        </p>
      </div>
    </main>
  )
}
