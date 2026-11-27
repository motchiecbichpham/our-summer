# Our Summer

TypeScript: React (Vite) client + Node/Express API + PostgreSQL.

## Setup

1. Install PostgreSQL and create a database: `createdb our_summer`
2. `cp server/.env.example server/.env` and set `DATABASE_URL`
3. `npm run install:all`

## Run

- API (port 3001): `npm run dev:server`
- Client (port 5173): `npm run dev:client`

## Build

- `npm run build` (type-checks and builds client and server)
- `npm run start:server` (runs compiled server from `server/dist`)

## Deploy

| Environment | Branch | Render service | Database |
|---|---|---|---|
| Production | `master` | `our-summer` | Neon branch `main` |
| Staging | `develop` | `our-summer-staging` | Neon branch `staging` |

Both services are in `render.yaml` and auto-deploy on push. Workflow: feature branches open PRs into `develop`; check the change on staging; then merge `develop` into `master` to release. Hotfixes branch from `master` and are merged back into `develop` too.

Each environment has its own `DATABASE_URL` (set in Render, never in git). Run migrations and seeds against the matching database before or right after the deploy: `DATABASE_URL='<staging url>' npm run db:migrate && DATABASE_URL='<staging url>' npm run db:seed`.

One Render free web service per environment serves the API and the built client. Steps, limits and the Cloudflare tunnel fallback: [docs/superpowers/plans/2026-11-27-demo-deploy.md](docs/superpowers/plans/2026-11-27-demo-deploy.md).
