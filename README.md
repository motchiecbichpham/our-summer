# Our Summer

**Hands-on science and tech for students aged 11–15, right in the browser.** Students run kitchen chemistry experiments on a virtual 3D lab bench, explore real electronic parts in 3D, and get help from an AI coach that knows when to speak up and when to stay quiet. The app is in English, French and Vietnamese.

![The Chemistry Lab: a grid of kitchen experiments with search and filters](docs/images/readme/lab-list.jpg)

## Highlights

- **A virtual lab bench in 3D.** Students pick substances and tools from a shelf, add real amounts in the order they choose, and watch the reaction play. They can get it wrong: a wrong mix turns the container red, and they fix it by emptying and rinsing it, like in a real kitchen. Unsafe moves are refused with a warning that teaches the safety rule.
- **Pin, an AI coach.** Client-side rules decide *when* to step in (the student is stuck, repeats a mistake, or makes real progress). Claude writes *what* to say, in the student's language, from facts the server provides. It guides; it never gives the answer away.
- **A Device Hub of real parts:** 54 electronic components (Arduino Uno, ESP32, Raspberry Pi, sensors…) plus the chemistry lab's ingredients and equipment, each modelled in 3D and viewable from every side. The six still views are drawn as SVG on the server from the same model data.
- **Summer Stars and a toy box.** Finishing a lab earns stars, stars add up to levels, and each level wakes a toy. It rewards getting better rather than grinding, and never takes stars away. There are no leaderboards and no streaks.
- **Three languages, field by field.** Interface text and content come in EN, FR and VI, with English as the fallback for any field that isn't translated yet.
- **Light and dark themes** from a single set of design tokens.

## Screenshots

| | |
|---|---|
| ![The lab bench for the mini volcano, with the shelf, the steps and Pin the coach](docs/images/readme/lab-bench.jpg) | ![The elephant toothpaste experiment page](docs/images/readme/experiment.jpg) |
| **Lab bench:** the shelf, the goal, the steps and Pin, the coach | **Experiment page:** what you need, safety notes and a link to the virtual lab |
| ![The Device Hub grid of IoT components](docs/images/readme/device-hub.jpg) | ![An Arduino Uno shown in 3D with view controls](docs/images/readme/device.jpg) |
| **Device Hub:** 54 electronic parts, each modelled in 3D | **Device view:** spin or jump to any of the six sides |
| ![The Achievements page with levels and the toy box](docs/images/readme/achievements.jpg) | ![The Device Hub in dark mode](docs/images/readme/device-hub-dark.jpg) |
| **Achievements:** Summer Stars, levels and the toy box | **Dark mode** |

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 19, React Router 7, Vite, TypeScript, three.js (loaded as a lazy chunk), plain CSS with BEM and design tokens |
| Server | Node 22, Express 5, TypeScript (`nodenext`) |
| Database | PostgreSQL: SQL migrations and seeds that are safe to run twice, `jsonb` translation maps |
| AI | Claude via the Anthropic SDK for the coach (OpenAI provider supported); Claude Agent SDK for an in-app 3D design agent |
| Testing | Vitest: 78 test files, with server integration tests on a real Postgres |
| Deploy | Render (blueprint), Neon Postgres; `master` → production, `develop` → staging |

## Engineering notes

- **One source of truth, checked on both sides.** The lab and board rules run on the client (for instant feedback) and on the server (as the authority). Contract tests run both on shared fixtures to prove they agree. The API types are mirrored on the client and checked by the TypeScript compiler.
- **Content rules the database can't enforce** (slugs inside `jsonb`, translated text lengths, practice facts) are validated in code, and a test runs them against the real seed data.
- **Clear layers:** client → `/api` → routes → db, never the reverse. Requests are validated at the route boundary, every query is parameterized, and a single JSON error handler means route handlers don't need try/catch.
- **Lean main bundle:** all three.js code lives in one folder that is only loaded when a 3D view opens.
- **Spec-first workflow:** each feature has a written spec in [`docs/specs/`](docs/specs/) (goals, anti-goals, decisions) before it is built.

## Run it locally

1. Install PostgreSQL and create a database: `createdb our_summer`
2. `cp server/.env.example server/.env` and set `DATABASE_URL`
3. `npm run install:all`
4. `npm run db:migrate && npm run db:seed`
5. Start the API (port 3001) with `npm run dev:server` and the client (port 5173) with `npm run dev:client`

Run the tests with `npm test`. Server integration tests need `TEST_DATABASE_URL` set in `server/.env`, pointing to a database whose name ends in `_test`.

## Build

- `npm run build` type-checks and builds the client and the server
- `npm run start:server` runs the compiled server from `server/dist`

## Deploy

| Environment | Branch | Render service | Database |
|---|---|---|---|
| Production | `master` | `our-summer` | Neon branch `main` |
| Staging | `develop` | `our-summer-staging` | Neon branch `staging` |

Both services are defined in `render.yaml` and redeploy automatically on push. The workflow: feature branches open PRs into `develop`, changes are checked on staging, then `develop` is merged into `master` to release. Hotfixes branch from `master` and are merged back into `develop` too.

Each environment has its own `DATABASE_URL` (set in Render, never in git). Run migrations and seeds against the matching database: `DATABASE_URL='<staging url>' npm run db:migrate && DATABASE_URL='<staging url>' npm run db:seed`.

One free Render web service per environment serves both the API and the built client. Steps, limits and the Cloudflare tunnel fallback are in [docs/superpowers/plans/2026-11-27-demo-deploy.md](docs/superpowers/plans/2026-11-27-demo-deploy.md).
