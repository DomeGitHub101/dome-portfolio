# Dome Portfolio

Live site: [dome-portfolio-iota.vercel.app](https://dome-portfolio-iota.vercel.app/)

A personal portfolio for [DomeGitHub101](https://github.com/DomeGitHub101), featuring an **Obsidian Glacial Prism** dark theme (paired with **Alpine Crystal** light mode), gravitational-repulsion kinetic typography, clean typographic engineering project cards with inline architecture flows, selective optical Liquid Glass chrome, an interactive ELT Pipeline Lab, a vertical Projects Timeline (`2024 – 2027`), a `⌘K` Command Palette, and a 3D GitHub contribution skyline.

![Dome Portfolio hero preview (Obsidian Glacial Prism dark theme)](./docs/screenshots/hero-dark.png)

## Preview

### Selected projects

![Typographic engineering project cards with inline pipeline architecture flows and stack filters](./docs/screenshots/projects-dark.png)

### Interactive ELT Pipeline Lab

![Interactive 4-stage DAG pipeline runner with live logs and PostgreSQL mart preview](./docs/screenshots/pipeline-lab.png)

### Interactive 3D GitHub contribution skyline

![Interactive 3D GitHub contribution skyline in Ocean palette](./docs/screenshots/activity-skyline.png)

### Projects timeline & Data Engineering roadmap

![Vertical projects timeline (2024-2027) with live NOW crosshair and Data Engineering roadmap](./docs/screenshots/projects-timeline.png)

### Alpine Crystal light theme

![Dome Portfolio hero preview in Alpine Crystal light theme](./docs/screenshots/hero-light.png)

## Features

- **Kinetic Hero Typography & Live GitHub Counter**: Canvas-based gravitational-lensing particle/micro-stroke repulsion on `"Hi, I’m Dome."` with damped spring recovery and `prefers-reduced-motion` fallback, paired with a live 12-decimal real-time counter synced to Dome's GitHub creation date (`2024-04-11`).
- **Typographic Engineering Project Cards**: Clean, image-free Linear/Vercel-style Bento Grid cards with runtime badges, 1-line pipeline architecture flows (`Ingest → Raw Layer → Transform → Quality & Ops`), clickable Tech Stack cross-filtering, and Architecture Quick-View dialogs.
- **Vertical Projects Timeline (`2024 – 2027`)**: Minimal center-spine project history (`Shipped`, `Active`, `Planned`) with a live dynamic `"NOW"` crosshair and clickable duration bars.
- **Obsidian Glacial Prism & Alpine Crystal theming**: Deep midnight obsidian canvas (`#070B13`) with glacial sky cyan, indigo, and warm amber-coral prism light blooms (WCAG AA/AAA contrast verified in both Dark and Light themes).
- **Selective Optical Liquid Glass**: Follows Apple's two-layer Liquid Glass principle—real-time SVG `feDisplacementMap` refraction with Snell's-law convex bevels and RGB Cauchy chromatic dispersion is reserved for floating chrome (sticky nav capsule, mobile bottom dock, overlapping portrait badge, modals/`⌘K`, and toggleable circular optical lens), while content cards sit on calm Obsidian Matte / Alpine Crisp hairline surfaces (`prefers-reduced-transparency` and `prefers-reduced-motion` supported).
- **Interactive Pipeline Lab (`#lab`)**: Trigger live simulated runs of Dome's real GitHub ELT pipelines (`thai-econ-pipeline`, `bkk-pm25-pipeline`, `olist-data-warehouse`) with animated 4-stage DAG nodes, streaming execution logs, and PostgreSQL mart query previews.
- **Liquid Glass Command Palette (`⌘K` / `Ctrl+K`)**: Fuzzy-search launcher for jumping to sections, opening project architecture dialogs, triggering a pipeline run, toggling the optical lens or theme, and copying email.
- **Interactive GitHub showcase & roadmap**: 5 featured projects with clickable Tech Stack cross-filtering, accessible Architecture Quick-View dialogs, live Bangkok local time (`ICT`), and an interactive Data Engineering Roadmap synced from `data-engineering-journey`.
- **Interactive 3D contribution skyline**: 2D/3D canvas skyline with orbit controls, day tooltips, 6 color palettes (defaulting to `Ocean`), and contribution statistics.

## Tech stack

React 19, TypeScript, Vite 6, Tailwind CSS 4, next-themes, and Lucide icons. Typography pairs `Space Grotesk`, `IBM Plex Sans`, and `JetBrains Mono`.

## Getting started

Install Node.js 22 or later, then run:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The production build is written to `dist/`.

## Refresh contribution data

```bash
npm run sync:contributions
```

The script refreshes `src/data/github-contributions.json` from the public GitHub contribution calendar.

## Project structure

- `src/App.tsx`: portfolio layout, interactive Tech Stack filter, Data Engineering Roadmap, Architecture modal, and theme/lens state.
- `src/index.css`: Obsidian Glacial Prism & Alpine Crystal tokens, typography, project artwork, and Liquid Glass layers.
- `src/data/github-contributions.json`: synced GitHub contribution calendar snapshot.
- `components/ui/kinetic-title.tsx`: canvas-based gravitational-repulsion hover typography with damped spring recovery.
- `components/ui/project-timeline.tsx`: vertical `2024 – 2027` projects timeline with live `"NOW"` crosshair.
- `components/ui/liquid-glass.tsx`: Snell's-law SVG refraction + chromatic dispersion engine and interactive circular optical lens.
- `components/ui/pipeline-lab.tsx`: interactive 4-stage ELT DAG simulator with live logs and SQL mart preview.
- `components/ui/command-palette.tsx`: accessible `⌘K` Liquid Glass command palette.
- `components/ui/contribution-skyline.tsx`: interactive 2D/3D canvas skyline.
- `components/ui/glyph-matrix.tsx`: animated portrait backdrop.
- `design-system/dome-portfolio/MASTER.md`: persisted `ui-ux-pro-max` design system tokens and guidelines.
- `scripts/sync-contributions.mjs`: contribution refresh script.
- `docs/screenshots/`: website preview screenshots used in this README.
