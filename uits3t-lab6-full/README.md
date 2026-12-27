# UIT S3T Lab 6 — Full homework workspace

Monorepo cho ba capstone, ba code contract tương ứng và bốn bài bonus nâng cao. Homework 1–3 and Bonus A1–A2 have working implementations and automated checks. External cloud services are optional and stay disabled until configured.

## Quan hệ giữa các bài

| Capstone | Code contract | Bonus liên quan |
| --- | --- | --- |
| `homework-1` — media social platform | `homework-4` | A1, A2 và phần bảo mật của A4 |
| `homework-2` — MCP & QA agent | `homework-5` | A3 và phần hiệu năng giao diện AI của A4 |
| `homework-3` — streak tracker, CI, observability | `homework-6` | Phần streak feed của A2, CI của A3 và accessibility của A4 |

Code contract 4–6 được lưu ở thư mục riêng để đối chiếu đúng tên slide. Mã chạy thật sẽ được tích hợp vào homework 1–3 để không có hai bản logic dễ lệch nhau.

## Xem khung giao diện

Yêu cầu Node.js 20.19+ hoặc 22.12+.

```powershell
cd uits3t-lab6-full
npm.cmd install
npm.cmd run dev:1
```

Mở `http://localhost:5173`. Ở terminal khác, chạy `npm.cmd run dev:3` và mở `http://localhost:5174`. Trên PowerShell máy này, dùng `npm.cmd` vì script `npm.ps1` bị chặn bởi execution policy.

Run `npm.cmd run dev:1:api` in another terminal for the HW1 API. Run `npm.cmd run dev:2` for the MCP server. Root scripts cover typecheck, lint, unit tests, Playwright E2E, and production builds.

## Ghi chú hợp đồng

- HW1 yêu cầu route công khai `POST /api/v2/media/sign`; ví dụ HW4 minh họa `/sign-cloudinary`. Khi triển khai, route công khai của HW1 là chuẩn, còn signer Cloudinary là một adapter bên trong.
- Các đoạn code trong slide là blueprint cần đối chiếu với phiên bản SDK thực tế trước khi dùng.
- Không đưa khóa thật vào repo. Dùng `.env` cục bộ dựa trên `.env.example`.

## Shared local environment

Copy the root `.env.example` to a single `.env` in this monorepo. The HW1 API and HW2 agent load that file from their workspace directories, and HW1 Vite reads only `VITE_`-prefixed values from it. Keep private keys in server-only variables. Deployed frontend and backend services need their own environment settings in the deployment platform.

HW2 MCP server: `npm.cmd run dev:2`. It works without an AI key for MCP scans and route audits. Set `GEMINI_API_KEY` in the root `.env` only when using the Gemini QA agent. Install Chromium with `npx playwright install chromium` before running route audits.

## Completed capstone workspaces

- `homework-1`: signed media social feed, Firebase bearer auth, Mongoose posts, Cloudinary direct uploads, and Pusher delta sync. Live cloud-service flows still need your free-tier credentials.
- `homework-2`: three-tool MCP stdio server, WCAG 2.2 AA route audit, redacted secret scanner, and a 15-step Gemini agent with explicit patch approval. Static tools run without an AI key.
- `homework-3`: Man Dan FC losing-streak and relegation dashboard. Its sample data is illustrative because no verified league feed is configured. Sentry is optional until a DSN is added.
- `bonus-homework-1`: optimistic post creation, MongoDB idempotency, and IndexedDB retry queue.
- `bonus-homework-2`: PostgreSQL Prisma identity/RBAC and immutable audit migration, MongoDB change-stream/Pusher bridge, and optional Redis media-sign rate limit.
- `bonus-homework-3`: stateless Origin-checked Streamable HTTP MCP reviewer and least-privilege read-only PR review workflow.
- `bonus-homework-4`: JPEG/PNG byte verification, hardened API headers, batched upload progress, and accessible touch targets.

For A2, set `DATABASE_URL` before `npm.cmd run db:a2:generate` and `npm.cmd run db:a2:migrate`. MongoDB change streams require a replica-set connection and are enabled with `POSTS_CHANGE_STREAMS_ENABLED=true`. Redis rate limiting is enabled by setting `REDIS_URL`.

Run checks from this directory with `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run test:e2e`, and `npm.cmd run build`. `test:e2e` runs both the HW1 and HW3 Playwright configurations.
