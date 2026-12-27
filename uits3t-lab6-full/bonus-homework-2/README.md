# Bonus Homework 2 — Dual Database Polyglot Bridge

## Data ownership

- PostgreSQL is the authority for user identity mapping (`firebase_uid`), roles, role assignments, and the append-only audit ledger. MongoDB document `_id` values remain the identifiers for posts and feed content.
- `users.id` is a PostgreSQL UUID; `users.firebase_uid` uniquely maps it to Firebase Authentication. Do not copy credentials or role state into post documents.
- MongoDB owns Posts and supports the live social feed. The post schema has newest-first and unique `clientRequestId` indexes from Homework 1.

## PostgreSQL / Prisma

The schema and first migration are in `prisma/`. The migration creates normalized users, roles, and user-role tables with foreign keys and indexes. Audit rows have a composite `(target_id, action_timestamp)` index and a PostgreSQL trigger that rejects updates and deletes.

Configure `DATABASE_URL`, then run from the monorepo root:

```sh
npm run db:a2:generate
npm run db:a2:migrate
```

## MongoDB / Pusher

Set `POSTS_CHANGE_STREAMS_ENABLED=true` to run the API's MongoDB change stream publisher. MongoDB must run as a replica set (MongoDB Atlas supports this). The stream uses `fullDocument: "updateLookup"`, stores its last acknowledged resume token in `change_stream_checkpoints`, retries with bounded exponential backoff, and closes during API shutdown. When enabled, the HTTP route leaves creation broadcasts to the stream so each write has one publishing path. Without it, the existing direct Pusher publish path stays active.

## Optional Redis protection

Set `REDIS_URL` to enable atomic Lua `INCR` + `EXPIRE` limits on the authenticated media-sign route (10 requests per user per 60 seconds). If Redis is not configured, the optional limiter is disabled. If configured but unavailable, signing fails closed with HTTP 503.

PostgreSQL, MongoDB replica-set, Redis, and Pusher credentials are not required for unit tests or local UI work. Tests cover stream publication/checkpoint behavior and the Redis limit contract with fakes.
