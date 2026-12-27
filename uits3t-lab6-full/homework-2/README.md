# Homework 2 + Homework 5

Custom MCP server with three typed tools and a bounded Gemini QA agent. The server uses stdio; diagnostics must never be printed to stdout.

## Tools

- `scan_env_secrets`: read-only source/config scan; reports file and line only, never secret values.
- `audit_wcag_route`: opens an HTTP(S) page in headless Chromium and returns an ARIA snapshot plus unlabeled-button findings.
- `propose_a11y_patch`: returns a diff proposal and does not write files. The agent requires user approval before calling it.

## Run

Set `GEMINI_API_KEY` in the monorepo root `.env` to use the agent. The MCP server and static audit tools do not need an AI key.

```powershell
npm.cmd run dev:2
```

Connect an MCP host to `npm.cmd run dev:2` using stdio. Playwright's Chromium browser must be installed before running `audit_wcag_route`.
