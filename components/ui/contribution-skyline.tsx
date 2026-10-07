"use client"
import * as React from "react"
export type ContributionDay = { date: string; count: number; level?: number }
export type Cell = ContributionDay & { week: number; day: number; level: number }
export const DAY_MS = 86400000
export const dayMs = (v: string | Date | number): number =>
  typeof v === "number"
    ? Math.floor(v / DAY_MS) * DAY_MS
    : typeof v === "string"
      ? Date.parse(v.slice(0, 10) + "T00:00:00Z")
      : Date.UTC(v.getFullYear(), v.getMonth(), v.getDate())
export const toKey = (v: number) => new Date(v).toISOString().slice(0, 10)
export const rng = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const generateContributions = (end: number, seed = 7, days = 371): ContributionDay[] => {
  const r = rng(seed),
    bursts = Array.from({ length: 4 }, () => ({
      at: r(),
      width: 0.035 + r() * 0.07,
      gain: 0.6 + r() * 1.1,
    }))
  let mood = 0.5
  return Array.from({ length: days }, (_, i) => {
    const ms = end - (days - 1 - i) * DAY_MS,
      x = i / (days - 1),
      dow = new Date(ms).getUTCDay(),
      weekend = dow === 0 || dow === 6
    let heat = 0.2
    for (const b of bursts) heat += b.gain * Math.exp(-((x - b.at) ** 2) / (2 * b.width ** 2))
    mood = mood * 0.85 + r() * 0.15
    heat *= 0.55 + mood * 0.9
    let count = 0
    if (r() < Math.min(0.94, (weekend ? 0.22 : 0.5) + heat * 0.4))
      count = 1 + Math.floor(-Math.log(1 - r()) * (1.2 + heat * 7) * (weekend ? 0.5 : 1))
    if (r() < 0.01) count += 18 + Math.floor(r() * 24)
    return { date: toKey(ms), count }
  })
}
export const levelOf = (count: number, busy: number) =>
  count <= 0 ? 0 : busy <= 0 ? 4 : 1 + Math.min(3, Math.floor((count / busy) * 4))
export const buildGrid = (data: ContributionDay[], end: number, weekStart = 0) => {
  const levels = new Map<string, number>()
  for (const d of data) {
    if (d.level !== undefined && Number.isInteger(d.level) && d.level >= 0 && d.level <= 4)
      levels.set(d.date, d.level)
  }
  const counts = new Map<string, number>()
  for (const d of data) {
    const ms = dayMs(d.date)
    if (Number.isFinite(ms) && Number.isFinite(d.count) && d.count > 0) {
      const key = toKey(ms)
      counts.set(key, (counts.get(key) ?? 0) + d.count)
    }
  }
  let start = end - 364 * DAY_MS
  start -= ((new Date(start).getUTCDay() - weekStart + 7) % 7) * DAY_MS
  const cells: Cell[] = []
  for (let ms = start, i = 0; ms <= end; ms += DAY_MS, i++)
    cells.push({
      date: toKey(ms),
      count: counts.get(toKey(ms)) ?? 0,
      week: Math.floor(i / 7),
      day: i % 7,
      level: 0,
    })
  const nz = cells
      .map((c) => c.count)
      .filter(Boolean)
      .sort((a, b) => a - b),
    busy = nz[Math.floor(0.95 * (nz.length - 1))] ?? 0
  cells.forEach((c) => (c.level = levels.get(c.date) ?? levelOf(c.count, busy)))
  return { cells, weeks: Math.ceil(cells.length / 7), max: nz.at(-1) ?? 0 }
}
export const computeStats = (cells: Cell[]) => {
  let total = 0,
    run = 0,
    longest = 0,
    busiest = 0
  for (const c of cells) {
    total += c.count
    busiest = Math.max(busiest, c.count)
    run = c.count ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  let j = cells.length - 1
  if (cells[j]?.count === 0) j--
  const end = j
  while (j >= 0 && cells[j].count > 0) j--
  return { total, busiest, longest, current: end - j }
}
export type PaletteName = "github" | "ocean" | "ember" | "grape" | "halloween" | "mono"
export type PaletteInput = PaletteName | string[] | { light: string[]; dark: string[] }
export const PALETTES: Record<PaletteName, { light: string[]; dark: string[] }> = {
  github: {
    light: ["#c6e48b", "#7bc96f", "#239a3b", "#196127"],
    dark: ["#0e4429", "#006d32", "#26a641", "#39d353"],
  },
  ocean: {
    light: ["#b8e3f5", "#6ec3eb", "#2a8fd1", "#0b4f8a"],
    dark: ["#0c2d4a", "#12508a", "#2a88d8", "#7cc7ff"],
  },
  ember: {
    light: ["#fde2c4", "#fbad6e", "#f06b3a", "#b3261e"],
    dark: ["#4a1a10", "#8f2f16", "#e0572a", "#ffa46b"],
  },
  grape: {
    light: ["#e4d4fb", "#b794f4", "#805ad5", "#44337a"],
    dark: ["#2d1f4f", "#553c9a", "#8b5cf6", "#c4b5fd"],
  },
  halloween: {
    light: ["#ffee4a", "#ffc501", "#fe9600", "#b33c00"],
    dark: ["#631c03", "#bd561d", "#fa7a18", "#fddf68"],
  },
  mono: {
    light: ["#d4d4d4", "#a3a3a3", "#525252", "#171717"],
    dark: ["#333333", "#5c5c5c", "#a3a3a3", "#fafafa"],
  },
}
export const resolvePalette = (p: PaletteInput = "github", dark = false) => {
  const pick = Array.isArray(p)
    ? p
    : typeof p === "object"
      ? p[dark ? "dark" : "light"]
      : PALETTES[p][dark ? "dark" : "light"]
  return [0, 1, 2, 3].map((i) => pick[i] ?? pick.at(-1) ?? PALETTES.github.light[i])
}
const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const barHeight = (count: number, max: number, scale = 1) =>
  count > 0 && max > 0 ? 0.4 + Math.pow(count / max, 0.85) * 7.2 * scale : 0.2
export const riseAt = (t: number, week: number, weeks: number, day: number) =>
  1 -
  Math.pow(1 - clamp((t - ((week / Math.max(1, weeks - 1)) * 0.36 + (day / 6) * 0.06)) / 0.58), 3)
type View = "2d" | "3d"
export interface ContributionSkylineProps {
  data?: ContributionDay[]
  endDate?: string | Date
  view?: View
  defaultView?: View
  onViewChange?: (v: View) => void
  palette?: PaletteInput
  title?: React.ReactNode
  unit?: string
  unitPlural?: string
  heightScale?: number
  duration?: number
  weekStart?: 0 | 1
  orbit?: boolean
  showStats?: boolean
  showLegend?: boolean
  showToggle?: boolean
  footer?: React.ReactNode
  locale?: string
  seed?: number
  onCellClick?: (day: ContributionDay) => void
  className?: string
}
type Face = { points: [number, number][]; index: number }
export default function ContributionSkyline({
  data,
  endDate,
  view: controlled,
  defaultView = "3d",
  onViewChange,
  palette = "github",
  title,
  unit = "contribution",
  unitPlural,
  heightScale = 1,
  duration = 1300,
  weekStart = 0,
  orbit = true,
  showStats = true,
  showLegend = true,
  showToggle = true,
  footer,
  locale = "en-US",
  seed = 7,
  onCellClick,
  className = "",
}: ContributionSkylineProps) {
  const model = React.useMemo(() => {
    const valid = (data ?? []).map((d) => dayMs(d.date)).filter(Number.isFinite),
      end = endDate ? dayMs(endDate) : valid.length ? Math.max(...valid) : dayMs(new Date())
    const grid = buildGrid(data ?? generateContributions(end, seed), end, weekStart)
    return { ...grid, stats: computeStats(grid.cells) }
  }, [data, endDate, seed, weekStart])
  const [inner, setInner] = React.useState<View>(defaultView),
    [active, setActive] = React.useState(-1),
    [legend, setLegend] = React.useState(-1),
    [dark, setDark] = React.useState(false),
    [tip, setTip] = React.useState([0, 0])
  const view = controlled ?? inner
  const canvas = React.useRef<HTMLCanvasElement>(null),
    stage = React.useRef<HTMLDivElement>(null),
    state = React.useRef({ t: 0, yaw: 0, elev: 0, faces: [] as Face[] })
  const cfg = React.useRef({ view, model, palette, heightScale, duration, legend, active, dark })
  cfg.current = { view, model, palette, heightScale, duration, legend, active, dark }
  React.useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains("dark"))
    sync()
    const o = new MutationObserver(sync)
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => o.disconnect()
  }, [])
  React.useEffect(() => {
    const el = canvas.current,
      holder = stage.current
    if (!el || !holder) return
    const ctx = el.getContext("2d")
    if (!ctx) return
    let frame = 0,
      last = performance.now(),
      dirty = true,
      entered = false
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const draw = (now: number) => {
      const c = cfg.current,
        s = state.current,
        dt = Math.min(50, now - last)
      last = now
      const target = entered && c.view === "3d" ? 1 : 0
      if (s.t !== target) {
        s.t = reduced.matches
          ? target
          : clamp(s.t + ((target > s.t ? 1 : -1) * dt) / Math.max(1, c.duration))
        dirty = true
      }
      if (dirty) {
        dirty = false
        const W = holder.clientWidth,
          H = Math.max(220, Math.min(400, W * 0.41)),
          dpr = Math.min(2, devicePixelRatio || 1)
        if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) {
          el.width = Math.round(W * dpr)
          el.height = Math.round(H * dpr)
        }
        el.style.height = H + "px"
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, W, H)
        const t = s.t,
          e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
          yaw = e * (Math.PI / 4 + s.yaw),
          elev = Math.PI / 2 + e * (0.59 + s.elev - Math.PI / 2),
          cs = Math.cos(yaw),
          sn = Math.sin(yaw),
          se = Math.sin(elev),
          ce = Math.cos(elev)
        const project = (x: number, y: number, z: number): [number, number] => [
          x * cs - y * sn,
          (x * sn + y * cs) * se - z * ce,
        ]
        const raw = c.model.cells.map((cell, index) => {
          const x = cell.week + 0.08,
            y = cell.day + 0.08,
            w = 0.84,
            z =
              riseAt(t, cell.week, c.model.weeks, cell.day) *
                barHeight(cell.count, c.model.max, c.heightScale) +
              (index === c.active ? e * 0.4 : 0)
          return {
            index,
            cell,
            depth: x * sn + y * cs,
            top: [
              project(x, y, z),
              project(x + w, y, z),
              project(x + w, y + w, z),
              project(x, y + w, z),
            ],
            left: [
              project(x, y + w, 0),
              project(x + w, y + w, 0),
              project(x + w, y + w, z),
              project(x, y + w, z),
            ],
            right: [
              project(x + w, y, 0),
              project(x + w, y + w, 0),
              project(x + w, y + w, z),
              project(x + w, y, z),
            ],
          }
        })
        const pts = raw.flatMap((r) => [...r.top, ...r.left, ...r.right]),
          xs = pts.map((p) => p[0]),
          ys = pts.map((p) => p[1]),
          minx = Math.min(...xs),
          miny = Math.min(...ys),
          bw = Math.max(...xs) - minx,
          bh = Math.max(...ys) - miny,
          scale = Math.min((W - 32) / bw, (H - 52) / bh),
          ox = (W - bw * scale) / 2 - minx * scale,
          oy = (H - bh * scale) / 2 - miny * scale - 8
        const screen = (p: [number, number]): [number, number] => [
            p[0] * scale + ox,
            p[1] * scale + oy,
          ],
          colors = [c.dark ? "#29352b" : "#e7eadf", ...resolvePalette(c.palette, c.dark)]
        s.faces = []
        raw
          .sort((a, b) => a.depth - b.depth)
          .forEach((r) => {
            const paint = (points: [number, number][], shade: number) => {
              const ps = points.map(screen)
              ctx.beginPath()
              ps.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)))
              ctx.closePath()
              ctx.globalAlpha = c.legend >= 0 && r.cell.level !== c.legend ? 0.16 : 1
              ctx.fillStyle = colors[r.cell.level]
              ctx.fill()
              if (shade) {
                ctx.fillStyle = "rgba(0,0,0," + shade + ")"
                ctx.fill()
              }
              ctx.strokeStyle = r.index === c.active ? "#769456" : c.dark ? "#1c261f" : "#f7f8f2"
              ctx.lineWidth = r.index === c.active ? 1.5 : 0.4
              ctx.stroke()
              s.faces.push({ points: ps, index: r.index })
            }
            if (e > 0.01) {
              paint(r.left, 0.13)
              paint(r.right, 0.3)
            }
            paint(r.top, 0)
          })
        ctx.globalAlpha = 1
        ctx.font = "10px monospace"
        ctx.fillStyle = c.dark ? "#a4b7a7" : "#82917b"
        ctx.textAlign = "center"
        let previous = -1,
          lastX = -50
        for (const cell of c.model.cells) {
          if (cell.day !== 0) continue
          const m = +cell.date.slice(5, 7)
          if (m === previous) continue
          previous = m
          const p = screen(project(cell.week, 7.8, 0))
          if (p[0] < lastX + 32) continue
          lastX = p[0]
          ctx.fillText(
            new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(
              dayMs(cell.date),
            ),
            p[0],
            p[1] + 12,
          )
        }
      }
      frame = requestAnimationFrame(draw)
    }
    const ro = new ResizeObserver(() => (dirty = true))
    ro.observe(holder)
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          entered = true
          dirty = true
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(holder)
    const refresh = () => (dirty = true)
    el.addEventListener("skyline-refresh", refresh)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      el.removeEventListener("skyline-refresh", refresh)
    }
  }, [locale])
  const refresh = () => {
    canvas.current?.dispatchEvent(new Event("skyline-refresh"))
  }
  React.useEffect(refresh, [view, model, palette, heightScale, legend, active, dark])
  const drag = React.useRef<{
    x: number
    y: number
    yaw: number
    elev: number
    moved: boolean
  } | null>(null)
  const locate = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const box = ev.currentTarget.getBoundingClientRect(),
      x = ev.clientX - box.left,
      y = ev.clientY - box.top
    for (const f of [...state.current.faces].reverse()) {
      let inside = false
      for (let i = 0, j = f.points.length - 1; i < f.points.length; j = i++) {
        const a = f.points[i],
          b = f.points[j]
        if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0])
          inside = !inside
      }
      if (inside) return f.index
    }
    return -1
  }
  const activate = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const i = locate(ev)
    setActive(i)
    const box = ev.currentTarget.getBoundingClientRect()
    setTip([
      Math.max(105, Math.min(box.width - 105, ev.clientX - box.left)),
      ev.clientY - box.top - 20,
    ])
    return i
  }
  const format = (n: number) => new Intl.NumberFormat(locale).format(n)
  const description =
    active >= 0
      ? format(model.cells[active].count) +
        " " +
        (model.cells[active].count === 1 ? unit : (unitPlural ?? unit + "s")) +
        " on " +
        new Intl.DateTimeFormat(locale, {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        }).format(dayMs(model.cells[active].date))
      : ""
  return (
    <section className={"skyline " + className}>
      <header className="skyline-header">
        <span>
          {title ?? (
            <>
              <strong>{format(model.stats.total)}</strong> contributions in the last year
            </>
          )}
        </span>
        {showToggle && (
          <div className="view-toggle" role="group" aria-label="Chart view">
            {(["2d", "3d"] as const).map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                onClick={() => {
                  if (controlled === undefined) setInner(v)
                  onViewChange?.(v)
                }}
              >
                {v === "2d" ? "▦" : "◇"} <span>{v.toUpperCase()}</span>
              </button>
            ))}
          </div>
        )}
      </header>
      <div ref={stage} className="skyline-stage">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="img"
          aria-label="Interactive contribution skyline. Arrow keys explore days, Enter selects, Escape dismisses."
          style={{
            width: "100%",
            touchAction: view === "3d" ? "pan-y" : "auto",
            cursor: view === "3d" && orbit ? "grab" : "pointer",
          }}
          onPointerDown={(ev) => {
            if (ev.button !== 0) return
            drag.current = {
              x: ev.clientX,
              y: ev.clientY,
              yaw: state.current.yaw,
              elev: state.current.elev,
              moved: false,
            }
            if (view === "3d" && orbit) ev.currentTarget.setPointerCapture(ev.pointerId)
          }}
          onPointerMove={(ev) => {
            const d = drag.current
            if (
              d &&
              view === "3d" &&
              orbit &&
              (d.moved || Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 4)
            ) {
              d.moved = true
              state.current.yaw = Math.max(
                -0.64,
                Math.min(0.64, d.yaw + (ev.clientX - d.x) * 0.006),
              )
              state.current.elev = Math.max(
                -0.27,
                Math.min(0.49, d.elev + (ev.clientY - d.y) * 0.004),
              )
              setActive(-1)
              refresh()
              return
            }
            activate(ev)
          }}
          onPointerUp={(ev) => {
            if (!drag.current?.moved) {
              const i = activate(ev)
              if (i >= 0) onCellClick?.(model.cells[i])
            }
            drag.current = null
            if (ev.currentTarget.hasPointerCapture(ev.pointerId))
              ev.currentTarget.releasePointerCapture(ev.pointerId)
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onPointerLeave={() => {
            if (!drag.current) setActive(-1)
          }}
          onBlur={() => setActive(-1)}
          onDoubleClick={() => {
            state.current.yaw = 0
            state.current.elev = 0
            refresh()
          }}
          onKeyDown={(ev) => {
            if (
              ![
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
                "Home",
                "End",
                "Escape",
                "Enter",
                " ",
              ].includes(ev.key)
            )
              return
            ev.preventDefault()
            if (ev.key === "Escape") {
              setActive(-1)
              return
            }
            if (ev.key === "Enter" || ev.key === " ") {
              if (active >= 0) onCellClick?.(model.cells[active])
              return
            }
            let i =
              active < 0
                ? model.cells.length - 1
                : active +
                  ({ ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[ev.key] ?? 0)
            if (ev.key === "Home") i = 0
            if (ev.key === "End") i = model.cells.length - 1
            setActive(Math.max(0, Math.min(model.cells.length - 1, i)))
            setTip([stage.current!.clientWidth / 2, 48])
          }}
        />
        {active >= 0 && (
          <div className="day-tooltip" style={{ left: tip[0], top: tip[1] }}>
            {description}
          </div>
        )}
      </div>
      <div className="skyline-bottom">
        <span>
          {footer === undefined
            ? view === "3d" && orbit
              ? "Drag to orbit · Double-click to reset"
              : "Hover a day · Arrow keys to explore"
            : footer}
        </span>
        {showLegend && (
          <div className="legend">
            <span>Less</span>
            {["#e7eadf", ...resolvePalette(palette, dark)].map((color, i) => (
              <button
                key={i}
                style={{ background: color }}
                aria-label={
                  [
                    "No activity",
                    "Light activity",
                    "Moderate activity",
                    "Heavy activity",
                    "Heaviest activity",
                  ][i]
                }
                onMouseEnter={() => setLegend(i)}
                onMouseLeave={() => setLegend(-1)}
                onFocus={() => setLegend(i)}
                onBlur={() => setLegend(-1)}
              />
            ))}
            <span>More</span>
          </div>
        )}
      </div>
      {showStats && (
        <div className="skyline-stats">
          {[
            ["Total contributions", format(model.stats.total)],
            ["Busiest day", format(model.stats.busiest)],
            ["Longest streak", model.stats.longest + " days"],
            ["Current streak", model.stats.current + " days"],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {description}
      </span>
    </section>
  )
}
