"use client"

import { useEffect, useRef, useState } from "react"
import {
  Play,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Terminal,
  Table2,
  ArrowUpRight,
  Database,
  Sparkles,
} from "lucide-react"

interface StageSpec {
  id: string
  label: string
  sublabel: string
  metric: string
  logLine: string
  durationMs: number
}

interface PipelineSpec {
  id: "econ" | "pm25" | "olist"
  repo: string
  title: string
  orchestrator: string
  stages: StageSpec[]
  sql: string
  columns: string[]
  rows: string[][]
}

const PIPELINES: PipelineSpec[] = [
  {
    id: "econ",
    repo: "thai-econ-pipeline",
    title: "thai-econ-pipeline",
    orchestrator: "Dagster · dbt · Soda Core",
    stages: [
      {
        id: "ingest",
        label: "ingest_fx",
        sublabel: "BOT & Frankfurter API",
        metric: "5 pairs · 142ms",
        logLine: "[08:00:01] INFO  dagster.ingest   — Fetched 5 THB FX pairs (USD/EUR/JPY/CNY/GBP)",
        durationMs: 420,
      },
      {
        id: "raw",
        label: "load_raw",
        sublabel: "raw.fx_rates UPSERT",
        metric: "5 rows · 38ms",
        logLine: "[08:00:02] INFO  postgres.load    — Idempotent UPSERT committed to raw.fx_rates",
        durationMs: 380,
      },
      {
        id: "dbt",
        label: "dbt_marts",
        sublabel: "fct_fx_daily + monthly",
        metric: "12 tests · 214ms",
        logLine: "[08:00:03] PASS  dbt.build        — Built 4 models & passed 12/12 schema tests",
        durationMs: 460,
      },
      {
        id: "soda",
        label: "soda_checks",
        sublabel: "SodaCL quality gates",
        metric: "0 anomalies · 96ms",
        logLine:
          "[08:00:04] PASS  soda.scan        — All freshness, null & rate-bound checks passed",
        durationMs: 360,
      },
    ],
    sql: `SELECT rate_date, quote_currency, thb_rate, source\nFROM marts.fct_fx_daily\nORDER BY rate_date DESC LIMIT 3;`,
    columns: ["rate_date", "currency", "thb_rate", "source"],
    rows: [
      ["2026-12-04", "USD", "34.42", "bot"],
      ["2026-12-04", "EUR", "37.18", "bot"],
      ["2026-12-04", "GBP", "43.85", "frankfurter"],
    ],
  },
  {
    id: "pm25",
    repo: "bkk-pm25-pipeline",
    title: "bkk-pm25-pipeline",
    orchestrator: "Airflow 3 · Postgres · FastAPI",
    stages: [
      {
        id: "extract",
        label: "extract",
        sublabel: "Air4Thai 173 stations",
        metric: "JSONB · 210ms",
        logLine:
          "[21:15:01] INFO  airflow.extract  — Archived raw Air4Thai JSONB snapshot (173 stations)",
        durationMs: 420,
      },
      {
        id: "transform",
        label: "transform",
        sublabel: "50 BKK district parser",
        metric: "50 districts · 64ms",
        logLine:
          "[21:15:02] INFO  airflow.clean    — Parsed Thai district addresses & cleaned -1 sentinels",
        durationMs: 390,
      },
      {
        id: "validate",
        label: "validate",
        sublabel: "0–1000 µg/m³ gate",
        metric: "0 rejects · 42ms",
        logLine:
          "[21:15:03] PASS  quality.gate     — Min stations ok, 0 duplicate IDs, values in range",
        durationMs: 370,
      },
      {
        id: "load",
        label: "load_mart",
        sublabel: "core + mart views",
        metric: "ON CONFLICT · 88ms",
        logLine:
          "[21:15:04] PASS  postgres.mart    — Refreshed v_district_pm25_latest for FastAPI map",
        durationMs: 420,
      },
    ],
    sql: `SELECT district_th, district_en, pm25, level\nFROM mart.pm25_by_district('บางนา');`,
    columns: ["district_th", "district_en", "pm25", "level"],
    rows: [
      ["บางนา", "Bang Na", "10.1", "ดีมาก"],
      ["ลาดกระบัง", "Lat Krabang", "14.6", "ดีมาก"],
      ["ปทุมวัน", "Pathum Wan", "19.2", "ดี"],
    ],
  },
  {
    id: "olist",
    repo: "olist-data-warehouse",
    title: "olist-data-warehouse",
    orchestrator: "Airflow · dbt · PostgreSQL 16",
    stages: [
      {
        id: "raw",
        label: "load_raw",
        sublabel: "9 Olist CSV tables",
        metric: "9 tables · 480ms",
        logLine:
          "[02:00:01] INFO  scripts.load_raw — Loaded 9 raw Olist CSVs transactionally into raw.*",
        durationMs: 440,
      },
      {
        id: "stg",
        label: "dbt_staging",
        sublabel: "9 typed views + geo",
        metric: "zip dedup · 165ms",
        logLine:
          "[02:00:02] INFO  dbt.staging      — Typed 9 source views & deduplicated BR zip prefixes",
        durationMs: 410,
      },
      {
        id: "int",
        label: "dbt_int",
        sublabel: "Order-level rollups",
        metric: "3 rollups · 190ms",
        logLine:
          "[02:00:03] INFO  dbt.intermediate — Aggregated order items, payments & latest reviews",
        durationMs: 400,
      },
      {
        id: "mart",
        label: "dbt_marts",
        sublabel: "Star schema + KPIs",
        metric: "7 tables · 230ms",
        logLine:
          "[02:00:04] PASS  dbt.marts        — Materialized fct_orders, 4 dims & mart_monthly_sales",
        durationMs: 430,
      },
    ],
    sql: `SELECT month, orders, gmv_brl, avg_review\nFROM marts.mart_monthly_sales\nORDER BY month DESC LIMIT 3;`,
    columns: ["month", "orders", "gmv_brl", "avg_review"],
    rows: [
      ["2018-08", "6,512", "1,022,425", "4.26"],
      ["2018-07", "6,292", "1,066,541", "4.21"],
      ["2018-06", "6,167", "1,023,880", "4.18"],
    ],
  },
]

type StageStatus = "idle" | "running" | "done"

interface PipelineLabProps {
  githubBase: string
  /** Incrementing counter to trigger a run externally (e.g. from Command Palette). */
  externalRunSignal?: number
}

export function PipelineLab({ githubBase, externalRunSignal = 0 }: PipelineLabProps) {
  const [selectedId, setSelectedId] = useState<PipelineSpec["id"]>("econ")
  const [statuses, setStatuses] = useState<StageStatus[]>(["done", "done", "done", "done"])
  const [logs, setLogs] = useState<string[]>(() => PIPELINES[0].stages.map((s) => s.logLine))
  const [isRunning, setIsRunning] = useState(false)
  const [runCount, setRunCount] = useState(1)
  const timersRef = useRef<number[]>([])

  const activePipeline = PIPELINES.find((p) => p.id === selectedId) ?? PIPELINES[0]

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  const runPipeline = (pipeline: PipelineSpec = activePipeline) => {
    clearTimers()
    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reducedMotion) {
      setStatuses(["done", "done", "done", "done"])
      setLogs(pipeline.stages.map((s) => s.logLine))
      setIsRunning(false)
      setRunCount((c) => c + 1)
      return
    }

    setIsRunning(true)
    setStatuses(["running", "idle", "idle", "idle"])
    setLogs([`[runner] Triggered DAG "${pipeline.title}" (${pipeline.orchestrator})...`])

    let elapsed = 0
    pipeline.stages.forEach((stage, index) => {
      elapsed += stage.durationMs
      const id = window.setTimeout(() => {
        setStatuses((prev) =>
          prev.map((_, i) => (i <= index ? "done" : i === index + 1 ? "running" : "idle")),
        )
        setLogs((prev) => [...prev, stage.logLine])

        if (index === pipeline.stages.length - 1) {
          setIsRunning(false)
          setRunCount((c) => c + 1)
        }
      }, elapsed)
      timersRef.current.push(id)
    })
  }

  // Handle external run requests (e.g., from Command Palette)
  const lastSignalRef = useRef(externalRunSignal)
  useEffect(() => {
    if (externalRunSignal > lastSignalRef.current) {
      lastSignalRef.current = externalRunSignal
      runPipeline(activePipeline)
    }
  }, [externalRunSignal])

  const handleSelectPipeline = (pipeline: PipelineSpec) => {
    if (pipeline.id === selectedId && !isRunning) return
    clearTimers()
    setSelectedId(pipeline.id)
    runPipeline(pipeline)
  }

  const allDone = statuses.every((s) => s === "done")

  return (
    <div className="pipeline-lab-card">
      <div className="lab-header">
        <div className="lab-tabs" role="tablist" aria-label="Select ELT pipeline simulation">
          {PIPELINES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === selectedId}
              className={"lab-tab" + (p.id === selectedId ? " is-selected" : "")}
              onClick={() => handleSelectPipeline(p)}
            >
              <Database size={13} aria-hidden="true" />
              <span>{p.title}</span>
            </button>
          ))}
        </div>

        <div className="lab-controls">
          <button
            type="button"
            className="primary-button lab-run-btn"
            onClick={() => runPipeline(activePipeline)}
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <Loader2 size={15} className="spin" aria-hidden="true" /> Running DAG...
              </>
            ) : allDone ? (
              <>
                <RotateCcw size={15} aria-hidden="true" /> Re-run pipeline
              </>
            ) : (
              <>
                <Play size={15} aria-hidden="true" /> Run pipeline
              </>
            )}
          </button>
          <a
            className="card-repo-link lab-repo-link"
            href={`${githubBase}/${activePipeline.repo}`}
            target="_blank"
            rel="noreferrer"
          >
            Repo <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Animated 4-Stage DAG Graph */}
      <div className="lab-dag" aria-label="Pipeline execution stages">
        {activePipeline.stages.map((stage, i) => {
          const st = statuses[i]
          return (
            <div key={stage.id} className="lab-dag-item">
              <div className={`lab-node is-${st}`}>
                <div className="lab-node-top">
                  <span className="lab-node-index num">0{i + 1}</span>
                  <span className="lab-node-state">
                    {st === "running" && <Loader2 size={13} className="spin" aria-hidden="true" />}
                    {st === "done" && <CheckCircle2 size={13} aria-hidden="true" />}
                    {st === "idle" && <span className="idle-dot" aria-hidden="true" />}
                  </span>
                </div>
                <strong>{stage.label}</strong>
                <span className="lab-node-sub">{stage.sublabel}</span>
                <span className="lab-node-metric num">{stage.metric}</span>
              </div>
              {i < activePipeline.stages.length - 1 && (
                <div
                  className={
                    "lab-connector" +
                    (st === "done" ? " is-active" : st === "running" ? " is-flowing" : "")
                  }
                  aria-hidden="true"
                >
                  <span className="lab-packet" />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Split Console: Real-time Execution Logs + SQL Mart Output Preview */}
      <div className="lab-console-grid">
        <div className="lab-pane">
          <div className="lab-pane-head">
            <span>
              <Terminal size={13} aria-hidden="true" /> DAG EXECUTION LOGS
            </span>
            <span className="lab-badge num">
              {isRunning ? "RUNNING" : `RUN #${String(runCount).padStart(2, "0")} · OK`}
            </span>
          </div>
          <div className="lab-logs" role="log" aria-live="polite">
            {logs.map((line, idx) => (
              <div
                key={`${selectedId}-${runCount}-${idx}`}
                className={
                  "lab-log-line" +
                  (line.includes("PASS") ? " is-pass" : line.includes("runner") ? " is-sys" : "")
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        <div className="lab-pane">
          <div className="lab-pane-head">
            <span>
              <Table2 size={13} aria-hidden="true" /> MART OUTPUT PREVIEW
            </span>
            <span className="lab-badge">
              <Sparkles size={11} aria-hidden="true" /> ILLUSTRATIVE
            </span>
          </div>
          <pre className="lab-sql">
            <code>{activePipeline.sql}</code>
          </pre>
          <div className="lab-table-wrap">
            <table className="lab-table">
              <thead>
                <tr>
                  {activePipeline.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activePipeline.rows.map((row, rIdx) => (
                  <tr key={rIdx} className={allDone ? "is-ready" : ""}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="num">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PipelineLab
