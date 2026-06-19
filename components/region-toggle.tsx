"use client"

import { useRouter } from "next/navigation"

const REGIONS: [string, string][] = [
  ["us", "🇺🇸 US"],
  ["eu", "🇪🇺 Europe"],
]

export function RegionToggle({ region }: { region: string }) {
  const router = useRouter()
  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1">
      {REGIONS.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => router.push(`/market?region=${k}`)}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            region === k ? "bg-white text-black" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
