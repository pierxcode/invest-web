"use client"

import { useEffect, useRef } from "react"

const COLORS = ["#2ed3a0", "#0070f3", "#f5a623", "#ff4d4d", "#7928ca", "#ffffff"]

/** One-shot particle fireworks overlay. Mount it to fire; it self-fades (~1.8s). */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const W = (canvas.width = window.innerWidth)
    const H = (canvas.height = window.innerHeight)
    const N = 160
    const parts = Array.from({ length: N }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 160,
      y: H * 0.4,
      vx: (Math.random() - 0.5) * 16,
      vy: Math.random() * -15 - 5,
      size: 4 + Math.random() * 5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.5,
    }))
    const g = 0.34
    let raf = 0
    let start = 0
    function frame(t: number) {
      if (!start) start = t
      const elapsed = t - start
      ctx!.clearRect(0, 0, W, H)
      for (const p of parts) {
        p.vy += g
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        ctx!.save()
        ctx!.translate(p.x, p.y)
        ctx!.rotate(p.rot)
        ctx!.globalAlpha = Math.max(0, 1 - elapsed / 1800)
        ctx!.fillStyle = p.color
        ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
        ctx!.restore()
      }
      if (elapsed < 1900) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[100]" aria-hidden />
}
