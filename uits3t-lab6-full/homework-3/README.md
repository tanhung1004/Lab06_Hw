# Homework 3 — Man Dan FC Tracker, CI/CD, and Observability

## Data contract and current demo state

The repository has no verified match or league API configured, so the dashboard uses clearly labeled illustrative standings, form, and fan notes. It does not present these numbers as live club results. `src/lib/league.ts` owns the pure ranking calculations and can accept a verified source later.

The tracker calculates the consecutive loss run from chronological results, ranks teams by points and then goal difference, derives rank movement from the previous rank, identifies the second-from-bottom position, and calculates the gap to the safety line.

## Local setup

Use the root `.env.example` and copy it to the monorepo root `.env`. Set `VITE_HW3_SENTRY_DSN` only after creating a Sentry project. The dashboard works without Sentry; no external API key is required for the sample data.

```powershell
npm.cmd install
npm.cmd run dev:3
```

Open `http://localhost:5174`.

## Verification

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run test:e2e
npm.cmd run build
```

The unit suite covers streak resets, missing data, sorting, table deltas, safety gaps, and second-from-bottom logic. The Homework 3 Playwright suite checks the dashboard states and axe-core WCAG 2.2 AA rules.

Sentry initializes only when a DSN is configured. Browser tracing and Core Web Vitals measurements (LCP, INP, CLS) are sent from the browser. `homework-6/` contains the slide-facing CI/observability contract; the active GitHub Actions workflow is `.github/workflows/ci.yml`.

The local sample dashboard scored 100/100 in Lighthouse Accessibility on 2026-12-27. This is a local demo audit, not a production traffic measurement.
