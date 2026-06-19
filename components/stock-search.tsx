"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, Clock, History } from "lucide-react"
import { CompanyLogo } from "@/components/company-logo"

interface Item {
  symbol: string
  name: string
}

const RECENT_KEY = "invest.recent" // viewed stocks (written by stock pages)
const SEARCH_KEY = "invest.searches" // searched stocks

function loadList(key: string): Item[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function StockSearch() {
  const router = useRouter()
  const [q, setQ] = useState("")
  const [results, setResults] = useState<Item[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [viewed, setViewed] = useState<Item[]>([])
  const [searched, setSearched] = useState<Item[]>([])
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setViewed(loadList(RECENT_KEY))
    setSearched(loadList(SEARCH_KEY))
  }, [])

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

  function go(item: Item) {
    try {
      const next = [item, ...loadList(SEARCH_KEY).filter((x) => x.symbol !== item.symbol)].slice(0, 8)
      localStorage.setItem(SEARCH_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
    setOpen(false)
    setQ("")
    router.push(`/stocks/${item.symbol.toUpperCase()}`)
  }

  const showRecents = q.trim().length < 1
  const hasRecents = viewed.length > 0 || searched.length > 0

  function onKey(e: React.KeyboardEvent) {
    if (showRecents) return
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === "Enter" && results[active]) go(results[active])
  }

  const Row = ({ item, i }: { item: Item; i?: number }) => (
    <button
      onClick={() => go(item)}
      onMouseEnter={() => i != null && setActive(i)}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${i != null && i === active ? "bg-white/[0.06]" : "hover:bg-white/[0.04]"}`}
    >
      <CompanyLogo symbol={item.symbol} size={32} />
      <div className="min-w-0">
        <div className="text-sm font-semibold text-foreground">{item.symbol}</div>
        <div className="truncate text-xs text-muted-foreground">{item.name}</div>
      </div>
    </button>
  )

  return (
    <div ref={boxRef} className="relative">
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
        <Search size={18} className="shrink-0 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="Search any stock — Apple, NVDA, Tesla…"
          className="w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {open && (showRecents ? hasRecents : results.length > 0) && (
        <div className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-[0_12px_48px_rgba(0,0,0,0.5)]">
          {showRecents ? (
            <>
              {viewed.length > 0 && (
                <div className="mb-1">
                  <p className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <Clock size={11} /> Recently viewed
                  </p>
                  {viewed.slice(0, 5).map((it) => <Row key={`v-${it.symbol}`} item={it} />)}
                </div>
              )}
              {searched.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <History size={11} /> Recent searches
                  </p>
                  {searched.slice(0, 5).map((it) => <Row key={`s-${it.symbol}`} item={it} />)}
                </div>
              )}
            </>
          ) : (
            results.map((it, i) => <Row key={it.symbol} item={it} i={i} />)
          )}
        </div>
      )}
    </div>
  )
}
