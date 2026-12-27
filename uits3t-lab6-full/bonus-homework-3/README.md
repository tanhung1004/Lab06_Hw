# Bonus Homework 3 — Streamable HTTP MCP PR Reviewer

## Local MCP server

Run `npm run dev:a3` from the monorepo root. The server listens on `127.0.0.1:4040/mcp` by default and exposes two snake_case, read-only tools:

- `review_pull_request` reviews a bounded diff. It uses the Google Gen AI Interactions API when `GEMINI_API_KEY` is configured and provides a small credential-pattern scan offline.
- `audit_preview_route` runs a Playwright accessibility tree snapshot, axe WCAG 2.2 AA checks, and browser vitals on an allowlisted preview host.

Every request must include an exact allowlisted `Origin` and supported `MCP-Protocol-Version`. Missing/disallowed origins return HTTP 403. Unsupported versions and malformed JSON are rejected before MCP dispatch. The server uses a new sessionless transport for each request and binds to loopback by default.

## GitHub pull request workflow

`.github/workflows/pr-review.yml` runs on same-repository pull requests, builds the workspaces, starts a local HW1 preview, audits it, and posts a Markdown review table. The job has read access to contents and comment access to pull requests. It cannot merge or modify source. Fork pull requests skip the job so repository secrets are not exposed to fork code. Set the optional `GEMINI_API_KEY` GitHub secret for model-backed review; without it, the workflow uses the offline credential-pattern scan.

The preview audit is best-effort. It reports axe violations and LCP, event-timing latency, and CLS samples. Values are informational snapshots from the local preview, not field telemetry.
