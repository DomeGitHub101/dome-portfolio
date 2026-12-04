"use client"

import { useMemo } from "react"
import { ArrowUpRight } from "lucide-react"

interface TimelineEntry {
  id: string
  label: string
  period: string
  /** Fractional year coordinates along the 2024–2027 vertical axis */
  startYear: number
  endYear: number
  side: "left" | "right"
  status: "shipped" | "active" | "planned"
  repo?: string
  /** If set, clicking opens the project's Architecture Modal */
  featuredRepo?: string
}

const TIMELINE_MIN = 2024.0
const TIMELINE_MAX = 2027.75
const YEAR_TICKS = [2027, 2026, 2025, 2024]

const ENTRIES: TimelineEntry[] = [
  {
    id: "spark-lakehouse",
    label: "Spark · Kafka · Cloud",
    period: "2027 · Planned",
    startYear: 2027.18,
    endYear: 2027.6,
    side: "right",
    status: "planned",
    repo: "data-engineering-journey",
  },
  {
    id: "de-journey",
    label: "DE Journey & Portfolio",
    period: "Oct – Dec 2026",
    startYear: 2026.74,
    endYear: 2027.16,
    side: "left",
    status: "active",
    repo: "data-engineering-journey",
  },
  {
    id: "thai-econ-olist",
    label: "Thai Econ & Olist DW",
    period: "Dec 2026",
    startYear: 2026.52,
    endYear: 2026.94,
    side: "right",
    status: "shipped",
    featuredRepo: "thai-econ-pipeline",
  },
  {
    id: "bkk-weather",
    label: "BKK PM2.5 & Weather",
    period: "Oct 2026",
    startYear: 2026.18,
    endYear: 2026.6,
    side: "left",
    status: "shipped",
    featuredRepo: "bkk-pm25-pipeline",
  },
  {
    id: "receipt-ocr",
    label: "Receipt OCR Dashboard",
    period: "Jul – Oct 2026",
    startYear: 2025.86,
    endYear: 2026.32,
    side: "right",
    status: "shipped",
    featuredRepo: "receipt-dashboard",
  },
  {
    id: "linear-web",
    label: "Linear Algebra Web",
    period: "Oct 2025",
    startYear: 2025.38,
    endYear: 2025.8,
    side: "left",
    status: "shipped",
    repo: "linear_website",
  },
  {
    id: "python-labs",
    label: "Python Foundations",
    period: "Dec 2024 – Jan 2025",
    startYear: 2024.78,
    endYear: 2025.2,
    side: "right",
    status: "shipped",
    repo: "labweek4",
  },
  {
    id: "web-start",
    label: "First Web Projects",
    period: "Apr 2024",
    startYear: 2024.16,
    endYear: 2024.58,
    side: "left",
    status: "shipped",
    repo: "realone.github.io",
  },
]

function yearToBottomPercent(y: number): number {
  const clamped = Math.max(TIMELINE_MIN, Math.min(TIMELINE_MAX, y))
  return ((clamped - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100
}

interface ProjectTimelineProps {
  githubBase: string
  onInspectFeatured: (repo: string, triggerEl: HTMLElement | null) => void
}

/**
 * Minimal vertical center-axis Projects Timeline (2024–2027) inspired by kavang.com,
 * featuring a live "Now" crosshair marker and color-coded shipped / active / planned bars
 * built from DomeGitHub101's actual repository timeline.
 */
export function ProjectTimeline({ githubBase, onInspectFeatured }: ProjectTimelineProps) {
  const nowBottomPct = useMemo(() => {
    const now = new Date()
    const startOfYear = Date.UTC(now.getUTCFullYear(), 0, 1)
    const endOfYear = Date.UTC(now.getUTCFullYear() + 1, 0, 1)
    const fracYear =
      now.getUTCFullYear() + (now.getTime() - startOfYear) / (endOfYear - startOfYear)
    return yearToBottomPercent(fracYear)
  }, [])

  return (
    <div className="timeline-card">
      <div className="timeline-header">
        <span className="eyebrow">PROJECTS TIMELINE · 2024 — 2027</span>
        <div className="timeline-legend" aria-label="Timeline status legend">
          <span className="tl-dot is-shipped">Shipped</span>
          <span className="tl-dot is-active">Active</span>
          <span className="tl-dot is-planned">Planned</span>
        </div>
      </div>

      <div className="timeline-canvas" aria-label="Chronological projects timeline">
        <div className="timeline-axis" aria-hidden="true" />

        {/* Year labels along center axis */}
        {YEAR_TICKS.map((yr) => (
          <span
            key={yr}
            className="timeline-year num"
            style={{ bottom: `${yearToBottomPercent(yr).toFixed(2)}%` }}
          >
            {yr}
          </span>
        ))}

        {/* Live "Now" horizontal crosshair */}
        <div
          className="timeline-now"
          style={{ bottom: `${nowBottomPct.toFixed(2)}%` }}
          title="Current time"
        >
          <span className="timeline-now-tick" aria-hidden="true" />
          <span className="timeline-now-label">NOW</span>
        </div>

        {/* Color-coded project duration bars alternating left & right */}
        {ENTRIES.map((entry) => {
          const bottom = yearToBottomPercent(entry.startYear)
          const height = Math.max(8.5, yearToBottomPercent(entry.endYear) - bottom)
          const style = {
            bottom: `${bottom.toFixed(2)}%`,
            height: `${height.toFixed(2)}%`,
          }

          if (entry.featuredRepo) {
            return (
              <button
                key={entry.id}
                type="button"
                className={`timeline-bar is-${entry.side} is-${entry.status}`}
                style={style}
                onClick={(e) => onInspectFeatured(entry.featuredRepo!, e.currentTarget)}
              >
                <strong>{entry.label}</strong>
                <span>{entry.period}</span>
              </button>
            )
          }

          return (
            <a
              key={entry.id}
              className={`timeline-bar is-${entry.side} is-${entry.status}`}
              style={style}
              href={`${githubBase}/${entry.repo ?? ""}`}
              target="_blank"
              rel="noreferrer"
            >
              <strong>
                {entry.label} <ArrowUpRight size={11} aria-hidden="true" />
              </strong>
              <span>{entry.period}</span>
            </a>
          )
        })}
      </div>
    </div>
  )
}

export default ProjectTimeline
