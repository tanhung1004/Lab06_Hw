# Homework 6 — GitHub Actions CI and Sentry observability

Slide-facing code contract for Homework 3. The root `.github/workflows/ci.yml` is the active CI workflow. Runtime instrumentation lives in `homework-3/web/src/lib/observability.ts` and is re-exported from `src/lib/observability.ts` here.

The React app initializes Sentry only when `VITE_HW3_SENTRY_DSN` is present, enables browser tracing with restricted propagation targets, and records LCP, INP, and CLS measurements. The dashboard remains usable without an account or DSN; live event delivery requires a configured Sentry project.
