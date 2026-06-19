"use client"

import { useState } from "react"
import { Check, Link2 } from "lucide-react"

export function CopyButton({ text, label = "Copy invite link", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const el = document.createElement("textarea")
      el.value = text
      document.body.appendChild(el)
      el.select()
      try {
        document.execCommand("copy")
      } catch {
        /* ignore */
      }
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className={
        className ??
        "flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      }
    >
      {copied ? <Check size={14} className="text-success" /> : <Link2 size={14} />}
      {copied ? "Copied" : label}
    </button>
  )
}
