# Task Decomposition — UIT S3T Lab 6

> Track progress here. Check an item only after its implementation is complete and its acceptance criteria have been verified. Keep one dedicated commit for each main homework and each bonus homework.

## Workflow and Git conventions

- Work in this order: foundation → HW1 → HW2 → HW3 → Bonus A1 → A2 → A3 → A4.
- HW4, HW5, and HW6 are code contracts for HW1, HW2, and HW3. Keep their folders for slide-by-slide reference; put runtime implementations in the corresponding main homework.
- Before each homework, review its tasks and acceptance criteria. After completion, run relevant checks, update this file and `AI_FAILURE_AUDIT.md` if a verified AI failure occurred, then create a dedicated commit.
- Suggested commits: `chore: add task decomposition and starter scaffold`, `feat(hw1): ...`, `feat(hw2): ...`, `feat(hw3): ...`, and `feat(bonus-a1): ...` through `feat(bonus-a4): ...`.
- Never commit secrets, a real `.env` file, legacy Heroku URLs, GridFS legacy libraries, or changes from the MCP mutating tool without explicit approval.

## 0. Repository foundation and working agreements

- [x] Create the `uits3t-lab6-full` monorepo and workspaces for HW1 web/API, HW2 MCP, and HW3 web.
- [x] Add the overview README, `.gitignore`, `.env.example`, `AGENTS.md`, and an `AI_FAILURE_AUDIT.md` template.
- [x] Create skeleton folders for HW1–HW6 and Bonus A1–A4.
- [x] Build starter interfaces for HW1 and HW3 and label their content as illustrative data.
- [x] Verify dependency installation, build, and typecheck for both web workspaces.
- [x] Review package scripts, lockfile, and CI configuration; database commands still require a configured PostgreSQL URL.
- [x] Create the foundation commit containing the repository scaffold and task decomposition (`2ff2218`).
- [x] Push the foundation commit to the configured Git remote.

## 1. Homework 1 — Media Social Platform

### Frontend — `homework-1/web`

- [x] Standardize React 19 `createRoot`, TypeScript strict mode, and linting; the browser check reports no page console warnings/errors.
- [x] Complete the Stories carousel with semantic controls, keyboard support, and ARIA states.
- [x] Add Zod schemas for user inputs, API payloads, and post data received from the API.
- [x] Build a native `FormData` upload form with validation, upload progress, and error handling.
- [x] Add optimistic post insertion and rollback when a request fails.
- [x] Build feed cards with `<article key={post._id}>`, `<time>`, lazy-loaded images, alt text, and accessible button states.
- [x] Integrate Firebase modular SDK v10+ and Bearer tokens for mutation requests.
- [x] Integrate Pusher delta sync; deduplicate events and clean up subscriptions on unmount.
- [x] Make primary flows responsive and pass automated WCAG 2.2 AA rules on the feed.

### Backend — `homework-1/api`

- [x] Set up an Express 5 app with async error handling, configuration validation, and a health endpoint.
- [x] Connect Mongoose 8; create a Post schema with `timestamps: true` and index `{ createdAt: -1 }`.
- [x] Add Firebase Bearer middleware; every unauthenticated mutation returns HTTP 401.
- [x] Create `POST /api/v2/media/sign` with a Cloudinary provider adapter.
- [x] Keep signatures short-lived; use folder `evidence-feed` and TTL 3600 seconds.
- [x] Create post routes, input schemas, response validation, and basic input limits.
- [x] Upload media directly from the browser to Cloudinary with `FormData` instead of proxying file bytes through the API.
- [x] Publish Pusher delta events after a post is successfully stored; keep a stored post successful if realtime delivery is temporarily unavailable.

### Verification and delivery

- [x] Add unit/API tests for unauthenticated mutation rejection, input validation, database-unavailable behavior, timestamps, and the feed index.
- [ ] Verify an authenticated post creation and Cloudinary upload against configured Firebase, MongoDB, Cloudinary, and Pusher services.
- [x] Add Playwright E2E coverage for post creation, upload configuration state, feed rendering, and story accessibility states.
- [x] Update the HW4 contract/README with the Cloudinary adapter and canonical HW1 route relationship.
- [x] Run relevant checks, update the audit, and create the dedicated `feat(hw1): ...` commit.

## 2. Homework 2 — Custom Web-Dev MCP Server & QA Agent

- [x] Select and pin a compatible MCP SDK version; define typed Zod input schemas.
- [x] Set up the MCP server entry point and stdio transport; keep diagnostics off stdout.
- [x] Implement `scan_env_secrets`: read-only source/config/`.env` scan that redacts values and reports `.env` ignore coverage.
- [x] Implement `audit_wcag_route`: open a route with Playwright, capture its accessibility tree, run axe WCAG 2.2 AA checks, and return both `content` and `structuredContent`.
- [x] Set `readOnlyHint: true` for both read-only tools.
- [x] Implement `propose_a11y_patch`: produce a unified diff and never write or apply it.
- [x] Configure `toolApproval: { propose_a11y_patch: 'user-approval' }` and verify the tool pauses without approval.
- [x] Configure the ToolLoopAgent with `stopWhen: isStepCount(15)`.
- [x] Add AGENTS governance instructions covering scope, tool permissions, and patch review.
- [x] Add unit/integration tests for secret redaction, path boundaries, accessibility output, tool permissions, approval gates, and loop limits.
- [x] Sync the HW5 contract and create a dedicated `feat(hw2): ...` commit.

## 3. Homework 3 — Man Dan FC Tracker, CI/CD & Observability

### Application and data

- [x] Confirm that no verified match/league feed is configured; label standings, results, and fan notes as sample data.
- [x] Complete the consecutive-loss streak counter, including draw/win transitions and missing data.
- [x] Calculate second-from-bottom position, safety gap, and table deltas from a defined data model.
- [x] Complete sample fan stories, loading/empty/error states, and semantic accessibility.
- [x] Document that live sync cannot be enabled until a verified data source is selected; do not present demo numbers as verified facts.

### Observability, quality gates, and delivery

- [x] Install `@sentry/react`, initialize its DSN from environment config, and set `browserTracingIntegration()` and propagation targets.
- [x] Record Core Web Vitals LCP, INP, and CLS with `Sentry.setMeasurement`.
- [x] Write unit regression tests for streak edge cases and ranking calculations.
- [x] Write headless Playwright E2E tests for the dashboard and its main states.
- [x] Complete `.github/workflows/ci.yml`: Node 20, npm ci, typecheck, lint, Vitest, browser installation, and both Playwright suites.
- [x] Run a Lighthouse accessibility audit and reach a score of at least 95; local sample dashboard scored 100/100.
- [x] Complete the run README, root `.env.example`, and Sentry setup instructions.
- [x] Update the HW6 contract and create a dedicated `feat(hw3): ...` commit.

## 4. Bonus A1 — Optimistic UI, Idempotency & Offline Queue

- [x] Generate a `clientRequestId` with `crypto.randomUUID()` for every post creation operation.
- [x] Use React 19 `useOptimistic`; match requests and Pusher events by ID to remove duplicates.
- [x] Add a unique Mongoose index for `clientRequestId` and safely handle duplicate races.
- [x] Return HTTP 200 with the previously stored result when a duplicate request is received.
- [x] Store network-failed requests in IndexedDB and show a `PENDING SYNC` state.
- [x] Flush the queue on the `window` `online` event, limit retries, and remove successful items.
- [x] Test duplicate requests, out-of-order event delivery, offline/online transitions, and retry failures.
- [x] Update the Bonus A1 README and create a dedicated `feat(bonus-a1): ...` commit.

## 5. Bonus A2 — Dual-Database Polyglot Bridge

- [x] Define data ownership and ID mapping between PostgreSQL and MongoDB.
- [x] Create a PostgreSQL Prisma schema for `users`, `roles`, and `user_roles` with foreign keys and indexes.
- [x] Create an append-only `audit_logs` table and composite index `(target_id, action_timestamp)`.
- [x] Keep MongoDB for post feeds and preserve required indexes and idempotency.
- [x] Create a Change Stream listener using `fullDocument` and publish changes to Pusher.
- [x] Persist resume tokens, reconnect safely, suppress duplicate events, and shut down cleanly.
- [x] If Redis is enabled, use atomic `INCR`/`EXPIRE` to rate-limit `/api/v2/media/sign`.
- [x] Add tests for audit migration constraints, feed propagation, and rate limiting when enabled.
- [x] Document migration/runbook steps and create a dedicated `feat(bonus-a2): ...` commit.

## 6. Bonus A3 — Streamable HTTP MCP PR Reviewer

- [x] Add a stateless `POST /mcp` transport and validate `Origin`; return 403 for disallowed origins.
- [x] Validate `MCP-Protocol-Version` and parse MCP methods/payloads correctly.
- [x] Create a preview audit workflow with minimal permissions.
- [x] Run a Playwright accessibility snapshot and collect LCP, event latency, and CLS from the preview.
- [x] Integrate `@google/genai` Interactions and snake_case MCP tool names; read the model key from GitHub Actions secrets.
- [x] Post a Markdown review table to the PR with least-privilege permissions; the bot cannot merge or write source.
- [x] Skip fork pull requests so repository secrets are not exposed.
- [x] Document the workflow and create a dedicated `feat(bonus-a3): ...` commit.

## 7. Bonus A4 — Security, Magic-Byte Sniffing & INP Hardening

- [x] Validate JPEG/PNG magic bytes from upload buffers and compare them with declared media types.
- [x] Test valid JPEG/PNG signatures, spoofed MIME types, short buffers, and unsupported formats.
- [x] Add CSP, production HSTS preload, `X-Content-Type-Options: nosniff`, and environment-specific CORS allowlists.
- [x] Batch available high-frequency upload-progress updates with `requestAnimationFrame` and `startTransition`.
- [x] Ensure visible interactive targets are at least 44×44 CSS pixels and focus-visible is clear; run axe contrast checks.
- [x] Check keyboard and primary-route accessibility with Playwright and axe.
- [x] Re-evaluate upload security and browser performance sampling; document limits and results.
- [x] Update documentation and create a dedicated `feat(bonus-a4): ...` commit.

## 8. Repository completion

- [x] Run all lint, typecheck, unit, integration-contract, E2E, and production build checks.
- [x] Check secret scanning, legacy URLs, dependency tree, and final Git diff; record six upstream transitive advisories in the overview README.
- [x] Update the overview README with per-homework commands, architecture, and data limitations.
- [x] Verify that every recorded AI failure in `AI_FAILURE_AUDIT.md` has all four required fields.
- [x] Push homework commits to the remote and record handoff branch `main` at `https://github.com/tanhung1004/Lab06_Hw`.
