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

## Deploy (demo)

One Render free web service (`render.yaml`) serves the API and the built client; the database is Neon free Postgres. Steps, limits and the Cloudflare tunnel fallback: [docs/superpowers/plans/2026-11-27-demo-deploy.md](docs/superpowers/plans/2026-11-27-demo-deploy.md).
