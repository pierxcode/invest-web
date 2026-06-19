"use client"

import { useState } from "react"
import { Share2, Check } from "lucide-react"
import { usePortfolio } from "@/lib/store/portfolio"

/** Shares the signed-in user's public portfolio page (Web Share API → clipboard). */
export function ShareButton({ className }: { className?: string }) {
  const { userId, account, isOnboarded } = usePortfolio()
  const [copied, setCopied] = useState(false)
  if (!isOnboarded || !userId) return null

  async function share() {
    const url = `${window.location.origin}/p/${userId}`
    const title = `${account?.username ?? "My"} portfolio on Invest`
    if (navigator.share) {
      try {
        await navigator.share({ title, text: "Check out my portfolio on Invest", url })
        return
      } catch {
        /* user cancelled or unsupported — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      onClick={share}
      className={
        className ??
        "flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-black transition-opacity hover:opacity-90"
      }
    >
      {copied ? <Check size={14} /> : <Share2 size={14} />}
      {copied ? "Link copied" : "Share"}
    </button>
  )
}
