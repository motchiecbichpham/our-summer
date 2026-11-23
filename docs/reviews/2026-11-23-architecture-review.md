# Architecture review — 2026-11-23

Scope: whole repo at `ed40280`. Written as the review went, area by area.
Severity: **High** = likely bug or rule break with real cost; **Med** = friction that will grow; **Low** = tidy-up.

## Status (updated 2026-11-23, after the first round of fixes)

The top 5 are fixed (uncommitted at the time of writing). Tests: server 308/308, client 228/228; both packages build.

| # | Item | Status |
|---|------|--------|
| 1 | **S6** coach usage race | Done |
| 2 | **D2** Device Hub seed source | Done |
| 3 | **C1** board save queue | Partly done: queue extracted and tested; the interaction-flag reducer and the `SimulationBoard.ts` split are open |
| 4 | **C2** board rules and API types written twice | Done, lighter fix: contract tests, no `shared/` folder |
| 5 | **S1 + S3** shared helpers, JSON error handler | Done for `practice.ts`; the other routers keep their try/catch |
| | **S5** comment on `translated()` | Done (in passing, in `db/sql.ts`) |

### What's left, by priority

1. **Check the mission by hand.** `Mission.tsx` has no UI tests, so the new `BoardSync` is covered by unit tests only. Play one mission: edit, go offline and back, refresh, open a second tab (conflict), restart.
2. **X2** `docs/deploy.md`: still open, and it decides **S7** (in-process rate limits and coach memory) and the cookie / `trust proxy` settings. Do this before launch.
3. **D1** migration ledger (`schema_migrations`): open. Do it before the first migration that renames, drops or backfills.
4. **C3** one `api/http.ts` with an `ApiError`: open. The 409 handling in `api/simulation.ts` is the case that needs it most.
5. **C1 (rest)**: fold `linking`/`pulling`/`aligning`/`held`/`menu`/`tooltip`/`hold` into one `useReducer`, then split `three/SimulationBoard.ts` (1,687 lines) by concern. `Mission.tsx` is still 1,108 lines.
6. **S3 (rest)**: `auth`, `profile`, `caseStudies`, `experiments`, `deviceHub`, `devices`, `materials` still have their own try/catch with specific 500 messages, which `caseStudies.test.ts` checks. The client doesn't show these messages, so they could move to the shared handler once the tests are updated.
7. **S2** service layer (`server/src/practice/`): open. Do it when scoring or the hands-on board grows.
8. **D3** move the 3D generators to `tools/3d-objects/` with an npm script, and **D4** merge the 46 `015_hub-sim-*` files into one: open.
9. Low: **S4** (`localize()` returns `rest`), **C4** (`kitSlugs.ts` out of `three/`), **C5** (split `messages.ts`), **X1** (`loadUser` on image routes): open.

### Found while fixing

- `npm run build` was failing on `master` (unused `setView` in `MaterialsList.tsx`). Fixed by dropping the setter. The material view switcher it belonged to looks unfinished: decide whether to build it or remove `view` state too.
- The `three` chunk is 658 kB, over the 650 kB `chunkSizeWarningLimit`, so the build warns. It existed before these changes; split the chunk or raise the limit on purpose.
- `oxlint` warns in `ProfileInfoCard.tsx` (ref read during render, setState in an effect, a missing effect dependency). These were there before.
- Two slug rules: `routes/params.ts` `SLUG` (strict, for paths) and the laxer `SLUG_FILTER` in `listFilters.ts` (for `?device=`). That's intended for now, but worth aligning.
- C2's contract test lists types by hand: a new type that nobody adds there isn't checked. If that bites, move to the `shared/` folder.

## Original top priorities

1. **S6**: fix the coach usage race (small, real bug).
2. **D2**: decide the source of truth for the Device Hub seeds; the generators for `012`/`013` are commented out.
3. **C1**: pull the board save queue out of `Mission.tsx` into a tested hook.
4. **C2**: share the board rules (`factKey`/`isDone`) and API types between client and server.
5. **S1 + S3**: move shared helpers out of the case-study modules; add one JSON error handler.

## Repo shape

- Two npm packages (`client/`, `server/`) driven by a root `package.json` with `--prefix` scripts (no workspaces).
- `docs/3d-objects/` holds ~140 generator scripts (`*.mjs`, `*.sim.json`) plus `_build-seed.mjs` / `_build-lab-seed.mjs` that emit seed SQL. These are build tools, not docs.

## Findings

### Server

**S1 (Med): shared helpers live inside one feature module.** `translated()` and `escapeLike()` are exported from `server/src/db/caseStudies.ts` and imported by `devices`, `materials`, `experiments`, `simulation`, `coach`. Likewise `SLUG` lives in `routes/caseStudies.ts` and `parseLang` is re-exported through `routes/caseStudyFilters.ts`, which `practice`, `experiments`, `devices`, `authInput` import. Every feature now depends on the case-study module. Move them to `db/sql.ts` (next to `localize.ts`) and `routes/params.ts`. Same for `ContentLang`, which lives in `types/caseStudy.ts` but is app-wide.

*Status: done. `db/sql.ts`, `routes/params.ts`, `types/lang.ts`.*

**S2 (Med): there's no service layer, so "business logic" lands in `db/`.** CLAUDE.md keeps logic out of route handlers, and it went to the DB modules instead: `db/simulation.ts` owns the clock, the tick cap (`cappedSeconds`), the board conflict rule and the "done" check; `routes/simulationInput.ts` imports its `BoardInput` type from `db/`. `coach/` is the only real service. When practice grows (scoring, hands-on board), add `server/src/practice/` (service) and let `db/` stay queries + row mapping.

*Status: open.*

**S3 (Med): each handler repeats the same try/catch + result-to-status mapping.** `routes/practice.ts` has 8 handlers that each `console.error` and send a bespoke 500. Express 5 already forwards rejected promises, so one error middleware in `app.ts` plus a `sendResult(res, result)` that maps `{ kind }` to 404/409/400 would cut most of the file. Today `app.ts` has no final error handler, so an unexpected throw outside a try falls to Express's default HTML response, not JSON.

*Status: partly done. `routes/errors.ts` (JSON 500 and `/api` 404) is mounted in `app.ts`; `practice.ts` uses it. Other routers are unchanged.*

**S4 (Low): `localize()` builds `result` but returns `rest`.** It works only because `result` *is* `rest` (same object, mutated). Return `result`, or write it without the alias; as written it reads like a bug.

*Status: open.*

**S5 (Low): `translated()` builds SQL by template.** Column names and aliases are code constants, never user input, so it's safe, but it's the one place that looks like the forbidden "SQL by string concatenation". A one-line comment saying identifiers only (values always go through `$n`) would stop a future reader "fixing" or copying it wrongly.

*Status: done (comment on `translated()` in `db/sql.ts`).*

**S6 (High): coach usage stats go through a module-global, so concurrent calls swap them.** `coach/llm.ts` writes `lastCall.usage` after each LLM call and `coach/service.ts` reads it after its `await`. Two students asking at once: call B finishes, overwrites `lastCall`, and call A logs B's token counts (or `null`). Return usage from `writeCoachText` along with the text instead.

*Status: done. `writeCoachText` returns `{ draft, usage }`; a test covers overlapping calls.*

**S7 (Med, decide before deploy): rate limits and coach memory are in-process `Map`s.** `auth/rateLimit.ts` (sign-in, sign-up, coach quotas) and `coach/recent.ts` reset on every restart and don't share across instances, so with 2 instances the sign-in limit is effectively doubled and the coach "recent" ids fail half the time. Fine for one box; when you scale out or auto-restart, move them to Postgres (an `unlogged` table is enough) or Redis. Worth a line in `docs/tech-debt.md`.

*Status: open; waits on X2.*

### Database, seeds and the 3D content pipeline

**D1 (Med): there's no migration ledger; every migration reruns on every `db:migrate`.** `runSqlFiles` runs all of `migrations/*.sql` each time, each in its own transaction, so "safe to run twice" is the whole strategy. It holds up now (`add column if not exists`, `pg_constraint` guards), but it can't express "rename then drop" or any data backfill that mustn't run twice without growing `do $$ ... if exists` blocks forever. A `schema_migrations(name, ran_at)` table makes migrations run-once. Keep the run-twice rule for seeds. Also: there's no `004_*`. Harmless, but note it so nobody "fills the gap" and reorders history.

*Status: open.*

**D2 (High): the seeds for the Device Hub can't be regenerated.** `server/db/seeds/012_device-hub.sql` and `013_lab-materials.sql` say they come from `docs/3d-objects/_build-seed.mjs` / `_build-lab-seed.mjs`, using `_hub.mjs`, `_lab.mjs`, `_helpers.mjs` and others. All of those `_*.mjs` files are commented out line by line (`// //`). The per-device `015_hub-sim-*.sql` come from a different, live generator (`.claude/skills/figma-3d-object/scripts/hub-sim-backfill.mjs`). So the catalog has two pipelines, one of them dead, and the source of truth for 012/013 is now the generated SQL. Decide one way: bring the build scripts back to life (and add a check that regenerating gives the committed SQL), or delete them and say the SQL is the source.

*Status: done. The SQL is the source (header in 012/013); the `_*.mjs` files moved to `docs/3d-objects/archive/`; the 3d-object agent doc is updated.*

**D3 (Med): build code lives under `docs/` and `.claude/`.** ~140 `*.mjs` model generators plus `*.sim.json` sit in `docs/3d-objects/`, and the seed generator sits in a Claude skill folder. Product data that ships in the database depends on tooling that isn't in either package, isn't type-checked, and isn't run by `npm test`. Move it to `tools/3d-objects/` (or `server/tools/`) with an npm script; leave `docs/` for prose.

*Status: open.*

**D4 (Low): 46 one-file-per-device seeds (`015_hub-sim-*`).** Fine as generated output, but `012` + 46 × `015` + `014_hub-*` means a device's data is spread over 2–3 files. If the generator stays, one generated `015_hub-sim.sql` diff is easier to review.

*Status: open.*

### Client

**C1 (High): `Mission.tsx` (1,135 lines) mixes save/sync logic with UI.** One component holds 28 `useState`, 14 `useEffect` and a hand-written save queue (`chainRef`, `versionRef`, `dirtyRef`, `pendingSecondsRef`, offline flag, 409 conflict handling) next to menus, tooltips, drag and ghost state. That queue is the riskiest code in the client (lost time or board edits) and it can't be tested without rendering the whole mission. Pull it into a `useBoardSync(slug, initialProgress)` hook (or a plain class, like `coach.ts`) with its own tests, and fold the interaction flags (`linking`, `pulling`, `aligning`, `held`, `menu`, `tooltip`, `hold`) into one `useReducer`. `three/SimulationBoard.ts` (1,687 lines) is the same pattern on the 3D side and should split by concern (picking/drag, wires, camera, rendering).

*Status: partly done. `components/simulation/boardSync.ts` (`BoardSync`) with 10 tests; the reducer and the `SimulationBoard.ts` split are open.*

**C2 (Med): the board rules are written twice.** `factKey`, `errorFacts` and `isDone` exist in `server/src/simulation/check.ts` and again in `client/src/components/simulation/simulation.ts` (the server comment even says "as on the client"). If the wire-direction rule changes on one side only, the client shows "done" and the server refuses (or the other way). Same for the types: `client/src/api/types.ts` hand-mirrors `server/src/types/` with no check (names match today; shapes aren't checked). Cheapest fix: a small `shared/` folder (pure TS, no deps) that both packages import through a path alias, holding the types and `check.ts`. Lighter fix: a test that imports both and runs the same cases.

*Status: done (lighter fix). `api/types.contract.test.ts` and `simulation/boardRules.contract.test.ts`; client `npm test` now runs `tsc -b`.*

**C3 (Med): five copies of the fetch/error helper.** `getJson` (`api/caseStudies.ts`), `readJson` (`api/practice.ts`, `api/simulation.ts`), `request` (`api/auth.ts`, `api/profile.ts`), plus raw `fetch` in `experiments`, `deviceHub`, `coach`. They differ in small ways (some read `error`, some don't; only some keep the status). Make one `api/http.ts` with `getJson` / `sendJson` that throws an `ApiError { status, message, body }`, so callers like the board save can tell 409 from 500 the same way everywhere.

*Status: open.*

**C4 (Low): `three/kitSlugs.ts` is imported eagerly from outside `three/`.** It has no three.js import, so the bundle is fine, but it's the exception to "three code lives only in `three/` and loads lazily"; `simText.ts` and `simulation.ts` also use `import { type AnchorKind }` from it, the form CLAUDE.md bans for `three/`. Move the slug/anchor tables (pure data) out to `client/src/kits/` so the rule has no exceptions, and the tech-debt plan (build them from device definitions) has a natural home.

*Status: open.*

**C5 (Low): `i18n/messages.ts` is 1,624 lines for three languages in one object.** Fine now; when it grows, split per area (`messages/practice.ts`, …) and merge, so diffs and translation reviews stay local.

*Status: open.*

Good: no raw hex in components or styles outside `tokens.css`; every `three` import stays in `three/`, and the three entry points (`DeviceExplorer`, `DeviceInspector`, `Mission`, `CoachCorner`) all use `await import('../three')`.

### Cross-cutting

**X1 (Low): `loadUser` runs a session query on every `/api` request, images included.** It's mounted on `/api` in `app.ts`, so each cover or material SVG costs a session lookup for a signed-in user (a list page can fire a dozen). Mount it on the routers that read the user (`auth`, `profile`, `practice`) or skip `*/images/*`.

*Status: open.*

**X2 (Open question): there's no production path in the repo.** No CI, the server doesn't serve `client/dist`, and nothing says how `/api` and the client meet outside Vite's dev proxy. This decides the `trust proxy`, cookie `secure` and S7 choices, so it's worth one short `docs/deploy.md` before launch.

*Status: open.*

### Working well (keep doing this)

- The dependency direction is clean: no client file touches the DB, route handlers parse input then call `db/` or `coach/`, and every input parser (`*Input.ts`, `*Filters.ts`) has unit tests.
- Results as tagged unions (`{ kind: 'not-found' | 'not-started' | 'ok' }`) instead of throwing make the HTTP mapping explicit.
- Image serving is careful: hash-versioned URLs, `immutable` caching, ETag/304, `nosniff` and a sandbox CSP on SVGs.
- Content rules the DB can't enforce live in one validator (`content/validate.ts`) that the integration tests run on the real seeds, and `docs/tech-debt.md` writes down the trade-offs with "act when" triggers.
- Session cookies are `httpOnly`, `sameSite=lax`, `secure` in production; the coach falls back to templates whenever the LLM is off, rate-limited, slow or says something the checker rejects.
