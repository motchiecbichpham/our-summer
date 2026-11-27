# Client Demo Deploy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put Our Summer on a public HTTPS URL for a client demo at $0/month.

**Architecture:** One Render free web service runs the Express server, which also serves the built Vite client, so the browser sees one origin (the client calls relative `/api/...` and the session cookie is `sameSite: 'lax'`, so a split client/API host would break both). The database is a Neon free Postgres. Migrations and seeds run once from the laptop against Neon. A Cloudflare quick tunnel from the laptop is the zero-setup fallback.

**Tech Stack:** Node 22, Express 5, Vite, PostgreSQL (Neon), Render (free web service), cloudflared.

**Spec:** this request ("deploy this app in the cheapest way to demo for client"); no separate spec.

## Cost

| Piece | Choice | Cost | Limit that matters for a demo |
|---|---|---|---|
| App | Render free web service | $0 | Sleeps after 15 min idle; first request then takes ~30–60 s. 512 MB RAM |
| Database | Neon free | $0 | 0.5 GB storage (seeds are 1.4 MB); compute suspends when idle, resumes in < 1 s |
| Coach LLM | Leave `ANTHROPIC_API_KEY` unset, or set a key with a low spend cap | $0 / a few cents | Unset: the coach gives no answer (`NO_ANSWER`), rest of the app works |
| Fallback | `cloudflared tunnel --url` from the laptop | $0 | Laptop must stay on and awake; URL changes each run |

## Global Constraints

- Node `22.x` (local is v22.23.1); set it in `engines` so Render uses it.
- `NODE_ENV=production` on the host: it turns on `secure` session cookies (`server/src/auth/sessionTokens.ts:16`).
- `TRUST_PROXY=1` on Render (one proxy hop), so `req.secure`/IPs are right behind its load balancer.
- No content changes: the deployed DB gets exactly `npm run db:migrate` + `npm run db:seed`. No demo/filler data.
- Secrets (`DATABASE_URL`, API keys) go only in Render's env settings and the local `server/.env`, never in git.
- The admin seed's password is `password` (`server/db/seeds/025_admin-user.sql`): change it before the URL is shared.
- The Device Hub design agent runs on the owner's Claude Code login (`server/src/hubAgent/`); it cannot run on Render. Don't demo "create with the design agent" on the hosted URL (it fails with the "not logged in" message); demo it only on the tunnel fallback, if at all.

## Review Focus

- Deep link reload: opening `https://<host>/experiments/mini-volcano` directly (or refreshing) must return the app, not a 404. Pinned by the SPA fallback test in Task 1.
- Unknown API path: `GET /api/nope` must still return the JSON 404, not `index.html`. Pinned in Task 1.
- Sign-in on HTTPS: the session cookie must stick behind Render's proxy. Checked in the Task 4 smoke test.
- Cold start during the demo: first load after 15 min idle is slow. Task 4 ends with the warm-up step.
- Running the seeds twice (e.g. a retry from the laptop) must not duplicate rows; the project rule already requires every SQL file be safe to run twice, so Task 3 runs them twice and checks counts.

---

### Task 1: Serve the built client from Express

**Files:**
- Create: `server/src/routes/client.ts`
- Modify: `server/src/app.ts` (mount after `extraRoutes?.(app)` and the `/api` 404, before `errorHandler`)
- Test: `server/src/routes/client.test.ts`

**Interfaces:**
- Produces: `serveClient(dir: string): express.Router` — static files from `dir`, plus a fallback that sends `dir/index.html` for any `GET` whose path doesn't start with `/api` and that accepts `text/html`.
- `createApp` mounts it only when `process.env.CLIENT_DIST` is set (dev keeps using the Vite proxy). `CLIENT_DIST` is resolved relative to the server's working directory; on Render it is `../client/dist`.

- [ ] **Step 1: Write the failing tests** in `client.test.ts`, building a tiny app the same way `errors.test.ts` does, with a temp dir holding `index.html` (`<p>app</p>`) and `assets/a.js`:
  - `GET /assets/a.js` → 200, body is the file.
  - `GET /experiments/mini-volcano` with `Accept: text/html` → 200, body contains `<p>app</p>`.
  - `GET /api/nope` → 404 JSON `{ error: ... }` from `apiNotFound` (mount `/api` 404 before `serveClient`, as `app.ts` will).
  - `GET /missing.png` with `Accept: image/png` → 404 (no HTML for asset misses).
- [ ] **Step 2: Run** `npm test --prefix server -- client.test` → FAIL (module not found).
- [ ] **Step 3: Implement** `serveClient` with `express.static(dir, { index: false })` and a `router.get(/^\/(?!api\/).*/, ...)` handler that calls `next()` unless `req.accepts('html')`, else `res.sendFile(path.join(dir, 'index.html'))`. Mount it in `createApp` behind `CLIENT_DIST` with `path.resolve(process.env.CLIENT_DIST)`.
- [ ] **Step 4: Run** `npm test --prefix server -- client.test` → PASS; then `npm test` → all pass.
- [ ] **Step 5: Commit** `git commit -m "Serve the built client from the server when CLIENT_DIST is set"`

### Task 2: Production build and start, verified locally

**Files:**
- Modify: `package.json` (root): add `"engines": { "node": "22.x" }` and `"render-build"` (exact command below)
- Modify: `server/.env.example`: add `CLIENT_DIST=`, `NODE_ENV=`, `TRUST_PROXY=` with a one-line comment each
- Create: `render.yaml`
- Modify: `README.md`: a "Deploy (demo)" section linking this plan

`render.yaml` values:

```yaml
services:
  - type: web
    name: our-summer
    runtime: node
    plan: free
    region: frankfurt
    buildCommand: npm run render-build
    startCommand: npm run start:server
    healthCheckPath: /api/health
    envVars:
      - { key: NODE_ENV, value: production }
      - { key: TRUST_PROXY, value: "1" }
      - { key: CLIENT_DIST, value: ../client/dist }
      - { key: NODE_VERSION, value: "22" }
      - { key: DATABASE_URL, sync: false }
      - { key: COACH_LLM_PROVIDER, value: anthropic }
      - { key: ANTHROPIC_API_KEY, sync: false }
```

(`region: frankfurt` matches the Neon database in `eu-central-1` and is close to a France-based client.) Render applies `NODE_ENV=production` at build time too, which makes npm skip devDependencies, and `tsc`/`vite` are dev deps. So `render-build` must be `npm ci --include=dev --prefix client && npm ci --include=dev --prefix server && npm run build`, not `install:all`.

- [ ] **Step 1:** `npm run render-build` → client `dist/` and `server/dist/` built, exit 0.
- [ ] **Step 2:** `cd server && NODE_ENV=production CLIENT_DIST=../client/dist node dist/index.js` with the local DB → `Server listening on :3001`.
- [ ] **Step 3:** Open `http://localhost:3001/`, reload on `/experiments/mini-volcano`, check `/api/health` → `{"status":"ok"}`. (Sign-in won't stick on plain http with `secure` cookies; that is expected locally and checked on HTTPS in Task 4.)
- [ ] **Step 4: Commit** `git commit -m "Add a Render blueprint and production build script for the demo deploy"` and push `master` to `origin`.

### Task 3: Provision the Neon database (manual)

- [ ] **Step 1:** Create a Neon free project, region `aws-eu-central-1` (Frankfurt), Postgres 17. Copy the **pooled** connection string (`...-pooler...?sslmode=require`).
- [ ] **Step 2:** From the laptop: `DATABASE_URL='<neon url>' npm run db:migrate` → each file logs `ran migrations/...`, ends without error (the `unaccent` extension in `002_unaccent.sql` is supported on Neon).
- [ ] **Step 3:** `DATABASE_URL='<neon url>' npm run db:seed`, then run it a second time → both succeed.
- [ ] **Step 4:** `psql '<neon url>' -c "select count(*) from experiment; select count(*) from hub_device;"` → 4 experiments, and the same `hub_device` count as the local DB after both seed runs.

### Task 4: Create the Render service, smoke test, warm up (manual)

- [ ] **Step 1:** Render dashboard → New → Blueprint → the `our-summer` GitHub repo → it reads `render.yaml`. Enter `DATABASE_URL` (Neon pooled URL) and, optionally, `ANTHROPIC_API_KEY` (a key with a monthly spend limit set in the Anthropic console).
- [ ] **Step 2:** Wait for the deploy; `curl https://our-summer.onrender.com/api/health` → `{"status":"ok"}`.
- [ ] **Step 3: Smoke test in a browser on the HTTPS URL:** Home loads; reload a deep link; switch EN/FR/VI; open each of the 4 experiments and its lab bench; open the Device Hub and one object's views; sign up a test account, sign out, sign in (cookie sticks); sign in as `admin@gmail.com` / `password`.
- [ ] **Step 4:** As admin, change the password in Profile to a new one kept in the password manager. Delete the test account from Profile.
- [ ] **Step 5: Demo day:** open the URL 2 minutes before the call to wake the service (or set a free uptime ping, e.g. UptimeRobot every 10 min on `/api/health`, for the demo window only, then remove it).

### Fallback: laptop + Cloudflare quick tunnel (no accounts needed)

Use if Render is down, or to demo the Device Hub design agent.

```bash
docker start our-summer-db
npm run build
cd server && CLIENT_DIST=../client/dist TRUST_PROXY=1 NODE_ENV=production node dist/index.js
# other terminal
brew install cloudflared && cloudflared tunnel --url http://localhost:3001
```

Share the printed `https://<random>.trycloudflare.com` URL. Keep the laptop plugged in and awake (`caffeinate -d`). Change the local admin password first if the client will see the admin screens.
