"use client"

import { useEffect, useRef } from "react"

const COLORS = ["#0070f3", "#2ed3a0", "#f5a623", "#7928ca", "#50e3c2", "#ff4d4d"]

interface Node {
  x: number
  y: number
  hx: number
  hy: number
  vx: number
  vy: number
  r: number
  c: string
}

/** Animated palette-colored particle network that settles into a rising chart. */
export function HeroNetwork() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let W = 0
    let H = 0
    const nodes: Node[] = []

    function seed() {
      nodes.length = 0
      const N = Math.max(28, Math.min(90, Math.floor(W / 16)))
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1)
        const baseY = H * (0.8 - 0.55 * t) + (Math.random() - 0.5) * H * 0.55
        const x = t * W + (Math.random() - 0.5) * 36
        const y = Math.max(6, Math.min(H - 6, baseY))
        nodes.push({
          x,
          y,
          hx: x,
          hy: y,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: 1 + Math.random() * 1.6,
          c: COLORS[i % COLORS.length],
        })
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = rect.width
      H = rect.height
      canvas!.width = W * dpr
      canvas!.height = H * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    let raf = 0
    function frame() {
      ctx!.clearRect(0, 0, W, H)
      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        n.vx += (n.hx - n.x) * 0.0006
        n.vy += (n.hy - n.y) * 0.0006
        n.vx *= 0.99
        n.vy *= 0.99
      }
      const maxD = 115
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d = Math.hypot(dx, dy)
          if (d < maxD) {
            ctx!.globalAlpha = (1 - d / maxD) * 0.16
            ctx!.strokeStyle = a.c
            ctx!.lineWidth = 0.7
            ctx!.beginPath()
            ctx!.moveTo(a.x, a.y)
            ctx!.lineTo(b.x, b.y)
            ctx!.stroke()
          }
        }
      }
      for (const n of nodes) {
        ctx!.globalAlpha = 0.75
        ctx!.fillStyle = n.c
        ctx!.beginPath()
        ctx!.arc(n.x, n.y, n.r, 0, 6.283)
        ctx!.fill()
      }
      ctx!.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }

    resize()
    frame()
    window.addEventListener("resize", resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
    }
  }, [])

  return <canvas ref={ref} className="h-full w-full" aria-hidden />
}
