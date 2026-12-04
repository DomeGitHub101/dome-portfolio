# Design System: Dome Portfolio

> Master source of truth synthesized with `ui-ux-pro-max` intelligence for [DomeGitHub101](https://github.com/DomeGitHub101).

## Core Direction

- **Product Type:** Personal Data Engineering & Full-Stack Developer Portfolio
- **Primary Visual System:** **Optical Liquid Glass** (`liquid-glass`) + **Bento Box Grid** (`bento-box-grid`)
- **Theme Pair:** **Obsidian Glacial Prism** (Dark default — midnight obsidian `#070B13` + glacial sky cyan `#7DD3FC` + indigo `#818CF8` + warm amber-coral `#FB923C` prism blooms) & **Alpine Crystal** (Light — `#F5F8FC` + deep sapphire `#0369A1`)

## Typography

- **Display & Headings:** `Space Grotesk` (`500`, `600`, `700`) — tight tracking, `text-wrap: balance`
- **Body & UI Copy:** `IBM Plex Sans` (`400`, `500`, `600`) — `1.65–1.75` line-height, bounded measure
- **Data, Logs, SQL & Metrics:** `JetBrains Mono` (`400`, `500`, `600`) — `tabular-nums` on all KPIs, FX rates, timestamps, and table outputs

## Color Tokens (WCAG >= 4.5:1 Verified)

| Token           | Obsidian Glacial Prism (Dark) | Alpine Crystal (Light) | Role                                           |
| :-------------- | :---------------------------- | :--------------------- | :--------------------------------------------- |
| `--background`  | `#070B13`                     | `#F5F8FC`              | Primary canvas                                 |
| `--foreground`  | `#F1F5FB`                     | `#0F1B2D`              | Primary ink (>16:1 dark / >15:1 light)         |
| `--muted`       | `#9AA9C2`                     | `#485870`              | Secondary copy (>7.8:1 dark / >6.8:1 light)    |
| `--primary`     | `#7DD3FC`                     | `#0369A1`              | Primary CTA & accent                           |
| `--accent-ink`  | `#67E8F9`                     | `#0284C7`              | Technical highlights, SQL/DAG badges           |
| `--accent-warm` | `#FB923C`                     | `#EA580C`              | Running DAG pulse & prism refraction highlight |
| `--border`      | `#1C2940`                     | `#D8E2EE`              | Hairline dividers                              |

## Two-Layer Material Hierarchy

- **Floating Optical Liquid Glass Layer (Selective Chrome & Overlays):** Real-time Snell's-law SVG `feDisplacementMap` + Cauchy RGB chromatic dispersion reserved exclusively for floating elements above content: the sticky navigation capsule (`.nav-links`), mobile bottom dock (`.mobile-dock`), overlapping portrait identity badge (`.portrait-name`), floating overlays (`CommandPalette`, project architecture dialog), and toggleable circular optical lens (`LiquidGlassLens`).
- **Content Layer (Obsidian Matte / Alpine Crisp):** Project cards, Pipeline Lab, 3D Contribution Skyline, Roadmap, About cards, Contact banner, and secondary pills sit on calm matte surfaces (`#0C1321` dark / `#FFFFFF` light) with subtle `1px` hairline borders so typography, data charts, and floating glass chrome have clear visual separation.

## Interactive Capabilities

- **Kinetic Gravitational-Repulsion Typography (`KineticTitle`)**: Canvas-sampled hero display text (`"Hi, I’m Dome."`) that parts into curved micro-stroke arcs around the pointer with damped spring recovery (zero idle CPU when settled, automatic `prefers-reduced-motion` static fallback), paired with a live 12-decimal GitHub tenure counter.
- **Typographic Engineering Cards**: Clean, banner-free Bento Grid cards featuring runtime status pills, inline 4-stage pipeline architecture flows, and stack cross-filtering for fast technical scanning.
- **Vertical Projects Timeline (`ProjectTimeline`)**: Minimal `2024 – 2027` vertical axis showing `Shipped`, `Active`, and `Planned` milestones anchored by a live `"NOW"` crosshair.
- **Optical Liquid Glass Engine**: Dynamic Snell's-law SVG `feDisplacementMap` + Cauchy RGB chromatic dispersion + toggleable circular Liquid Glass optical lens.
- **Interactive Pipeline Lab (`#lab`)**: Live 4-stage DAG runner simulating Dome's real GitHub ELT pipelines (`thai-econ-pipeline`, `bkk-pm25-pipeline`, `olist-data-warehouse`) with streaming logs and SQL mart output preview.
- **Liquid Glass Command Palette (`⌘K` / `Ctrl+K`)**: Instant keyboard/click launcher for navigation, project architecture modals, live pipeline runs, lens toggle, theme switch, and email copy.
- **Interactive Tech Stack Cross-Filter**: Clicking stack pills filters projects by technology and highlights matching badges.
- **Interactive Data Engineering Roadmap**: Stage-by-stage progress synced from `data-engineering-journey`.
