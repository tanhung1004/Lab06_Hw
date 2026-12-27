# Bonus Homework 1 — Optimistic UI, Idempotency, and Offline Queue

This bonus extends Homework 1's evidence feed with client-generated request IDs, duplicate-safe persistence, and a browser queue for network failures.

## Behavior

- The web client creates a `crypto.randomUUID()` for each post and renders the post optimistically with React 19 `useOptimistic`.
- Pusher events and HTTP responses are merged by MongoDB `_id` or `clientRequestId`, so an event arriving before its POST response does not create a second feed card.
- The API requires `clientRequestId` and enforces a unique MongoDB index. A duplicate request returns HTTP 200 with the previously saved post and does not broadcast another creation event.
- Network-failed requests are stored in IndexedDB. The feed shows `PENDING SYNC`; the queue is processed when the browser fires `online`.
- Failed sync attempts are recorded. Automatic retries stop after five failures and the feed shows `SYNC PAUSED` for exhausted items.
- Media files can be kept in the browser queue as `File` values and retried through the existing signed-upload flow.

## Run

From the monorepo root, use the shared setup in the root README and `.env.example`, then run:

```sh
npm run dev:hw1
```

The feed can run in sample/local-draft mode without cloud credentials. Publishing and signed media uploads require the Homework 1 API, Firebase Authentication, MongoDB, and the selected media provider configuration described in the root `.env.example`.

## Verification

The root commands `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:e2e` cover this bonus along with the existing homework workspaces. Tests include IndexedDB queue persistence, offline and online transitions, retry exhaustion, and Pusher-before-HTTP response deduplication.
