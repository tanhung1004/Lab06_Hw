# Bonus Homework 4 — Security, File Sniffing, and INP Hardening

- `POST /api/v2/media/upload-verified-image` buffers up to 25 MB, checks JPEG/PNG magic bytes against the declared content type, and only then streams the image to Cloudinary. Videos retain Homework 1's signed direct-upload route.
- The API sends a restrictive API-only CSP, `X-Content-Type-Options: nosniff`, and production-only HSTS preload. CORS reads the comma-separated `WEB_ORIGIN` allowlist.
- The feed batches upload progress updates through `requestAnimationFrame` and React `startTransition`; it cancels pending frames on cleanup.
- Visible controls have minimum 44×44 CSS pixels and a clear `:focus-visible` outline. Playwright covers WCAG 2.2 AA and touch-target dimensions.

Checks: `npm run test`, `npm run test:e2e`, `npm run typecheck`, `npm run lint`, and `npm run build`.

Local Chromium preview sample (1280×720, one short interaction): 0 axe violations, LCP 808 ms, event-timing maximum 16 ms, and no CLS entry reported during the observation window. This is a single local sample, not production field INP telemetry.
