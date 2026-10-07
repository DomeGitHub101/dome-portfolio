# Dome Portfolio

A personal portfolio for [DomeGitHub101](https://github.com/DomeGitHub101), showcasing data engineering and full-stack projects with an interactive GitHub contribution skyline.

## Features

- Responsive portfolio with project category filters and repository links.
- Interactive contribution skyline with 2D/3D views, orbit controls, day tooltips, palettes, and statistics.
- Animated glyph matrix behind the profile portrait.
- Dark theme by default, persistent light/dark selection, and reduced-motion support.
- Locally stored GitHub contribution data and profile image; no backend or API token required.

## Tech stack

React 19, TypeScript, Vite 6, Tailwind CSS 4, next-themes, and Lucide icons. Reusable components use shadcn-compatible aliases.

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

The script refreshes `src/data/github-contributions.json` from the public GitHub contribution calendar. It checks calendar completeness and totals before replacing the snapshot. The snapshot records its date range and fetch timestamp.

## Project structure

- `src/App.tsx`: portfolio content, project filters, and theme.
- `src/index.css`: global styles and Tailwind theme tokens.
- `src/data/github-contributions.json`: contribution calendar snapshot.
- `components/ui/contribution-skyline.tsx`: interactive canvas skyline.
- `components/ui/glyph-matrix.tsx`: animated portrait backdrop.
- `lib/utils.ts`: shared class-name utility.
- `scripts/sync-contributions.mjs`: contribution refresh script.
- `public/images/dome-profile.jpg`: public GitHub profile portrait.

`@/*` resolves to the project root. The `components/ui` directory contains reusable UI components.

## Data and artwork

Profile and project descriptions are based on the public GitHub profile. Project illustrations are designed previews. The profile portrait is the public GitHub avatar, stored locally. Contribution activity uses a stored snapshot; refresh it when preparing a new deployment.
