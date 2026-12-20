# Personal Portfolio

A static personal portfolio at [dy.tsou.me](https://dy.tsou.me), built with Astro and React islands. The site showcases projects, experience, and contact info for a full-stack developer and computer science student at NYCU.

## Tech Stack

- **Framework**: [Astro 6](https://astro.build) (static output) with `@astrojs/react` islands
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Package manager**: pnpm
- **Deployment**: Cloudflare Pages via Wrangler

## Features

- Multi-page routing (`/`, `/about`, `/experiences`, `/projects`, `/contact`)
- Dark/light theme with persistent preference
- GitHub-backed project metadata, about stats, language breakdown, and activity feed
- Scroll-reveal animations and mobile swipe navigation between routes
- Agent discovery endpoints for WebMCP tooling

## Project Structure

```
src/
├── components/       # Astro sections and React islands
│   ├── contents/     # Curated sources + generated GitHub data
│   ├── hero/         # Landing hero
│   ├── navigation/   # Nav bar, theme toggle, mobile menu
│   └── projects/     # Carousel, cards, GitHub activity
├── data/             # Static content (experience, routes, footer links)
├── hooks/            # React hooks (theme, swipe navigation)
├── layouts/          # Shared page layout
├── pages/            # Astro routes
├── scripts/client/   # Client-side TS (carousel, reveal, theme, nav)
├── styles/           # Global and animation CSS
└── types/            # Shared TypeScript types

functions/          # Cloudflare Pages Functions (click ingestion, insights API, access gate)
shared/               # Heatmap contract shared by the browser, Functions, and tests
workers/front-door/   # Edge Worker that routes subpath deployments

scripts/              # TypeScript tooling, run with tsx
├── sync/             # Pull projects, about stats, languages, and the MCP card from GitHub
├── load/             # Materialize the GitHub Activity snapshot from Workers KV
├── emit/             # Generate site routes and agent discovery documents
├── verify/           # Build, route, deploy-contract, and endpoint verifiers
├── deploy/           # Cache purge and bare-mount redirect sync (Cloudflare SDK)
├── generate/         # Favicon generation
└── lib/              # Shared GitHub, Cloudflare, and process helpers

tests/                # node:test suites run with tsx (pnpm test:heatmap, test:favicons, ...)
.github/workflows/    # CI, deploy, and scheduled content sync
```

## Getting Started

### Prerequisites

- Node.js 24+
- pnpm 11+

### Installation

```bash
# Clone the repository
git clone https://github.com/dytsou/site.git

# Navigate to the project directory
cd site

# Install dependencies
pnpm install
```

### Development

```bash
# Start dev server (runs route/agent emit scripts first)
pnpm dev

# Production build (syncs repository metadata, loads the activity snapshot when configured, then builds)
pnpm build

# Preview production build
pnpm preview

# Type check
pnpm typecheck

# Lint and format
pnpm lint
pnpm format
```

### GitHub Content Sync

Build and `pnpm sync` pull live project metadata, about stats, and language data from the GitHub API into generated TypeScript files. Recent GitHub Activity is different: `pnpm sync:github-activity` validates the current feed and stores its last-success snapshot as base64-encoded JSON in the Workers KV namespace named `site-recent-github-activity` (set `GITHUB_ACTIVITY_KV_NAMESPACE` to override the name). A configured `pnpm build` materializes that snapshot into the static data module before Astro builds; local and pull-request builds may use the checked-in activity data when Cloudflare KV is not configured, while main and manual deployment builds require a valid snapshot.

For local work without API access:

```bash
pnpm sync:projects:offline
pnpm sync:about-stats:offline
pnpm sync:about-languages:offline
pnpm sync:github-activity:offline
```

Set `GITHUB_TOKEN` for authenticated API requests (higher rate limits). The hourly `Sync GitHub Activity` workflow stores a successful snapshot (or retains the previous valid snapshot when GitHub is unavailable), builds `dist` from that snapshot, and hands the artifact to the existing Pages deployment workflow. It does not create a data-only pull request. The scheduled job and main/manual deployment builds require `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; the token must have Workers KV Storage edit access to the namespace.

### Deploy

CI on `main` builds the site and uploads `dist`. A follow-up workflow deploys to Cloudflare Pages. Manual deploy:

```bash
pnpm deploy
```

## License

This project is open source and available under the [MIT License](LICENSE).
