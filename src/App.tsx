import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { GlyphMatrix, LiquidGlassBorder } from "@/components/ui/glyph-matrix"
import {
  ArrowUpRight,
  ArrowRight,
  Github,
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
} from "lucide-react"
import ContributionSkyline, { type PaletteName } from "@/components/ui/contribution-skyline"
import contributions from "./data/github-contributions.json"
const github = "https://github.com/DomeGitHub101"
const projects = [
  {
    name: "Olist Data Warehouse",
    repo: "olist-data-warehouse",
    category: "Data engineering",
    description:
      "An e-commerce data warehouse built with the Olist dataset, dbt models, and scheduled pipelines.",
    tags: ["Python", "PostgreSQL", "dbt", "Airflow"],
    kind: "warehouse",
  },
  {
    name: "Thailand Weather ETL",
    repo: "thailand-weather-etl",
    category: "Data engineering",
    description:
      "An automated pipeline that collects and transforms weather forecasts for five Thai cities.",
    tags: ["Python", "Airflow", "PostgreSQL"],
    kind: "weather",
  },
  {
    name: "Receipt Dashboard",
    repo: "receipt-dashboard",
    category: "Full stack",
    description:
      "A full-stack expense dashboard with OCR receipt extraction and spending summaries.",
    tags: ["React", "FastAPI", "PostgreSQL", "OCR"],
    kind: "receipt",
  },
]
function ProjectArt({ kind }: { kind: string }) {
  if (kind === "warehouse")
    return (
      <div className="project-art warehouse">
        <div className="pipeline">
          <span>
            <Database size={22} /> RAW DATA
          </span>
          <i>→</i>
          <span>
            <Braces size={22} /> TRANSFORM
          </span>
          <i>→</i>
          <span>
            <Layers3 size={22} /> WAREHOUSE
          </span>
        </div>
        <div className="art-caption">
          olist / analytics infrastructure<span>● pipeline healthy</span>
        </div>
      </div>
    )
  if (kind === "weather")
    return (
      <div className="project-art weather">
        <span className="weather-label">
          BANGKOK, THAILAND <span>ILLUSTRATIVE PREVIEW</span>
        </span>
        <div className="weather-value">
          <Sun size={44} strokeWidth={1.2} />
          <strong>32°</strong>
          <span>
            Partly cloudy
            <br />
            <small>Weather ETL</small>
          </span>
        </div>
        <div className="weather-chart">
          {[
            24, 32, 28, 44, 36, 50, 43, 62, 54, 66, 58, 46, 38, 48, 60, 52, 41, 34, 45, 56, 42, 32,
            26, 36,
          ].map((h, i) => (
            <i key={i} style={{ height: h + "%" }} />
          ))}
        </div>
        <span className="weather-cities">Bangkok · Chiang Mai · Phuket · +2 cities</span>
      </div>
    )
  return (
    <div className="project-art receipt">
      <div className="mini-receipt">
        <span>RECEIPT / 001</span>
        <div>
          Fresh coffee <b>฿ 85.00</b>
        </div>
        <div>
          Lunch <b>฿ 120.00</b>
        </div>
        <strong>
          Total <b>฿ 205.00</b>
        </strong>
        <small>✓ Extracted with OCR</small>
      </div>
      <div className="receipt-summary">
        <span>EXPENSE OVERVIEW</span>
        <strong>
          ฿ 2,450<span>.00</span>
        </strong>
        <div className="mini-bars">
          {[30, 65, 45, 90, 55, 75, 40].map((h, i) => (
            <i key={i} style={{ height: h + "%" }} />
          ))}
        </div>
        <small>Illustrative preview</small>
      </div>
    </div>
  )
}
export default function App() {
  const [filter, setFilter] = useState("All projects"),
    [palette, setPalette] = useState<PaletteName>("github")
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme !== "light"
  const toggleTheme = () => setTheme(dark ? "light" : "dark")
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <>
      <div className={"nav-shell" + (scrolled ? " scrolled" : "")}>
        <nav className="nav">
          <a className="wordmark" href="#" aria-label="Dome home">
            dome<span>.</span>
          </a>
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#activity">Activity</a>
          </div>
          <div className="nav-right">
            <button
              className="theme-button"
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              onClick={toggleTheme}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a href={github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </nav>
      </div>
      <main>
        <section className="hero">
          <div className="hero-backdrop" aria-hidden="true" />
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" /> COMPUTER ENGINEERING / KMITL
            </div>
            <h1>
              Hi, I’m <span className="hero-name">Dome.</span>
            </h1>
            <div className="hero-focus">Data, backend & AI.</div>
            <p>
              Computer Engineering student building data pipelines, backend systems, and AI
              applications.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#work">
                View projects <ArrowRight size={17} />
              </a>
              <a className="text-button" href={github} target="_blank" rel="noreferrer">
                <Github size={18} /> GitHub <ArrowUpRight size={15} />
              </a>
            </div>
            <dl className="hero-meta">
              <div>
                <dt>Contributions</dt>
                <dd>{contributions.total}</dd>
              </div>
              <div>
                <dt>Featured projects</dt>
                <dd>{String(projects.length).padStart(2, "0")}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>
                  <MapPin size={14} /> Bangkok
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
                color={dark ? "#a8d987" : "#355d3c"}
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
            <div className="portrait-name">
              <span className="status-dot" />
              <div>
                <strong>Dome</strong>
                <span>@DomeGitHub101</span>
              </div>
              <a href={github} target="_blank" rel="noreferrer" aria-label="Visit Dome on GitHub">
                <ArrowUpRight size={18} />
              </a>
            </div>
            <span className="portrait-caption">COMPUTER ENGINEERING / KMITL</span>
          </div>
        </section>
        <div className="skills-strip reveal">
          <span>TECH STACK</span>
          <div>
            {["Python", "SQL", "C#", "JavaScript", "HTML / CSS", "Git"].map((t) => (
              <span key={t}>
                {t === "Python" ? (
                  <Terminal size={15} />
                ) : t === "SQL" ? (
                  <Database size={15} />
                ) : (
                  <Code2 size={15} />
                )}{" "}
                {t}
              </span>
            ))}
          </div>
        </div>
        <section id="work" className="work-section reveal">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / SELECTED WORK</span>
              <h2>
                Selected projects<span>.</span>
              </h2>
            </div>
            <a
              className="text-button"
              href={github + "?tab=repositories"}
              target="_blank"
              rel="noreferrer"
            >
              All repositories <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="filters" role="group" aria-label="Filter projects">
            {["All projects", "Data engineering", "Full stack"].map((f) => (
              <button
                key={f}
                className={filter === f ? "selected" : ""}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
                {f === "All projects" && <span>{String(projects.length).padStart(2, "0")}</span>}
              </button>
            ))}
          </div>
          <div className="projects-grid">
            {projects
              .filter((p) => filter === "All projects" || filter === p.category)
              .map((p) => (
                <a
                  key={p.repo}
                  className="project-card"
                  href={github + "/" + p.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  <LiquidGlassBorder />
                  <ProjectArt kind={p.kind} />
                  <div className="project-content">
                    <div className="project-category">
                      {p.category}
                      <span>0{projects.indexOf(p) + 1}</span>
                    </div>
                    <h3>
                      {p.name}
                      <ArrowUpRight size={19} />
                    </h3>
                    <p>{p.description}</p>
                    <div className="tags">
                      {p.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </a>
              ))}
          </div>
        </section>
        <section id="activity" className="activity-section reveal">
          <div className="section-heading">
            <div>
              <span className="eyebrow">02 / ACTIVITY</span>
              <h2>
                GitHub activity<span>.</span>
              </h2>
            </div>
            <a className="text-button" href={github} target="_blank" rel="noreferrer">
              <Github size={16} /> View GitHub <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="activity-card">
            <LiquidGlassBorder />
            <div className="activity-topline">
              <div>
                <span className="status-dot" /> Contribution skyline{" "}
                <span className="sample-label">GITHUB DATA</span>
              </div>
              <label>
                Palette{" "}
                <select
                  aria-label="Skyline palette"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value as PaletteName)}
                >
                  {["github", "ocean", "ember", "grape", "halloween", "mono"].map((p) => (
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
            <span className="eyebrow">03 / ABOUT</span>
            <h2>
              About me<span>.</span>
            </h2>
          </div>
          <div className="about-copy">
            <p>
              I’m a Computer Engineering student at King Mongkut’s Institute of Technology
              Ladkrabang, focused on data engineering, backend development, and AI.
            </p>
            <p>
              My projects cover ETL pipelines, data warehouses, and full-stack applications using
              Python, SQL, and React.
            </p>
            <div className="education">
              <GraduationCap size={22} />
              <div>
                <strong>Computer Engineering</strong>
                <span>King Mongkut’s Institute of Technology Ladkrabang</span>
              </div>
            </div>
          </div>
        </section>
        <section className="contact-section reveal">
          <LiquidGlassBorder />
          <div>
            <span className="eyebrow">04 / CONTACT</span>
            <h2>
              Let’s build something with data<span>.</span>
            </h2>
            <p>Open to collaborating on data pipelines, backend services, and AI projects.</p>
          </div>
          <a className="primary-button" href={github} target="_blank" rel="noreferrer">
            <Github size={17} /> Connect on GitHub <ArrowUpRight size={16} />
          </a>
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-brand">
          <a className="wordmark" href="#" aria-label="Dome home">
            dome<span>.</span>
          </a>
          <span>© {new Date().getFullYear()} Dome · Built with React & Vite</span>
        </div>
        <div className="footer-links">
          <a href="#work">Work</a>
          <a href="#activity">Activity</a>
          <a href="#about">About</a>
          <a href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={14} />
          </a>
          <a className="back-to-top" href="#" aria-label="Back to top">
            <ArrowUp size={15} />
          </a>
        </div>
      </footer>
    </>
  )
}
