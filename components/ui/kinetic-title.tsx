"use client"

import { useEffect, useRef, useState } from "react"

interface KineticTitleProps {
  /** Leading text segment rendered in primary foreground color (e.g. "Hi, I’m "). */
  prefix?: string
  /** Accent text segment rendered with theme prism gradient (e.g. "Dome."). */
  accent: string
  /** Whether dark theme is active (updates particle palette cleanly). */
  dark: boolean
  /** Accessible class name for layout sizing. */
  className?: string
}

interface Particle {
  ox: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  phase: number
}

/**
 * Interactive gravitational-lensing / radial-repulsion kinetic typography.
 * Rasterizes the display heading into high-density spring particles on a Retina canvas:
 * - At rest: particles settle onto exact home coordinates so typography stays razor sharp.
 * - On pointer hover/sweep: a circular repulsion void pushes nearby strokes outward along
 *   an Einstein-ring arc and stretches displaced particles into fine kinetic micro-strokes,
 *   then smoothly springs back into crisp letterforms when the pointer leaves.
 * Respects `prefers-reduced-motion: reduce` by rendering standard static HTML text.
 */
export function KineticTitle({ prefix = "", accent, dark, className }: KineticTitleProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  )

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let particles: Particle[] = []
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let disposed = false

    const pointer = {
      x: -9999,
      y: -9999,
      px: -9999,
      py: -9999,
      vx: 0,
      vy: 0,
      active: false,
    }

    const fullText = `${prefix}${accent}`

    const sampleGlyphs = () => {
      const rect = wrap.getBoundingClientRect()
      width = Math.max(240, Math.round(rect.width))
      // Match clamp(44px, 5.4vw, 76px) and auto-fit horizontally so text never clips on narrow viewports
      let fontSize = Math.round(Math.max(38, Math.min(76, window.innerWidth * 0.054)))
      const probe = document.createElement("canvas").getContext("2d")
      if (probe) {
        probe.font = `700 ${fontSize}px "Space Grotesk", ui-sans-serif, system-ui, sans-serif`
        const rawW = probe.measureText(fullText).width
        if (rawW > width - 16) {
          fontSize = Math.max(28, Math.floor(fontSize * ((width - 16) / rawW)))
        }
      }
      const padTop = 34
      const padBottom = 38
      height = Math.round(fontSize * 1.12 + padTop + padBottom)
      dpr = Math.min(2, window.devicePixelRatio || 1)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      // Render crisp text onto an offscreen probe canvas to sample exact pixel positions & colors
      const off = document.createElement("canvas")
      off.width = width
      off.height = height
      const octx = off.getContext("2d", { willReadFrequently: true })
      if (!octx) return

      const fontSpec = `700 ${fontSize}px "Space Grotesk", ui-sans-serif, system-ui, sans-serif`
      octx.font = fontSpec
      octx.textBaseline = "alphabetic"

      // Apply subtle tight display tracking manually so it mirrors CSS letter-spacing: -0.04em
      const tracking = -fontSize * 0.035
      const chars = Array.from(fullText)
      const baselineY = padTop + fontSize * 0.88
      let cursorX = 2

      // Measure prefix width and total width for exact gradient placement across accent word
      const charX: number[] = []
      for (let i = 0; i < chars.length; i++) {
        charX.push(cursorX)
        cursorX += octx.measureText(chars[i]).width + tracking
      }
      const prefixLen = Array.from(prefix).length
      const accentStartX = charX[prefixLen] ?? 0
      const accentEndX = Math.max(accentStartX + 40, cursorX)

      const accentGrad = octx.createLinearGradient(accentStartX, padTop, accentEndX, baselineY)
      if (dark) {
        accentGrad.addColorStop(0, "#e0f2fe")
        accentGrad.addColorStop(0.42, "#7dd3fc")
        accentGrad.addColorStop(0.74, "#818cf8")
        accentGrad.addColorStop(1, "#fdba74")
      } else {
        accentGrad.addColorStop(0, "#0369a1")
        accentGrad.addColorStop(0.55, "#2563eb")
        accentGrad.addColorStop(1, "#ea580c")
      }

      const prefixColor = dark ? "#f1f5fb" : "#0f1b2d"

      for (let i = 0; i < chars.length; i++) {
        octx.fillStyle = i < prefixLen ? prefixColor : accentGrad
        octx.fillText(chars[i], charX[i], baselineY)
      }

      const img = octx.getImageData(0, 0, width, height).data
      // Fine dense step (~2px) makes text razor crisp at rest and breaks into delicate hairlines on hover
      const step = fontSize >= 60 ? 2 : 2
      const next: Particle[] = []

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4
          const alpha = img[idx + 3]
          if (alpha > 110) {
            const r = img[idx]
            const g = img[idx + 1]
            const b = img[idx + 2]
            const a = (alpha / 255).toFixed(2)
            next.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              color: `rgba(${r},${g},${b},${a})`,
              size: step * 0.96,
              phase: ((x * 13 + y * 29) % 360) * (Math.PI / 180),
            })
          }
        }
      }

      particles = next
    }

    let looping = false

    const ensureLoop = () => {
      if (!looping && !disposed) {
        looping = true
        raf = requestAnimationFrame(renderFrame)
      }
    }

    const renderFrame = () => {
      if (disposed) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Decay pointer velocity smoothly
      pointer.vx *= 0.85
      pointer.vy *= 0.85

      const radius = 74
      const radiusSq = radius * radius
      const stiffness = 0.075
      const damping = 0.84
      let anyMoving = pointer.active

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        // Harmonic spring restoring force toward home glyph coordinate
        let ax = (p.ox - p.x) * stiffness
        let ay = (p.oy - p.y) * stiffness

        // Circular gravitational-lensing radial repulsion around the pointer
        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < radiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const nx = dx / dist
            const ny = dy / dist
            const falloff = 1 - dist / radius
            // Strong smooth radial push creating a clean circular void + curved Einstein-ring perimeter
            const push = falloff * falloff * 24
            // Subtle tangential swirl curls letter tips gracefully like kavang.com
            const swirl = falloff * 2.1 * (Math.sin(p.phase) >= 0 ? 1 : -1)
            ax += nx * push - ny * swirl + pointer.vx * falloff * 0.2
            ay += ny * push + nx * swirl + pointer.vy * falloff * 0.2
          }
        }

        p.vx = (p.vx + ax) * damping
        p.vy = (p.vy + ay) * damping
        p.x += p.vx
        p.y += p.vy

        // Compute displacement from home position to morph into stretched kinetic hairline strokes!
        const dispX = p.x - p.ox
        const dispY = p.y - p.oy
        const disp = Math.hypot(dispX, dispY)
        const speed = Math.hypot(p.vx, p.vy)

        if (disp > 0.12 || speed > 0.08) {
          anyMoving = true
        } else if (!pointer.active) {
          p.x = p.ox
          p.y = p.oy
          p.vx = 0
          p.vy = 0
        }

        if (disp < 0.7) {
          ctx.fillStyle = p.color
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size)
        } else {
          // Stretched micro-stroke aligned along the curved ring arc (matches kavang.com curled fragments!)
          const strokeLen = Math.min(10.5, p.size + disp * 0.19 + speed * 0.5)
          const angle = Math.atan2(dispY, dispX) + Math.PI * 0.5
          const hx = Math.cos(angle) * strokeLen * 0.5
          const hy = Math.sin(angle) * strokeLen * 0.5

          ctx.strokeStyle = p.color
          ctx.lineWidth = Math.max(1.15, p.size * 0.68)
          ctx.lineCap = "round"
          ctx.beginPath()
          ctx.moveTo(p.x - hx, p.y - hy)
          ctx.lineTo(p.x + hx, p.y + hy)
          ctx.stroke()
        }
      }

      if (anyMoving) {
        raf = requestAnimationFrame(renderFrame)
      } else {
        looping = false
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, nx - pointer.px))
        pointer.vy = Math.max(-24, Math.min(24, ny - pointer.py))
      }
      pointer.px = nx
      pointer.py = ny
      pointer.x = nx
      pointer.y = ny
      pointer.active = true
      ensureLoop()
    }

    const onPointerLeave = () => {
      pointer.active = false
      pointer.x = -9999
      pointer.y = -9999
      ensureLoop()
    }

    const init = () => {
      if (disposed) return
      sampleGlyphs()
      looping = false
      cancelAnimationFrame(raf)
      ensureLoop()
    }

    // Re-sample once Space Grotesk font finishes loading so glyphs match exact display font
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init)
    }
    init()

    const ro = new ResizeObserver(() => {
      sampleGlyphs()
      ensureLoop()
    })
    ro.observe(wrap)

    canvas.addEventListener("pointermove", onPointerMove)
    canvas.addEventListener("pointerleave", onPointerLeave)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [prefix, accent, dark, reducedMotion])

  if (reducedMotion) {
    return (
      <h1 className={className}>
        {prefix}
        <span className="hero-name">{accent}</span>
      </h1>
    )
  }

  return (
    <div ref={wrapRef} className={"kinetic-title-wrap" + (className ? ` ${className}` : "")}>
      <h1 className="sr-only">
        {prefix}
        {accent}
      </h1>
      <canvas
        ref={canvasRef}
        className="kinetic-title-canvas"
        aria-hidden="true"
        title="Hover or sweep across the title"
      />
    </div>
  )
}

export default KineticTitle
