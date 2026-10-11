"use client"
import { useEffect, useRef } from "react"
import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

interface GlyphMatrixProps extends HTMLAttributes<HTMLCanvasElement> {
  glyphs?: string
  cellSize?: number
  mutationRate?: number
  interval?: number
  fadeBottom?: number
  color?: string
  /** Render glyphs only inside the edge of the canvas. */
  variant?: "background" | "border"
  borderWidth?: number
}

/** An animated grid of subtly shifting glyphs, with theme-aware color. */
export function GlyphMatrix({
  glyphs = "01·•+*/\\<>=",
  cellSize = 14,
  mutationRate = 0.04,
  interval = 90,
  className,
  fadeBottom = 0.6,
  color = "#6B7280",
  variant = "background",
  borderWidth = 12,
  style,
  ...props
}: GlyphMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rgbaRef = useRef({ r: 107, g: 114, b: 128, a: 1 })

  useEffect(() => {
    const probe = document.createElement("canvas")
    probe.width = 1
    probe.height = 1
    const probeCtx = probe.getContext("2d")
    if (!probeCtx) return
    probeCtx.fillStyle = "#6B7280"
    probeCtx.fillStyle = color
    probeCtx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data
    rgbaRef.current = { r, g, b, a: a / 255 }
  }, [color])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let cols = 0,
      rows = 0,
      raf = 0,
      last = 0,
      stopped = false
    let cells: string[] = [],
      alphas: number[] = []
    const characters = Array.from(glyphs || "01")
    const size = Math.max(4, cellSize)
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const { clientWidth: w, clientHeight: h } = canvas
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / size)
      rows = Math.ceil(h / size)
      cells = new Array(cols * rows)
        .fill(0)
        .map(() => characters[Math.floor(Math.random() * characters.length)])
      alphas = new Array(cols * rows).fill(0).map(() => 0.05 + Math.random() * 0.35)
    }
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      ctx.clearRect(0, 0, w, h)
      ctx.font = size - 2 + "px ui-monospace, SFMono-Regular, Menlo, monospace"
      ctx.textBaseline = "top"
      const { r, g, b, a: colorAlpha } = rgbaRef.current
      for (let y = 0; y < rows; y++) {
        const fade = fadeBottom > 0 ? 1 - (y / rows) * Math.min(1, fadeBottom) : 1
        for (let x = 0; x < cols; x++) {
          if (variant === "border") {
            const edge = Math.max(1, borderWidth)
            if (
              x * size >= edge &&
              y * size >= edge &&
              (x + 1) * size <= w - edge &&
              (y + 1) * size <= h - edge
            )
              continue
          }
          const i = y * cols + x
          const a = alphas[i] * fade * colorAlpha
          ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + a + ")"
          ctx.fillText(cells[i], x * size, y * size)
        }
      }
    }
    const tick = (t: number) => {
      if (stopped) return
      if (t - last >= Math.max(16, interval)) {
        last = t
        const total = cols * rows
        const mutations = total
          ? Math.max(1, Math.floor(total * Math.max(0, Math.min(1, mutationRate))))
          : 0
        for (let n = 0; n < mutations; n++) {
          const i = Math.floor(Math.random() * total)
          cells[i] = characters[Math.floor(Math.random() * characters.length)]
          alphas[i] = 0.05 + Math.random() * 0.45
        }
        draw()
      }
      raf = requestAnimationFrame(tick)
    }
    const updateMotion = () => {
      cancelAnimationFrame(raf)
      draw()
      if (!motion.matches) raf = requestAnimationFrame(tick)
    }
    resize()
    updateMotion()
    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(canvas)
    motion.addEventListener("change", updateMotion)
    canvas.addEventListener("glyph-recolor", draw)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      motion.removeEventListener("change", updateMotion)
      canvas.removeEventListener("glyph-recolor", draw)
    }
  }, [glyphs, cellSize, mutationRate, interval, fadeBottom, variant, borderWidth])

  useEffect(() => {
    canvasRef.current?.dispatchEvent(new Event("glyph-recolor"))
  }, [color])

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none", className)}
      style={{ width: "100%", height: "100%", display: "block", ...style }}
      aria-hidden="true"
      {...props}
    />
  )
}
export default GlyphMatrix

interface LiquidGlassBorderProps {
  className?: string
}

/**
 * Decorative liquid-glass edge: bevelled thickness, a specular rim that turns
 * toward the pointer, and a soft glare. Place inside a positioned card or link;
 * pointer tracking is attached to the parent element.
 */
export function LiquidGlassBorder({ className }: LiquidGlassBorderProps) {
  const ref = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return
    let raf = 0
    const move = (ev: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect()
        const x = ev.clientX - r.left
        const y = ev.clientY - r.top
        const angle = (Math.atan2(y - r.height / 2, x - r.width / 2) * 180) / Math.PI + 90
        host.style.setProperty("--lg-x", x + "px")
        host.style.setProperty("--lg-y", y + "px")
        host.style.setProperty("--lg-angle", angle.toFixed(1) + "deg")
      })
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      host.style.removeProperty("--lg-angle")
    }
    host.addEventListener("pointermove", move)
    host.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(raf)
      host.removeEventListener("pointermove", move)
      host.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <span ref={ref} className={cn("liquid-glass", className)} aria-hidden="true">
      <span className="liquid-glass-edge" />
      <span className="liquid-glass-rim" />
      <span className="liquid-glass-glare" />
      <span className="liquid-glass-glare-rim" />
    </span>
  )
}
