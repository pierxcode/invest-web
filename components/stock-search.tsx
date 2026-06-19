"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { CompanyLogo } from "@/components/company-logo"

interface Result {
  symbol: string
  name: string
}

export function StockSearch() {
  const router = useRouter()
  const [q, setQ] = useState("")
  const [results, setResults] = useState<Result[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (q.trim().length < 1) {
      setResults([])
      return
    }
    const id = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
        .then((r) => r.json())
        .then((j) => {
          setResults(j.results ?? [])
          setActive(0)
          setOpen(true)
        })
        .catch(() => {})
    }, 200)
    return () => clearTimeout(id)
  }, [q])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  function go(symbol: string) {
    setOpen(false)
    setQ("")
    router.push(`/stocks/${symbol.toUpperCase()}`)
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === "Enter") {
      if (results[active]) go(results[active].symbol)
      else if (q.trim()) go(q.trim())
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
        <Search size={18} className="shrink-0 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={onKey}
          placeholder="Search any stock — Apple, NVDA, Tesla…"
          className="w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-[0_12px_48px_rgba(0,0,0,0.5)]">
          {results.map((r, i) => (
            <button
              key={r.symbol}
              onClick={() => go(r.symbol)}
              onMouseEnter={() => setActive(i)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${i === active ? "bg-white/[0.06]" : ""}`}
            >
              <CompanyLogo symbol={r.symbol} size={32} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground">{r.symbol}</div>
                <div className="truncate text-xs text-muted-foreground">{r.name}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
