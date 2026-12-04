# OpenCode Go Models Leaderboard

An Artificial Analysis-style benchmark dashboard for the 31 models included in OpenCode Go / Go Plus. It cross-references AA Intelligence Index scores, output speed, task time, output tokens, and OpenCode request quotas.

This is a component-first SvelteKit port of the original single-file `opencode-go.html` app. The original file is kept in the repository as a data/reference source.

## Stack

- SvelteKit 3 + Svelte 5 (runes)
- TypeScript
- IBM Plex Mono (display/data) and Inter (prose), bundled via Fontsource
- Hand-built SVG charts (no chart library)

## Project structure

```text
src/
  app.css                     global design tokens + shared styles
  lib/
    data/
      providers.ts            provider palette
      models.ts               31 OpenCode Go models + default efforts
      benchmarks.ts           35 AA configurations + enrichment/peak maps
    metrics.ts                quotas, speeds, formatting, axis ticks
    types.ts                  shared domain + chart types
    state/
      dashboard.svelte.ts     reactive dashboard state + filtering
      tooltip.svelte.ts       tooltip state + tooltip content builders
    components/
      Header.svelte
      ControlsBar.svelte
      OverviewSection.svelte  KPI cards + self-hosted trio
      ScatterSection.svelte   scatter controls + legend
      ScatterChart.svelte     Pareto scatter geometry/rendering
      IntelligenceSection.svelte
      PerformanceSection.svelte  tabbed speed / time / tokens card
      QuotasSection.svelte
      ComparisonTableSection.svelte
      ColumnChart.svelte      shared vertical bar chart renderer
      ChartCard.svelte        chart/section shell
      Tooltip.svelte
      ...                     small primitives (Badge, KpiCard, etc.)
  routes/
    +layout.svelte
    +page.svelte              composes the sections
```

## Development

```sh
pnpm install
pnpm dev
```

Type-check and production build:

```sh
pnpm check
pnpm build
```

## GitHub Pages deployment

The site is fully static — all model/benchmark data is bundled at build time, so it
runs on GitHub Pages with no server. Pushing to `master` runs
`.github/workflows/deploy.yml`, which builds and publishes the site; enable
**Pages → Source: GitHub Actions** in repository settings once.

The adapter writes the deployable site to `build/`. The base path is derived from
`GITHUB_REPOSITORY` automatically: project pages are served from `/<repo>`, while
`owner.github.io` is served from the root. Override it locally with
`BASE_PATH=/<repo> pnpm build` to reproduce a project-page build.

## Theme

The interface is built dark-first from the OpenCode design system and still defaults to the operating system's light/dark setting. The **Auto / Light / Dark** control in the header overrides it; explicit choices persist in `localStorage` under `oc-theme`, and **Auto** resumes following the system (including live changes).

## Data notes

- OpenCode models and AA benchmark configs are loaded from the newest dated file in `/data/snapshot/<date>.json` (served from `static/data/snapshot/`) (unlimited quotas are stored as `null` and revived as `Infinity`).
- Model quotas and dollar caps come from OpenCode Console screenshots (2026-12-04).
- AA scores, task times, and Answer/Reasoning token splits come from Artificial Analysis charts.
- Output speed is computed as `(Output Tokens × 1000) / (Minutes × 60)`.
- In OpenCode Go mode, the three self-hosted models use 0.5× tok/s and 2× task time.
- AA-level quotas are anchored to each model's default-effort listing and scaled by inverse total output tokens.
- Provider logos in `static/provider-icons/` are vendored from [Lobe Icons](https://github.com/lobehub/lobe-icons) (MIT; see `LICENSE.txt` there) and ship in light/dark variants so no mark disappears in either theme. Beam and Iceman have no logo in that set and keep their palette-colored fallback markers.
