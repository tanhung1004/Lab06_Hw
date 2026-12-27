# Homework 1 — #JusticeForHimassTanVuu Media Social Platform

The app has a React 19/TypeScript frontend at `web` and an Express 5/Mongoose 8 API at `api`. `homework-4` keeps the slide code contract; the runtime implementation lives here.

## Local setup

1. From this directory, copy the root `.env.example` to `../.env` and fill in the Firebase, MongoDB, Cloudinary, and Pusher values you use.
2. Enable Firebase Anonymous Authentication for local development, or replace the starter sign-in with your chosen Firebase sign-in flow.
3. Install dependencies once from the monorepo root: `npm.cmd install`.
4. Start the API with `npm.cmd run dev:1:api` and the frontend with `npm.cmd run dev:1` from the monorepo root.
5. Open `http://localhost:5173`. The page labels its source as demo data until the API is configured.

`FIREBASE_SERVICE_ACCOUNT_JSON` is a single-line JSON service account value. Keep it only in the local `.env`; never commit it. `WEB_ORIGIN` is an explicit comma-separated CORS allowlist.

## Implemented flow

- `GET /api/v2/posts` returns the newest 50 posts.
- Authenticated `POST /api/v2/media/sign` signs only the fixed `evidence-feed` folder and a server-generated timestamp. It does not sign arbitrary client parameters.
- The browser uploads the media directly to Cloudinary using `FormData` and reports progress.
- Authenticated `POST /api/v2/posts` validates the caption/media URL, stores a post, then publishes `post-created` to the Pusher `evidence-feed` channel.
- Without local service credentials, text posts remain visibly marked as local drafts; media upload reports that service configuration is needed.

## Checks

From the monorepo root: `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run test`, and `npm.cmd run build`.

## Dependency audit note

The December 2026 npm advisory database reports two critical advisories in the MongoDB Node.js driver resolved through the required Mongoose 8 line. npm's suggested automatic fix moves to Mongoose 9, which conflicts with this assignment's Mongoose 8 contract. The implementation keeps Mongoose 8 and does not claim the dependency audit is clean; review the required major-version constraint before production deployment.
