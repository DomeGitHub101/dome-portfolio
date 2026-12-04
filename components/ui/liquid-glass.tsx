"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export type LiquidGlassVariant = "card" | "pill" | "circle" | "lens"

interface LiquidGlassProps {
  /** Optical preset tuning refraction depth, blur, and rim luminance. */
  variant?: LiquidGlassVariant
  /** Override chromatic aberration spread (0 = none, 0.16 = subtle prism, 0.24 = strong). */
  aberration?: number
  /** Override refraction displacement scale multiplier. */
  strength?: number
  /** Override subtle optical blur (px) applied before refraction. */
  blur?: number
  /** Override specular Fresnel saturation boost. */
  saturation?: number
  /** Additional classes on the glass overlay wrapper. */
  className?: string
  /** Disable SVG backdrop refraction (keep specular bevel & rim only). */
  disableRefraction?: boolean
}

interface BoxMetrics {
  width: number
  height: number
  radius: number
}

interface OpticsPreset {
  bezelRatio: number
  minBezel: number
  maxBezel: number
  scale: number
  blur: number
  aberration: number
  saturation: number
  brightnessLight: number
  brightnessDark: number
  domeProfile: "squircle" | "spherical"
}

const PRESETS: Record<LiquidGlassVariant, OpticsPreset> = {
  card: {
    bezelRatio: 0.16,
    minBezel: 22,
    maxBezel: 38,
    scale: 28,
    blur: 4.5,
    aberration: 0.14,
    saturation: 1.42,
    brightnessLight: 1.04,
    brightnessDark: 1.08,
    domeProfile: "squircle",
  },
  pill: {
    bezelRatio: 0.42,
    minBezel: 13,
    maxBezel: 24,
    scale: 30,
    blur: 1.15,
    aberration: 0.16,
    saturation: 1.48,
    brightnessLight: 1.04,
    brightnessDark: 1.1,
    domeProfile: "squircle",
  },
  circle: {
    bezelRatio: 0.44,
    minBezel: 11,
    maxBezel: 18,
    scale: 24,
    blur: 0.65,
    aberration: 0.16,
    saturation: 1.45,
    brightnessLight: 1.04,
    brightnessDark: 1.1,
    domeProfile: "squircle",
  },
  lens: {
    bezelRatio: 0.36,
    minBezel: 46,
    maxBezel: 60,
    scale: 52,
    blur: 0,
    aberration: 0.15,
    saturation: 1.25,
    brightnessLight: 1.02,
    brightnessDark: 1.06,
    domeProfile: "squircle",
  },
}

let cachedSvgBackdropSupport: boolean | null = null

/**
 * Chromium (Chrome, Edge, Brave, Arc, Opera) executes SVG `<filter>` URLs inside
 * `backdrop-filter`. Safari parses the syntax as supported but does not execute it,
 * and Firefox currently ignores `url()` in `backdrop-filter`.
 */
function supportsSvgBackdropFilter(): boolean {
  if (cachedSvgBackdropSupport !== null) return cachedSvgBackdropSupport
  if (typeof window === "undefined" || typeof navigator === "undefined") return false
  const ua = navigator.userAgent
  const isChromium =
    /Chrome|Chromium|Edg|OPR|Brave|Arc|HeadlessChrome/i.test(ua) && !/Firefox|FxiOS/i.test(ua)
  const cssOk =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("backdrop-filter", "url(#lg-probe)")
  cachedSvgBackdropSupport = isChromium && cssOk
  return cachedSvgBackdropSupport
}

const mapCache = new Map<string, { dispUrl: string; specUrl: string; maxDisp: number }>()

/**
 * Generates a physically-inspired Snell's-law refraction displacement map (RG channels)
 * and a subtle Fresnel rim-light texture for any rounded rectangle or circle.
 */
function generateOpticalMaps(
  width: number,
  height: number,
  radius: number,
  bezelWidth: number,
  domeProfile: "squircle" | "spherical",
): { dispUrl: string; specUrl: string; maxDisp: number } {
  // Quantize dimensions so nearby sizes share cached maps and avoid churn.
  const qw = Math.max(16, Math.round(width / 4) * 4)
  const qh = Math.max(16, Math.round(height / 4) * 4)
  const qr = Math.round(Math.min(radius, qw / 2, qh / 2) / 2) * 2
  const qb = Math.round(Math.min(bezelWidth, Math.min(qw, qh) / 2))
  const key = `${qw}x${qh}-r${qr}-b${qb}-${domeProfile}`
  const existing = mapCache.get(key)
  if (existing) return existing

  // Cap canvas resolution to <= 220px on longest side; GPU bilinear filtering smoothly
  // interpolates the continuous displacement gradient across larger cards.
  const maxDim = 220
  const downscale = Math.min(1, maxDim / Math.max(qw, qh))
  const cw = Math.max(16, Math.round(qw * downscale))
  const ch = Math.max(16, Math.round(qh * downscale))
  const cr = Math.min(qr * downscale, cw / 2, ch / 2)
  const cb = Math.max(2, Math.min(qb * downscale, Math.min(cw, ch) / 2))

  const dispCanvas = document.createElement("canvas")
  dispCanvas.width = cw
  dispCanvas.height = ch
  const dispCtx = dispCanvas.getContext("2d")

  const specCanvas = document.createElement("canvas")
  specCanvas.width = cw
  specCanvas.height = ch
  const specCtx = specCanvas.getContext("2d")

  if (!dispCtx || !specCtx) {
    return { dispUrl: "", specUrl: "", maxDisp: 1 }
  }

  const dispImg = dispCtx.createImageData(cw, ch)
  const specImg = specCtx.createImageData(cw, ch)
  const dispData = dispImg.data
  const specData = specImg.data

  const halfW = cw / 2
  const halfH = ch / 2
  const bx = Math.max(0, halfW - cr)
  const by = Math.max(0, halfH - cr)

  // First pass: compute Snell's-law inward displacement vectors & find max magnitude.
  const vecX = new Float32Array(cw * ch)
  const vecY = new Float32Array(cw * ch)
  const specVal = new Float32Array(cw * ch)

  const ior = 1.5
  let maxMag = 0.0001

  // Primary light direction (top-left) and opposing bounce direction (bottom-right)
  const lx = -0.68
  const ly = -0.73

  for (let y = 0; y < ch; y++) {
    const cy = y + 0.5 - halfH
    const ay = Math.abs(cy)
    const py = ay - by
    const sy = cy < 0 ? -1 : 1

    for (let x = 0; x < cw; x++) {
      const idx = y * cw + x
      const cx = x + 0.5 - halfW
      const ax = Math.abs(cx)
      const px = ax - bx
      const sx = cx < 0 ? -1 : 1

      // Signed distance to rounded-rectangle boundary (negative inside, 0 on edge)
      const ox = Math.max(px, 0)
      const oy = Math.max(py, 0)
      const outLen = Math.hypot(ox, oy)
      const sdf = outLen + Math.min(Math.max(px, py), 0) - cr
      const dIn = -sdf

      if (dIn <= 0) {
        continue
      }

      // Compute smooth inward unit normal (nx, ny) pointing from edge toward interior
      let nx = 0
      let ny = 0
      if (px > 0 && py > 0 && outLen > 1e-5) {
        nx = (-sx * ox) / outLen
        ny = (-sy * oy) / outLen
      } else if (px > py) {
        nx = -sx
        ny = 0
      } else {
        nx = 0
        ny = -sy
      }

      if (dIn < cb) {
        const u = Math.min(1, Math.max(0.018, dIn / cb))
        let h: number
        let slope: number

        if (domeProfile === "spherical") {
          // Smooth spherical droplet lens: crisp optical curvature toward perimeter
          const a = 1 - u
          const a2 = a * a
          const sq = Math.sqrt(Math.max(0.004, 1 - a2))
          h = sq
          // Emphasize rim bending while keeping center crisp & gently magnified
          slope = (a / sq) * Math.pow(a, 0.55)
        } else {
          // Apple Liquid Glass convex squircle meniscus: (1 - (1 - u)^4)^(1/4)
          const a = 1 - u
          const a3 = a * a * a
          const a4 = a3 * a
          const base = Math.max(0.006, 1 - a4)
          h = Math.pow(base, 0.25)
          slope = a3 / Math.pow(base, 0.75)
        }

        // Snell's Law refraction deviation through convex glass bevel
        const clampedSlope = Math.min(slope, 5.5)
        const thetaI = Math.atan(clampedSlope)
        const sinT = Math.sin(thetaI) / ior
        const thetaT = Math.asin(Math.min(0.999, sinT))
        const delta = thetaI - thetaT

        // Lateral displacement magnitude; taper smoothly to zero along outer anti-aliased edge
        const edgeFade = Math.min(1, dIn / 2.4)
        const mag = Math.tan(delta) * (0.45 + 0.55 * h) * edgeFade

        vecX[idx] = nx * mag
        vecY[idx] = ny * mag
        if (mag > maxMag) maxMag = mag

        // Specular Fresnel highlight band along the curved rim (top-left + opposing bottom-right bounce)
        const rimProfile = Math.exp(-Math.pow((u - 0.14) / 0.16, 2))
        const dotPrimary = Math.max(0, -nx * lx + -ny * ly)
        const dotBounce = Math.max(0, nx * lx + ny * ly)
        const fresnel = Math.pow(1 - u, 2.2)
        specVal[idx] =
          rimProfile * (0.55 * Math.pow(dotPrimary, 2.2) + 0.38 * Math.pow(dotBounce, 2.6)) +
          fresnel * 0.12
      }
    }
  }

  // Second pass: pack normalized RG displacement and specular luminance into RGBA image buffers.
  for (let i = 0; i < cw * ch; i++) {
    const p = i * 4
    const rx = Math.max(-1, Math.min(1, vecX[i] / maxMag))
    const ry = Math.max(-1, Math.min(1, vecY[i] / maxMag))

    dispData[p] = Math.round(128 + rx * 127)
    dispData[p + 1] = Math.round(128 + ry * 127)
    dispData[p + 2] = 128
    dispData[p + 3] = 255

    const s = Math.min(1, specVal[i])
    specData[p] = 255
    specData[p + 1] = 255
    specData[p + 2] = 255
    specData[p + 3] = Math.round(s * 140)
  }

  dispCtx.putImageData(dispImg, 0, 0)
  specCtx.putImageData(specImg, 0, 0)

  const result = {
    dispUrl: dispCanvas.toDataURL("image/png"),
    specUrl: specCanvas.toDataURL("image/png"),
    maxDisp: maxMag,
  }

  // Keep cache bounded
  if (mapCache.size > 48) {
    const firstKey = mapCache.keys().next().value
    if (firstKey) mapCache.delete(firstKey)
  }
  mapCache.set(key, result)
  return result
}

/**
 * Optical Liquid Glass overlay & real-time backdrop refraction engine.
 * Place inside a positioned container (card, nav capsule, badge pill, or lens).
 * Automatically measures the host's bounds & border-radius, generates a Snell's-law
 * displacement map + RGB chromatic aberration SVG filter, attaches it to the host's
 * `backdrop-filter` in Chromium browsers, and renders multi-layer luminous specular
 * meniscus rims with pointer-reactive caustic sheen across all browsers.
 */
export function LiquidGlass({
  variant = "card",
  aberration,
  strength = 1,
  blur,
  saturation,
  className,
  disableRefraction = false,
}: LiquidGlassProps) {
  const reactId = useId()
  const filterId = useMemo(() => `lg-refract-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [reactId])
  const ref = useRef<HTMLSpanElement | null>(null)
  const [metrics, setMetrics] = useState<BoxMetrics | null>(null)
  const [reducedTransparency, setReducedTransparency] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-transparency: reduce)").matches
      : false,
  )
  const [svgSupported] = useState(() => !disableRefraction && supportsSvgBackdropFilter())
  const canRefract = svgSupported && !reducedTransparency

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-reduced-transparency: reduce)")
    const onChange = () => setReducedTransparency(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const preset = PRESETS[variant]
  const effectiveBlur = blur ?? preset.blur
  const effectiveAberration = aberration ?? preset.aberration
  const effectiveSaturation = saturation ?? preset.saturation
  const minSide = metrics ? Math.min(metrics.width, metrics.height) : 120
  const maxSafeScale = variant === "lens" ? preset.scale : Math.min(preset.scale, minSide * 0.68)
  const effectiveScale = maxSafeScale * strength

  // Track host element dimensions & pointer-reactive specular angle
  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return

    const measure = () => {
      const rect = host.getBoundingClientRect()
      const w = Math.round(host.offsetWidth || rect.width)
      const h = Math.round(host.offsetHeight || rect.height)
      if (w < 8 || h < 8) return
      const cs = window.getComputedStyle(host)
      const rawRadius = parseFloat(cs.borderTopLeftRadius) || 0
      const radius = Math.min(rawRadius, w / 2, h / 2)
      setMetrics((prev) =>
        prev &&
        Math.abs(prev.width - w) <= 2 &&
        Math.abs(prev.height - h) <= 2 &&
        Math.abs(prev.radius - radius) <= 2
          ? prev
          : { width: w, height: h, radius },
      )
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(host)

    let raf = 0
    const onMove = (ev: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect()
        const x = ev.clientX - r.left
        const y = ev.clientY - r.top
        const angle = (Math.atan2(y - r.height / 2, x - r.width / 2) * 180) / Math.PI + 90
        host.style.setProperty("--lg-x", `${x.toFixed(1)}px`)
        host.style.setProperty("--lg-y", `${y.toFixed(1)}px`)
        host.style.setProperty("--lg-angle", `${angle.toFixed(1)}deg`)
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(raf)
      host.style.removeProperty("--lg-angle")
    }

    host.addEventListener("pointermove", onMove)
    host.addEventListener("pointerleave", onLeave)

    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  // Generate Snell's-law displacement & specular maps whenever host dimensions change
  const maps = useMemo(() => {
    if (!canRefract || !metrics) return null
    const minSide = Math.min(metrics.width, metrics.height)
    const bezel = Math.max(preset.minBezel, Math.min(preset.maxBezel, minSide * preset.bezelRatio))
    return generateOpticalMaps(
      metrics.width,
      metrics.height,
      metrics.radius,
      bezel,
      preset.domeProfile,
    )
  }, [canRefract, metrics, preset.bezelRatio, preset.domeProfile, preset.maxBezel, preset.minBezel])

  // Apply SVG optical refraction backdrop-filter directly to the host element
  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return
    if (!canRefract || !maps?.dispUrl || !metrics) return

    const filterValue = `url(#${filterId})`
    host.style.backdropFilter = filterValue
    ;(host.style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter =
      filterValue
    host.dataset.liquidOptics = "svg"

    return () => {
      host.style.backdropFilter = ""
      ;(
        host.style as CSSStyleDeclaration & { webkitBackdropFilter?: string }
      ).webkitBackdropFilter = ""
      delete host.dataset.liquidOptics
    }
  }, [canRefract, filterId, maps?.dispUrl, metrics])

  const scaleR = Number((effectiveScale * (1 - effectiveAberration)).toFixed(2))
  const scaleG = Number(effectiveScale.toFixed(2))
  const scaleB = Number((effectiveScale * (1 + effectiveAberration)).toFixed(2))

  return (
    <span
      ref={ref}
      className={cn("liquid-glass", `liquid-glass--${variant}`, className)}
      aria-hidden="true"
    >
      {canRefract && maps?.dispUrl && metrics && (
        <svg className="liquid-glass-svg" width="0" height="0" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              {effectiveBlur > 0.05 ? (
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={effectiveBlur}
                  edgeMode="duplicate"
                  result="blurred"
                />
              ) : (
                <feOffset in="SourceGraphic" dx="0" dy="0" result="blurred" />
              )}

              <feImage
                href={maps.dispUrl}
                x="0"
                y="0"
                width={metrics.width}
                height={metrics.height}
                preserveAspectRatio="none"
                result="dispMap"
              />

              {/* Cauchy chromatic dispersion: R, G, B bend at slightly separated refractive indices */}
              <feDisplacementMap
                in="blurred"
                in2="dispMap"
                scale={scaleR}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feDisplacementMap
                in="blurred"
                in2="dispMap"
                scale={scaleG}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feDisplacementMap
                in="blurred"
                in2="dispMap"
                scale={scaleB}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />

              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="onlyR"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="onlyG"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="onlyB"
              />

              <feBlend in="onlyR" in2="onlyG" mode="screen" result="rg" />
              <feBlend in="rg" in2="onlyB" mode="screen" result="rgb" />

              <feColorMatrix
                in="rgb"
                type="saturate"
                values={String(effectiveSaturation)}
                result="vibrant"
              />

              {maps.specUrl && (
                <>
                  <feImage
                    href={maps.specUrl}
                    x="0"
                    y="0"
                    width={metrics.width}
                    height={metrics.height}
                    preserveAspectRatio="none"
                    result="specMap"
                  />
                  <feBlend in="vibrant" in2="specMap" mode="screen" />
                </>
              )}
            </filter>
          </defs>
        </svg>
      )}
      <span className="liquid-glass-bevel" />
      <span className="liquid-glass-chromatic" />
      <span className="liquid-glass-rim" />
      <span className="liquid-glass-glare" />
      <span className="liquid-glass-glare-rim" />
    </span>
  )
}

/**
 * Interactive floating circular Liquid Glass optical lens (droplet loupe).
 * Follows the pointer smoothly with spring damping and bends text & visuals
 * underneath with real Snell's-law refraction and RGB chromatic aberration.
 */
export function LiquidGlassLens({ active }: { active: boolean }) {
  const lensRef = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!active) {
      setVisible(false)
      return
    }
    const el = lensRef.current
    if (!el) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let targetX = window.innerWidth * 0.34
    let targetY = window.innerHeight * 0.36
    let curX = targetX
    let curY = targetY
    let raf = 0

    // Place initially over the hero typography so the lens refraction is immediately visible
    el.style.transform = `translate3d(${curX - 78}px, ${curY - 78}px, 0)`
    setVisible(true)

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      if (motion.matches) {
        curX = targetX
        curY = targetY
        el.style.transform = `translate3d(${curX - 78}px, ${curY - 78}px, 0)`
      }
    }

    const animate = () => {
      curX += (targetX - curX) * 0.16
      curY += (targetY - curY) * 0.16
      el.style.transform = `translate3d(${curX - 78}px, ${curY - 78}px, 0)`
      raf = requestAnimationFrame(animate)
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    if (!motion.matches) {
      raf = requestAnimationFrame(animate)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [active])

  if (!active) return null

  return (
    <div
      ref={lensRef}
      className={cn("liquid-glass-lens", visible && "is-active")}
      aria-hidden="true"
    >
      <LiquidGlass variant="lens" />
    </div>
  )
}

export { LiquidGlass as LiquidGlassBorder }
export default LiquidGlass
