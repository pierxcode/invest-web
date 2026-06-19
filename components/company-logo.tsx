"use client"

import { useState } from "react"

/** Company logo by ticker (FMP, same source as the iOS app), with an initials fallback. */
export function CompanyLogo({ symbol, size = 36, className }: { symbol: string; size?: number; className?: string }) {
  const [err, setErr] = useState(false)

  if (err) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-bold text-muted-foreground ${className ?? ""}`}
      >
        {symbol.slice(0, 2).toUpperCase()}
      </div>
    )
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ${className ?? ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://financialmodelingprep.com/image-stock/${symbol}.png`}
        alt={symbol}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setErr(true)}
        className="h-full w-full object-contain p-1"
      />
    </div>
  )
}
