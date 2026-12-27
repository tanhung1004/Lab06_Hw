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
