# AI Failure Audit

This log records AI-generated errors that were reproduced and corrected. Each item includes the prompt context, the faulty output, the cause, and the verified correction.

## AI-001 — External font request caused browser console errors

- **Date:** 2026-12-27
- **Prompt:** Build the Homework 1 social feed interface and verify it in a browser.
- **Incorrect AI code:** `homework-1/web/src/styles.css` imported DM Sans and Manrope from `fonts.googleapis.com`. In the restricted test browser, the request failed with `net::ERR_NETWORK_ACCESS_DENIED` and violated the no-console-error requirement.
- **Root cause:** The generated UI depended on a third-party network resource without checking whether the runtime environment could reach it.
- **Maintainer correction:** Removed the remote `@import` and kept the system sans-serif fallback. Playwright's console check and the WCAG audit now pass. Correction commit: `29bbf6b`.

## AI-002 — Unscoped E2E assertion matched multiple draft labels

- **Date:** 2026-12-27
- **Prompt:** Add a Playwright flow check for creating a local draft.
- **Incorrect AI code:** The test queried `page.getByText('Bản nháp cục bộ')`, which matched the status badge, the card category, and the sidebar status at once.
- **Root cause:** The assertion did not scope the expected category to the newly created post card.
- **Maintainer correction:** Stored the matching article locator as `draftCard` and asserted its `.post-category` text. The full Playwright suite passes (3 tests). Correction commit: `29bbf6b`.

## AI-003 — axe-core Playwright audit used a page without an explicit context

- **Date:** 2026-12-27
- **Prompt:** Implement and test the Homework 2 route audit with an accessibility tree and WCAG 2.2 AA checks.
- **Incorrect AI code:** The first implementation created a `Page` with `browser.newPage()` and passed it to `AxeBuilder`; axe-core Playwright rejected the audit with “Please use browser.newContext().”
- **Root cause:** The generated code skipped the explicit browser context required by the installed axe-core Playwright version.
- **Maintainer correction:** Create a `BrowserContext`, then create the page with `context.newPage()`. The focused audit test now finds the expected `button-name` violation and the suite passes.

## AI-004 — Playwright web server did not shut down after HW3 E2E tests

- **Date:** 2026-12-27
- **Prompt:** Add an isolated Playwright E2E configuration for the Homework 3 dashboard.
- **Incorrect AI code:** The initial config launched the Vite server through `npm run dev:3` as Playwright's `webServer`. Tests passed, but the command remained alive because the Windows npm child process was not fully closed.
- **Root cause:** The generated test config delegated process startup to a nested npm script instead of using Vite's server lifecycle directly.
- **Maintainer correction:** Start the Vite server in a Playwright global setup through the Vite API and return a teardown callback. The combined HW1/HW3 E2E command now exits successfully with all five tests passing.

## AI-005 — Gemini Interactions output used a non-existent typed convenience field

- **Date:** 2026-12-27
- **Prompt:** Implement the Bonus A3 read-only PR reviewer with the `@google/genai` Interactions API.
- **Incorrect AI code:** Read `interaction.output_text` from the SDK response.
- **Root cause:** The installed SDK type exposes generated content through `interaction.outputs`; the documentation convenience name was not part of the installed TypeScript response type.
- **Maintainer correction:** Filter text blocks from `interaction.outputs` and join their `text` values. Workspace typecheck and build pass.

## AI-006 — Browser event timing option exceeded the TypeScript DOM interface

- **Date:** 2026-12-27
- **Prompt:** Collect preview event latency alongside LCP and CLS for Bonus A3.
- **Incorrect AI code:** Passed `durationThreshold` directly to `PerformanceObserver.observe()` using the installed `PerformanceObserverInit` type.
- **Root cause:** The browser option is supported by Chromium but is absent from the project's TypeScript DOM declaration.
- **Maintainer correction:** Use a narrow local intersection type for the Chromium-specific option and compute a bounded event-timing sample. Typecheck, lint, and build pass.

## AI-007 — Secret scanner treated environment references as embedded credentials

- **Date:** 2026-12-27
- **Prompt:** Run the repository secret scan before final delivery.
- **Incorrect AI code:** The cloud-credential regex matched source expressions such as `process.env.GEMINI_API_KEY` and `env.CLOUDINARY_API_SECRET` as if their variable names were secret values.
- **Root cause:** The generated pattern accepted long identifier expressions instead of requiring a literal assignment value and excluding environment references.
- **Maintainer correction:** Limit the pattern to quoted or bare literal values and exclude `process.env`, `import.meta.env`, and `env.` references. Add a regression test. The scan now checks 120 files, confirms `.env` is ignored, and reports zero findings.
