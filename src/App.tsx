import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { useTheme } from "next-themes"
import { GlyphMatrix } from "@/components/ui/glyph-matrix"
import { LiquidGlass, LiquidGlassLens } from "@/components/ui/liquid-glass"
import { PipelineLab } from "@/components/ui/pipeline-lab"
import { CommandPalette, type CommandItem } from "@/components/ui/command-palette"
import { KineticTitle } from "@/components/ui/kinetic-title"
import { ProjectTimeline } from "@/components/ui/project-timeline"
import {
  ArrowUpRight,
  ArrowRight,
  Github,
  Mail,
  Code2,
  Database,
  Layers3,
  Sun,
  Moon,
  Braces,
  Terminal,
  GraduationCap,
  ArrowUp,
  MapPin,
  Workflow,
  ShieldCheck,
  Container,
  GitBranch,
  Server,
  Sparkles,
  Droplet,
  Compass,
  Copy,
  Check,
  X,
  Briefcase,
  Activity,
  User,
  CheckCircle2,
  GitCommitHorizontal,
  FlaskConical,
  Command,
  Play,
  Clock,
} from "lucide-react"
import ContributionSkyline, { type PaletteName } from "@/components/ui/contribution-skyline"
import contributions from "./data/github-contributions.json"

const github = "https://github.com/DomeGitHub101"
const githubCreatedMs = Date.parse("2024-04-11T07:12:47Z")
const yearMs = 365.2425 * 24 * 60 * 60 * 1000
const emailAddress = "nkritawanich@gmail.com"
const email = `mailto:${emailAddress}`
const totalPublicRepos = 23

type SectionId = "work" | "lab" | "activity" | "about" | "contact"

interface ArchitectureStep {
  stage: string
  detail: string
}

interface ProjectItem {
  name: string
  repo: string
  category: "Data engineering" | "Full stack"
  description: string
  tags: string[]
  featured?: boolean
  runtimeBadge: string
  architecture: ArchitectureStep[]
  highlights: string[]
}

const projects: ProjectItem[] = [
  {
    name: "Thai Economic Indicators ELT",
    repo: "thai-econ-pipeline",
    category: "Data engineering",
    description:
      "End-to-end THB exchange rate ELT pipeline with Dagster scheduling, dbt daily & monthly marts, Soda Core quality checks, and GitHub Actions CI.",
    tags: ["Python", "Dagster", "dbt", "Soda Core", "PostgreSQL", "Docker"],
    featured: true,
    runtimeBadge: "Dagster · 08:00 BKK · CI",
    architecture: [
      { stage: "Ingest", detail: "Frankfurter (ECB) & BOT APIs via Python + offline CI fixture" },
      { stage: "Raw Layer", detail: "Idempotent UPSERT into PostgreSQL 16 raw.fx_rates" },
      {
        stage: "Transform",
        detail: "dbt staging views, dim_currency, fct_fx_daily & monthly marts",
      },
      { stage: "Quality & Ops", detail: "Soda Core SodaCL checks orchestrated daily in Dagster" },
    ],
    highlights: [
      "Deterministic multi-source precedence (BOT > Frankfurter) with retry-safe incremental loads.",
      "Automated data quality gates combining Soda Core asset checks and dbt schema tests.",
      "Containerized via Docker Compose with Postgres-backed run storage and GitHub Actions CI.",
    ],
  },
  {
    name: "Bangkok PM2.5 Pipeline",
    repo: "bkk-pm25-pipeline",
    category: "Data engineering",
    description:
      "Hourly ELT pipeline collecting Air4Thai readings across all 50 Bangkok districts (raw/core/mart) served via FastAPI and an interactive Leaflet map.",
    tags: ["Airflow", "PostgreSQL", "FastAPI", "Leaflet", "Python"],
    featured: true,
    runtimeBadge: "Airflow 3 · Hourly · 50 Districts",
    architecture: [
      { stage: "Extract", detail: "Hourly Air4Thai API snapshots stored raw as JSONB (bronze)" },
      {
        stage: "Transform",
        detail: "Thai district address parsing, -1 sentinel cleanup & BKK timestamps",
      },
      {
        stage: "Validate & Load",
        detail: "Station count, dedup & 0–1000 µg/m³ gates + ON CONFLICT upsert",
      },
      {
        stage: "Mart & Map",
        detail: "Rolling 24h district views served via FastAPI + Leaflet dashboard",
      },
    ],
    highlights: [
      "Three-layer bronze/silver/gold warehouse schema (raw, core, mart) across all 50 Bangkok districts.",
      "Strict data validation task halts bad hourly batches before touching curated tables.",
      "Ready-to-query SQL functions like mart.pm25_by_district() backing an interactive district map.",
    ],
  },
  {
    name: "Olist Data Warehouse",
    repo: "olist-data-warehouse",
    category: "Data engineering",
    description:
      "Containerized e-commerce ELT warehouse ingesting 9 Olist CSV tables into PostgreSQL 16 with dbt star-schema marts and Airflow orchestration.",
    tags: ["Python", "PostgreSQL", "dbt", "Airflow", "Docker"],
    runtimeBadge: "Airflow + dbt · Star Schema",
    architecture: [
      { stage: "Raw Load", detail: "Transactional load_raw.py ingesting 9 Olist CSVs as TEXT" },
      { stage: "Staging", detail: "9 typed dbt views + deduplicated Brazilian zip geolocation" },
      { stage: "Intermediate", detail: "Order-level item, payment, and latest-review rollups" },
      {
        stage: "Star Marts",
        detail: "fct_orders, fct_order_items, 4 dims & mart_monthly_sales KPIs",
      },
    ],
    highlights: [
      "Resolves real-world Olist quirks: per-order customer IDs, multi-order reviews & geo outliers.",
      "Custom generic & singular dbt tests plus pytest PostgreSQL integration suite in CI.",
      "Optional Airflow Docker Compose profile orchestrating load_raw → staging → marts daily.",
    ],
  },
  {
    name: "Receipt Dashboard",
    repo: "receipt-dashboard",
    category: "Full stack",
    description:
      "Full-stack expense tracker (MooTang) with Tesseract OCR, Bank of Thailand slip QR parsing, interactive spending charts, budgets, and 2FA security.",
    tags: ["React", "TypeScript", "FastAPI", "PostgreSQL", "OCR"],
    runtimeBadge: "React 19 · FastAPI · 74 Tests",
    architecture: [
      {
        stage: "Slip Capture",
        detail: "Image/PDF preprocessing + zxing-cpp Bank of Thailand QR decode",
      },
      {
        stage: "OCR & Review",
        detail: "Tesseract (eng+tha) extraction with editable review & duplicate guard",
      },
      {
        stage: "API & Auth",
        detail: "FastAPI + SQLAlchemy async, JWT refresh cookies, Google OAuth & 2FA",
      },
      {
        stage: "Analytics UI",
        detail: "Phone-first React 19 dashboard, Recharts trends, budgets & CSV/XLSX",
      },
    ],
    highlights: [
      "Combines Bank of Thailand slip QR parsing with dual-pass Tesseract OCR and WebAssembly fallback.",
      "Hardened auth with rotating HttpOnly JWT cookies, TOTP 2FA recovery codes, and ZIP backups.",
      "Verified by 74 backend pytest security/parser tests plus Playwright desktop & mobile E2E tests.",
    ],
  },
  {
    name: "Thailand Weather ETL",
    repo: "thailand-weather-etl",
    category: "Data engineering",
    description:
      "Automated Airflow ETL pipeline collecting, validating, and upserting hourly weather forecasts for five Thai cities in PostgreSQL.",
    tags: ["Python", "Airflow", "PostgreSQL", "Docker"],
    runtimeBadge: "Airflow 3 · 5 Cities · CI",
    architecture: [
      {
        stage: "Extract",
        detail: "Open-Meteo Historical API for 5 Thai cities (up to 7-day range)",
      },
      {
        stage: "Validate",
        detail: "Checks for nulls, duplicate timestamps, and out-of-range values",
      },
      { stage: "Upsert Load", detail: "Repeatable PostgreSQL 16 UPSERT via Psycopg 3" },
      {
        stage: "Coverage & SQL",
        detail: "Hourly completeness verification + daily temp/rain SQL analysis",
      },
    ],
    highlights: [
      "Covers Bangkok, Chiang Mai, Khon Kaen, Phuket, and Hat Yai on a daily 08:00 Asia/Bangkok schedule.",
      "Separates Airflow metadata from the dedicated warehouse PostgreSQL container.",
      "Backed by 11 automated transformation unit tests running on GitHub Actions CI.",
    ],
  },
]

const techStack = [
  { name: "Python", matchTag: "Python", icon: Terminal },
  { name: "PostgreSQL", matchTag: "PostgreSQL", icon: Database },
  { name: "Apache Airflow", matchTag: "Airflow", icon: Workflow },
  { name: "Dagster", matchTag: "Dagster", icon: Layers3 },
  { name: "dbt", matchTag: "dbt", icon: Braces },
  { name: "Soda Core", matchTag: "Soda Core", icon: ShieldCheck },
  { name: "Docker", matchTag: "Docker", icon: Container },
  { name: "FastAPI", matchTag: "FastAPI", icon: Server },
  { name: "React", matchTag: "React", icon: Sparkles },
  { name: "TypeScript", matchTag: "TypeScript", icon: Code2 },
  { name: "GitHub Actions", matchTag: null, icon: GitBranch },
  { name: "C / C++ / C#", matchTag: null, icon: Code2 },
]

interface RoadmapStage {
  id: string
  step: string
  title: string
  status: "shipped" | "active" | "next"
  statusLabel: string
  summary: string
  tools: string[]
  repo?: string
}

const roadmapStages: RoadmapStage[] = [
  {
    id: "foundations",
    step: "01",
    title: "Foundations & ETL",
    status: "shipped",
    statusLabel: "Shipped",
    summary:
      "Python ingestion, PostgreSQL UPSERT modeling, Linux/Git workflows, and automated transformation test suites.",
    tools: ["Python", "SQL", "Git", "pytest", "Docker"],
    repo: "thailand-weather-etl",
  },
  {
    id: "warehousing",
    step: "02",
    title: "Warehousing & dbt",
    status: "shipped",
    statusLabel: "Shipped",
    summary:
      "Multi-layer bronze/silver/gold schemas and dimensional star schemas with custom generic & singular dbt tests.",
    tools: ["PostgreSQL 16", "dbt", "Star Schema", "SQL Views"],
    repo: "olist-data-warehouse",
  },
  {
    id: "orchestration",
    step: "03",
    title: "Orchestration & Quality",
    status: "active",
    statusLabel: "Active focus",
    summary:
      "Scheduled DAG pipelines in Apache Airflow 3 and Dagster guarded by Soda Core data quality gates and CI workflows.",
    tools: ["Apache Airflow", "Dagster", "Soda Core", "GitHub Actions"],
    repo: "thai-econ-pipeline",
  },
  {
    id: "fullstack",
    step: "04",
    title: "Backend APIs & AI Apps",
    status: "shipped",
    statusLabel: "Shipped",
    summary:
      "Serving curated data through FastAPI, Leaflet GIS maps, React 19 + TypeScript dashboards, and OCR/QR extraction.",
    tools: ["FastAPI", "React 19", "TypeScript", "Leaflet", "Tesseract OCR"],
    repo: "receipt-dashboard",
  },
  {
    id: "distributed",
    step: "05",
    title: "Spark, Kafka & Cloud",
    status: "next",
    statusLabel: "Up next",
    summary:
      "Expanding from single-node Docker warehouses to distributed batch processing, event streaming, and IaC cloud pipelines.",
    tools: ["Apache Spark", "Kafka", "Terraform", "BigQuery / AWS"],
    repo: "data-engineering-journey",
  },
]

const navItems: { id: SectionId; label: string; href: string; icon: typeof Briefcase }[] = [
  { id: "work", label: "Work", href: "#work", icon: Briefcase },
  { id: "lab", label: "Lab", href: "#lab", icon: FlaskConical },
  { id: "activity", label: "Activity", href: "#activity", icon: Activity },
  { id: "about", label: "About", href: "#about", icon: User },
]

const filterOptions = ["All projects", "Data engineering", "Full stack"] as const

function formatBangkokTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Bangkok",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date)
  } catch {
    return "UTC+7"
  }
}

export default function App() {
  const [filter, setFilter] = useState<(typeof filterOptions)[number]>("All projects")
  const [activeSkillTag, setActiveSkillTag] = useState<string | null>(null)
  const [palette, setPalette] = useState<PaletteName>("ocean")
  const [lensOn, setLensOn] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<SectionId | null>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [activeRoadmapId, setActiveRoadmapId] = useState<string>("orchestration")
  const [bkkTime, setBkkTime] = useState(() => formatBangkokTime(new Date()))
  const [githubYears, setGithubYears] = useState(() =>
    ((Date.now() - githubCreatedMs) / yearMs).toFixed(12),
  )
  const [labRunSignal, setLabRunSignal] = useState(0)

  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme !== "light"
  const toggleTheme = () => setTheme(dark ? "light" : "dark")

  const navBarRef = useRef<HTMLDivElement | null>(null)
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const [navIndicator, setNavIndicator] = useState({ left: 0, width: 0, visible: false })

  const filterBarRef = useRef<HTMLDivElement | null>(null)
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0, visible: false })

  const modalCloseRef = useRef<HTMLButtonElement | null>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)

  // Live Bangkok clock & real-time 12-decimal GitHub journey counter (kavang.com-inspired)
  useEffect(() => {
    const tickClock = () => setBkkTime(formatBangkokTime(new Date()))
    const clockId = window.setInterval(tickClock, 15000)

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return () => window.clearInterval(clockId)

    const counterId = window.setInterval(() => {
      setGithubYears(((Date.now() - githubCreatedMs) / yearMs).toFixed(12))
    }, 55)

    return () => {
      window.clearInterval(clockId)
      window.clearInterval(counterId)
    }
  }, [])

  // Global Cmd/Ctrl+K shortcut for Liquid Glass Command Palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSelectedProject(null)
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Scroll progress & scroll-spy active section
  useEffect(() => {
    const sectionIds: SectionId[] = ["work", "lab", "activity", "about", "contact"]
    let raf = 0

    const updateScroll = () => {
      raf = 0
      const y = window.scrollY
      setScrolled(y > 12)
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0)

      if (y < 240) {
        setActiveSection(null)
        return
      }

      const probe = y + window.innerHeight * 0.34
      let current: SectionId | null = null
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= probe) {
          current = id
        }
      }
      setActiveSection(current === "contact" ? "about" : current)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("scrollend", updateScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("scrollend", updateScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Position fluid sliding indicator inside desktop .nav-links
  useEffect(() => {
    const updateNavPill = () => {
      if (!activeSection || !navBarRef.current) {
        setNavIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev))
        return
      }
      const target = navLinkRefs.current[activeSection]
      if (!target) {
        setNavIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev))
        return
      }
      setNavIndicator({
        left: target.offsetLeft,
        width: target.offsetWidth,
        visible: true,
      })
    }
    updateNavPill()
    window.addEventListener("resize", updateNavPill)
    return () => window.removeEventListener("resize", updateNavPill)
  }, [activeSection])

  // Position fluid sliding indicator inside .filters
  useEffect(() => {
    const updateFilterPill = () => {
      const target = filterBtnRefs.current[filter]
      if (!target || !filterBarRef.current) return
      setFilterIndicator({
        left: target.offsetLeft,
        width: target.offsetWidth,
        visible: true,
      })
    }
    updateFilterPill()
    const ro = new ResizeObserver(updateFilterPill)
    if (filterBarRef.current) ro.observe(filterBarRef.current)
    return () => ro.disconnect()
  }, [filter])

  // Scroll reveal observer
  useEffect(() => {
    const root = document.documentElement
    const items = document.querySelectorAll(".reveal")
    if (!("IntersectionObserver" in window)) return
    root.classList.add("reveal-ready")
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible")
            io.unobserve(e.target)
          }
        }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Accessible modal lifecycle
  useEffect(() => {
    if (!selectedProject) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    modalCloseRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
      lastTriggerRef.current?.focus()
    }
  }, [selectedProject])

  useEffect(() => {
    if (!lensOn) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLensOn(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lensOn])

  const openProjectModal = (project: ProjectItem, triggerEl: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl
    setSelectedProject(project)
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2400)
    } catch {
      window.location.href = email
    }
  }

  const openProjectByRepo = (repo: string, triggerEl: HTMLElement | null) => {
    const found = projects.find((p) => p.repo === repo)
    if (found) openProjectModal(found, triggerEl)
  }

  const handleToggleSkill = (matchTag: string | null) => {
    if (!matchTag) return
    setActiveSkillTag((prev) => {
      const next = prev === matchTag ? null : matchTag
      if (next) {
        setFilter("All projects")
        document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" })
      }
      return next
    })
  }

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: "run-lab",
        group: "Actions",
        label: "Run live ELT pipeline simulation",
        hint: "Pipeline Lab",
        keywords: "dagster airflow dbt soda sql demo",
        icon: Play,
        onSelect: () => {
          jumpTo("lab")
          setLabRunSignal((n) => n + 1)
        },
      },
      {
        id: "toggle-lens",
        group: "Actions",
        label: lensOn ? "Turn off Liquid Glass optical lens" : "Turn on Liquid Glass optical lens",
        hint: lensOn ? "Currently ON" : "Try refraction",
        keywords: "glass refraction loupe droplet optical",
        icon: Droplet,
        onSelect: () => setLensOn((v) => !v),
      },
      {
        id: "toggle-theme",
        group: "Actions",
        label: dark
          ? "Switch to Light theme (Alpine Crystal)"
          : "Switch to Dark theme (Obsidian Prism)",
        hint: dark ? "Light" : "Dark",
        keywords: "color mode dark light theme",
        icon: dark ? Sun : Moon,
        onSelect: toggleTheme,
      },
      {
        id: "copy-email",
        group: "Actions",
        label: `Copy email (${emailAddress})`,
        hint: "Clipboard",
        keywords: "contact gmail mail",
        icon: Copy,
        onSelect: () => {
          void handleCopyEmail()
        },
      },
      {
        id: "open-github",
        group: "Actions",
        label: "Open GitHub profile (@DomeGitHub101)",
        hint: "External ↗",
        keywords: "repos code github",
        icon: Github,
        onSelect: () => window.open(github, "_blank", "noopener,noreferrer"),
      },
      ...projects.map((p) => ({
        id: `proj-${p.repo}`,
        group: "Projects" as const,
        label: p.name,
        hint: p.runtimeBadge,
        keywords: `${p.repo} ${p.tags.join(" ")} ${p.category}`,
        icon: Layers3,
        onSelect: () => openProjectModal(p, null),
      })),
      {
        id: "nav-work",
        group: "Navigate",
        label: "Selected projects",
        hint: "#work",
        icon: Briefcase,
        onSelect: () => jumpTo("work"),
      },
      {
        id: "nav-lab",
        group: "Navigate",
        label: "Interactive ELT Pipeline Lab",
        hint: "#lab",
        icon: FlaskConical,
        onSelect: () => jumpTo("lab"),
      },
      {
        id: "nav-activity",
        group: "Navigate",
        label: "3D GitHub Contribution Skyline",
        hint: "#activity",
        icon: Activity,
        onSelect: () => jumpTo("activity"),
      },
      {
        id: "nav-about",
        group: "Navigate",
        label: "About & Data Engineering Roadmap",
        hint: "#about",
        icon: User,
        onSelect: () => jumpTo("about"),
      },
    ],
    [dark, lensOn],
  )

  const visibleProjects = projects.filter((p) => {
    const matchesCategory = filter === "All projects" || filter === p.category
    const matchesSkill = !activeSkillTag || p.tags.includes(activeSkillTag)
    return matchesCategory && matchesSkill
  })

  const activeRoadmap = roadmapStages.find((s) => s.id === activeRoadmapId) ?? roadmapStages[2]

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="scroll-progress-track" aria-hidden="true">
        <span
          className="scroll-progress-bar"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
      </div>

      <LiquidGlassLens active={lensOn} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} commands={commands} />

      <header className={"nav-shell" + (scrolled ? " scrolled" : "")}>
        <nav className="nav" aria-label="Primary">
          <a className="wordmark" href="#" aria-label="Dome home">
            <span>
              dome<i>.</i>
            </span>
          </a>

          <div ref={navBarRef} className="nav-links glass-pill-surface">
            <LiquidGlass variant="pill" blur={0.9} strength={1.08} />
            <span
              className={"sliding-glass-indicator" + (navIndicator.visible ? " is-visible" : "")}
              aria-hidden="true"
              style={{
                transform: `translate3d(${navIndicator.left}px, 0, 0)`,
                width: `${navIndicator.width}px`,
              }}
            />
            {navItems.map((item) => (
              <a
                key={item.id}
                ref={(el) => {
                  navLinkRefs.current[item.id] = el
                }}
                href={item.href}
                className={activeSection === item.id ? "is-active" : ""}
                aria-current={activeSection === item.id ? "location" : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="cmd-trigger surface-pill"
              aria-label="Open command palette (Ctrl+K or Command+K)"
              onClick={() => setCmdOpen(true)}
            >
              <span>
                <Command size={13} aria-hidden="true" />
                <kbd>K</kbd>
              </span>
            </button>

            <button
              type="button"
              className={"icon-surface-button" + (lensOn ? " is-active" : "")}
              aria-label={
                lensOn ? "Disable Liquid Glass lens" : "Enable interactive Liquid Glass lens"
              }
              aria-pressed={lensOn}
              title={
                lensOn
                  ? "Liquid Glass lens: ON (Esc to close)"
                  : "Try interactive Liquid Glass lens"
              }
              onClick={() => setLensOn((v) => !v)}
            >
              <Droplet size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="icon-surface-button theme-button"
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              onClick={toggleTheme}
            >
              {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>

            <a className="nav-github surface-pill" href={github} target="_blank" rel="noreferrer">
              <span>
                GitHub <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </a>
          </div>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero">
          <div className="hero-backdrop" aria-hidden="true">
            <span className="ambient-orb orb-1" />
            <span className="ambient-orb orb-2" />
            <span className="ambient-orb orb-3" />
          </div>

          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow surface-pill">
              <span className="status-dot" aria-hidden="true" />
              <span>COMPUTER ENGINEERING / KMITL</span>
            </div>

            <KineticTitle prefix="Hi, I’m " accent="Dome." dark={dark} />

            <div className="hero-live-age num" aria-label="Time building on GitHub">
              Building on GitHub for <span>{githubYears}</span> years
            </div>

            <div className="hero-focus">Data engineering, backend & AI.</div>

            <p>
              Computer Engineering student at KMITL building end-to-end data pipelines, reliable
              backend APIs, and practical full-stack applications.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#work">
                View projects <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="text-button surface-pill" href="#lab">
                <span>
                  <FlaskConical size={16} aria-hidden="true" /> Try Pipeline Lab
                </span>
              </a>
              <button
                type="button"
                className="text-button surface-pill"
                onClick={handleCopyEmail}
                aria-label={`Copy email address ${emailAddress}`}
              >
                <span>
                  {copiedEmail ? (
                    <>
                      <Check size={16} aria-hidden="true" /> Copied email
                    </>
                  ) : (
                    <>
                      <Mail size={16} aria-hidden="true" /> Email
                    </>
                  )}
                </span>
              </button>
            </div>

            <dl className="hero-meta">
              <div>
                <dt>Contributions</dt>
                <dd className="num">{contributions.total}</dd>
              </div>
              <div>
                <dt>Featured projects</dt>
                <dd className="num">{String(projects.length).padStart(2, "0")}</dd>
              </div>
              <div>
                <dt>Bangkok local</dt>
                <dd className="num">
                  <Clock size={15} aria-hidden="true" /> {bkkTime}
                  <small className="tz-tag">ICT</small>
                </dd>
              </div>
            </dl>
          </div>

          <div className="hero-portrait">
            <div className="portrait-matrix" aria-hidden="true">
              <GlyphMatrix
                glyphs="01.+*/<>="
                cellSize={16}
                mutationRate={0.035}
                interval={110}
                fadeBottom={0.55}
                color={dark ? "#7dd3fc" : "#0369a1"}
              />
            </div>

            <div className="portrait-frame">
              <img
                src="/images/dome-profile.jpg"
                alt="Dome, Computer Engineering student at KMITL"
                width={460}
                height={460}
                fetchPriority="high"
                decoding="async"
              />
            </div>

            <div className="portrait-name glass-pill-surface">
              <LiquidGlass variant="pill" blur={0.65} strength={1.15} />
              <span className="status-dot" aria-hidden="true" />
              <div>
                <strong>Dome</strong>
                <span>@DomeGitHub101</span>
              </div>
              <a href={github} target="_blank" rel="noreferrer" aria-label="Visit Dome on GitHub">
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>

            <span className="portrait-caption">
              <MapPin size={11} aria-hidden="true" /> BANGKOK · MODERN DATA STACK
            </span>
          </div>
        </section>

        <section className="skills-strip reveal" aria-label="Interactive technical stack filter">
          <div className="skills-label-col">
            <span>TECH STACK</span>
            <small>Click to filter</small>
          </div>
          <div>
            {techStack.map(({ name, matchTag, icon: Icon }) => {
              const count = matchTag ? projects.filter((p) => p.tags.includes(matchTag)).length : 0
              const isSelected = Boolean(matchTag && activeSkillTag === matchTag)
              if (matchTag) {
                return (
                  <button
                    key={name}
                    type="button"
                    className={"skill-pill is-interactive" + (isSelected ? " is-selected" : "")}
                    aria-pressed={isSelected}
                    onClick={() => handleToggleSkill(matchTag)}
                  >
                    <Icon size={14} aria-hidden="true" /> {name}
                    <span className="skill-count num">{count}</span>
                  </button>
                )
              }
              return (
                <span key={name} className="skill-pill">
                  <Icon size={14} aria-hidden="true" /> {name}
                </span>
              )
            })}
          </div>
        </section>

        <section id="work" className="work-section reveal">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / SELECTED WORK</span>
              <h2>
                Selected projects<span>.</span>
              </h2>
            </div>
            <a
              className="text-button surface-pill"
              href={github + "?tab=repositories"}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                All {totalPublicRepos} repositories <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            </a>
          </div>

          <div className="filters-row">
            <div
              ref={filterBarRef}
              className="filters surface-pill"
              role="group"
              aria-label="Filter projects"
            >
              <span
                className={
                  "sliding-glass-indicator" + (filterIndicator.visible ? " is-visible" : "")
                }
                aria-hidden="true"
                style={{
                  transform: `translate3d(${filterIndicator.left}px, 0, 0)`,
                  width: `${filterIndicator.width}px`,
                }}
              />
              {filterOptions.map((f) => {
                const count =
                  f === "All projects"
                    ? projects.length
                    : projects.filter((p) => p.category === f).length
                return (
                  <button
                    type="button"
                    key={f}
                    ref={(el) => {
                      filterBtnRefs.current[f] = el
                    }}
                    className={filter === f ? "selected" : ""}
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f)
                      setActiveSkillTag(null)
                    }}
                  >
                    {f}
                    <span className="num">{String(count).padStart(2, "0")}</span>
                  </button>
                )
              })}
            </div>

            {activeSkillTag && (
              <button
                type="button"
                className="active-tag-chip surface-pill"
                onClick={() => setActiveSkillTag(null)}
                aria-label={`Clear ${activeSkillTag} technology filter`}
              >
                <span>
                  Stack: <strong>{activeSkillTag}</strong> <X size={13} aria-hidden="true" />
                </span>
              </button>
            )}
          </div>

          <span className="sr-only" role="status" aria-atomic="true">
            Showing {visibleProjects.length} of {projects.length} projects
            {activeSkillTag ? ` using ${activeSkillTag}` : ` for ${filter}`}
          </span>

          <div className="projects-grid" data-count={visibleProjects.length}>
            {visibleProjects.map((p, idx) => (
              <article
                key={p.repo}
                className={
                  "project-card" +
                  (p.featured && filter === "All projects" && !activeSkillTag ? " is-featured" : "")
                }
                style={{ "--stagger": idx } as CSSProperties}
              >
                <button
                  type="button"
                  className="project-trigger"
                  onClick={(e) => openProjectModal(p, e.currentTarget)}
                  aria-label={`Inspect ${p.name} architecture and highlights`}
                >
                  <div className="project-content">
                    <div className="project-category">
                      <span className="project-cat-group">
                        <span className="project-idx num">
                          {String(projects.indexOf(p) + 1).padStart(2, "0")}
                        </span>
                        <span>{p.category}</span>
                      </span>
                      <span className="project-runtime-pill">
                        <i
                          className={p.category === "Full stack" ? "is-warm" : ""}
                          aria-hidden="true"
                        />
                        {p.runtimeBadge}
                      </span>
                    </div>
                    <h3>
                      <span>{p.name}</span>
                      <Layers3 size={17} aria-hidden="true" />
                    </h3>
                    <p>{p.description}</p>
                    <div className="project-flow" aria-label="Pipeline architecture stages">
                      {p.architecture.map((step, stepIdx) => (
                        <span key={step.stage} className="project-flow-item">
                          {stepIdx > 0 && (
                            <i className="project-flow-arrow" aria-hidden="true">
                              →
                            </i>
                          )}
                          <span>{step.stage}</span>
                        </span>
                      ))}
                    </div>
                    <div className="tags">
                      {p.tags.map((t) => (
                        <span key={t} className={activeSkillTag === t ? "is-matched" : ""}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>

                <div className="project-card-footer">
                  <button
                    type="button"
                    className="card-inspect-btn"
                    onClick={(e) => openProjectModal(p, e.currentTarget)}
                  >
                    <GitCommitHorizontal size={14} aria-hidden="true" /> Architecture
                  </button>
                  <a
                    className="card-repo-link"
                    href={github + "/" + p.repo}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${p.name} source repository on GitHub`}
                  >
                    GitHub <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* NEW: Interactive Live ELT Pipeline Sandbox */}
        <section id="lab" className="lab-section reveal">
          <div className="section-heading">
            <div>
              <span className="eyebrow">02 / INTERACTIVE LAB</span>
              <h2>
                Pipeline playground<span>.</span>
              </h2>
            </div>
            <button
              type="button"
              className="text-button surface-pill"
              onClick={() => setCmdOpen(true)}
            >
              <span>
                <Command size={14} aria-hidden="true" /> Quick palette (Ctrl+K)
              </span>
            </button>
          </div>
          <p className="section-subcopy">
            Trigger an interactive run of my real GitHub ELT pipelines to watch DAG stages execute,
            stream quality logs, and preview the resulting PostgreSQL mart queries.
          </p>
          <PipelineLab githubBase={github} externalRunSignal={labRunSignal} />
        </section>

        <section id="activity" className="activity-section reveal">
          <div className="section-heading">
            <div>
              <span className="eyebrow">03 / ACTIVITY</span>
              <h2>
                GitHub activity<span>.</span>
              </h2>
            </div>
            <a className="text-button surface-pill" href={github} target="_blank" rel="noreferrer">
              <span>
                <Github size={16} aria-hidden="true" /> View GitHub{" "}
                <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            </a>
          </div>

          <div className="activity-card">
            <div className="activity-topline">
              <div>
                <span className="status-dot" aria-hidden="true" /> Contribution skyline{" "}
                <span className="sample-label">GITHUB DATA</span>
              </div>
              <label>
                Palette{" "}
                <select
                  aria-label="Skyline palette"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value as PaletteName)}
                >
                  {["ocean", "github", "ember", "grape", "halloween", "mono"].map((p) => (
                    <option key={p} value={p}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <ContributionSkyline
              data={contributions.days}
              endDate={contributions.endDate}
              palette={palette}
              defaultView="3d"
            />
            <div className="activity-disclaimer">
              Public GitHub activity: {contributions.startDate} to {contributions.endDate}. Updated{" "}
              {new Date(contributions.fetchedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              .
            </div>
          </div>
        </section>

        <section id="about" className="about-section reveal">
          <div>
            <span className="eyebrow">04 / ABOUT & TIMELINE</span>
            <h2>
              About me<span>.</span>
            </h2>
            <p className="about-lead-note">
              Tracking my path from Computer Engineering foundations to production-style Modern Data
              Stack systems.
            </p>
            <ProjectTimeline githubBase={github} onInspectFeatured={openProjectByRepo} />
          </div>

          <div className="about-copy">
            <p>
              I’m a Computer Engineering student at King Mongkut’s Institute of Technology
              Ladkrabang (KMITL), passionate about data engineering, backend development, and AI.
            </p>
            <p>
              Currently exploring the Modern Data Stack — designing reproducible ELT/ETL pipelines,
              automated data quality checks, and orchestrated data warehouses with Python, SQL,
              Airflow, Dagster, dbt, FastAPI, and Docker.
            </p>

            {/* Interactive Data Engineering Roadmap synced from data-engineering-journey */}
            <div className="roadmap-card">
              <div className="roadmap-head">
                <span className="eyebrow">DATA ENGINEERING ROADMAP</span>
                <a
                  href={github + "/data-engineering-journey"}
                  target="_blank"
                  rel="noreferrer"
                  className="roadmap-repo-link"
                >
                  data-engineering-journey <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>

              <div className="roadmap-steps" role="tablist" aria-label="Engineering journey stages">
                {roadmapStages.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={stage.id === activeRoadmapId}
                    className={
                      `roadmap-step is-${stage.status}` +
                      (stage.id === activeRoadmapId ? " is-selected" : "")
                    }
                    onClick={() => setActiveRoadmapId(stage.id)}
                  >
                    <span className="num">{stage.step}</span>
                    <strong>{stage.title}</strong>
                  </button>
                ))}
              </div>

              <div className="roadmap-detail" role="tabpanel">
                <div className="roadmap-detail-top">
                  <strong>{activeRoadmap.title}</strong>
                  <span className={`roadmap-status is-${activeRoadmap.status}`}>
                    {activeRoadmap.statusLabel}
                  </span>
                </div>
                <p>{activeRoadmap.summary}</p>
                <div className="roadmap-detail-foot">
                  <div className="tags roadmap-tags">
                    {activeRoadmap.tools.map((tool) => (
                      <span key={tool}>{tool}</span>
                    ))}
                  </div>
                  {activeRoadmap.repo && (
                    <a
                      className="card-repo-link"
                      href={`${github}/${activeRoadmap.repo}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {activeRoadmap.repo} <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="about-cards">
              <div className="education about-surface-card">
                <GraduationCap size={22} aria-hidden="true" />
                <div>
                  <strong>Computer Engineering</strong>
                  <span>King Mongkut’s Institute of Technology Ladkrabang</span>
                </div>
              </div>

              <a
                className="education about-surface-card about-link-card"
                href={github + "/data-engineering-journey"}
                target="_blank"
                rel="noreferrer"
              >
                <Compass size={22} aria-hidden="true" />
                <div>
                  <strong>
                    IBM Data Engineering Track <ArrowUpRight size={14} aria-hidden="true" />
                  </strong>
                  <span>Self-study log, pipelines & architecture notes on GitHub</span>
                </div>
              </a>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section reveal">
          <div>
            <span className="eyebrow">05 / CONTACT</span>
            <h2>
              Let’s build something with data<span>.</span>
            </h2>
            <p>
              Open to collaborating on data pipelines, backend services, and AI projects — reach me
              at{" "}
              <a className="inline-email" href={email}>
                {emailAddress}
              </a>
              .
            </p>
          </div>
          <div className="contact-actions">
            <a className="primary-button" href={email}>
              <Mail size={17} aria-hidden="true" /> Email me{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="text-button surface-pill"
              onClick={handleCopyEmail}
              aria-label={`Copy ${emailAddress} to clipboard`}
            >
              <span>
                {copiedEmail ? (
                  <>
                    <Check size={16} aria-hidden="true" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy size={15} aria-hidden="true" /> Copy email
                  </>
                )}
              </span>
            </button>
            <a className="text-button surface-pill" href={github} target="_blank" rel="noreferrer">
              <span>
                <Github size={17} aria-hidden="true" /> GitHub{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </a>
          </div>
          <span className="sr-only" role="status" aria-atomic="true">
            {copiedEmail ? `Copied ${emailAddress} to clipboard` : ""}
          </span>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <a className="wordmark-plain" href="#" aria-label="Dome home">
            dome<span>.</span>
          </a>
          <span>© {new Date().getFullYear()} Dome · Built with React & Vite</span>
        </div>
        <div className="footer-links">
          <a href="#work">Work</a>
          <a href="#lab">Lab</a>
          <a href="#activity">Activity</a>
          <a href="#about">About</a>
          <a href={email}>
            Email <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a className="back-to-top icon-surface-button" href="#" aria-label="Back to top">
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </footer>

      {/* Mobile Floating Liquid Glass Bottom Dock */}
      <nav className="mobile-dock glass-pill-surface" aria-label="Mobile navigation">
        <LiquidGlass variant="pill" blur={2.4} strength={0.9} />
        {navItems.map(({ id, label, href, icon: Icon }) => (
          <a
            key={id}
            href={href}
            className={activeSection === id ? "is-active" : ""}
            aria-current={activeSection === id ? "location" : undefined}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      {/* Interactive Liquid Glass Project Architecture Modal */}
      {selectedProject && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null)
          }}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
          >
            <LiquidGlass variant="card" disableRefraction />

            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  {selectedProject.category} · {selectedProject.runtimeBadge}
                </span>
                <h2 id="modal-project-title">{selectedProject.name}</h2>
              </div>
              <button
                ref={modalCloseRef}
                type="button"
                className="icon-surface-button modal-close"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p className="modal-desc">{selectedProject.description}</p>

            <div className="modal-section">
              <span className="modal-label">SYSTEM ARCHITECTURE</span>
              <ol className="arch-flow">
                {selectedProject.architecture.map((step, i) => (
                  <li key={step.stage}>
                    <span className="arch-step-num num">{String(i + 1).padStart(2, "0")}</span>
                    <strong>{step.stage}</strong>
                    <span>{step.detail}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="modal-section">
              <span className="modal-label">KEY ENGINEERING HIGHLIGHTS</span>
              <ul className="modal-highlights">
                {selectedProject.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modal-footer">
              <div className="tags modal-tags">
                {selectedProject.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <a
                className="primary-button"
                href={github + "/" + selectedProject.repo}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={16} aria-hidden="true" /> View on GitHub{" "}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
