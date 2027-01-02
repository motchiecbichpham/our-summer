# Our Summer

## Commands

- Test: `npm test` (Vitest in `server/` and `client/`). Server integration tests need `TEST_DATABASE_URL` in `server/.env` (database name must end in `_test`; tests drop and recreate its tables) and are skipped without it
- Database: `npm run db:migrate`, `npm run db:seed`. SQL files live in `server/db/migrations/` and `server/db/seeds/`; every file must be safe to run twice
- Content: there are no case studies in the seeds while the IoT lab is rebuilt (the Hanoi study room and Huế night stairs stories stay in `docs/cases/`; a case's devices are IoT-shelf `hub_device` slugs); the experiments are the mini volcano, red cabbage colour change, elephant toothpaste and rainbow milk, plus 30 by age level (10 each; `server/db/seeds/047` to `049_experiments-*.sql`, built with their covers by `docs/experiments/build/build_seed.py`, list in `docs/experiments/005-thirty-experiments.md`; never edit those seeds by hand). AI Basics has 27 seeded lessons, 9 per age level, each with practice (`server/db/seeds/044_ai-primary.sql`, `045_ai-secondary.sql`, `046_ai-high-school.sql`, spec `docs/specs/ai-basics.md`); the same rules (`ai/check.ts`, `aiRules.ts`) exist on both sides, checked by `aiRules.contract.test.ts`. Life Science has 50 seeded exercises (`server/db/seeds/044_life-science-exercises.sql`, built with their covers by `docs/life-science/exercises/build_seed.py`; spec `docs/specs/life-science-exercises.md`). Never add filler, placeholder or fake cases, experiments, devices or materials, in seeds or anywhere else; tests use the real seeds
- Mobile: `npm test --prefix mobile` (`tsc --noEmit` and Jest; also run by the root `npm test`), `npm run dev:mobile` (Expo dev server). The lab's 3D bench needs `npm run dev:server:mobile` in place of `npm run dev:server`: it builds the client and serves `/embed.html`; without it the app shows the 2D bench list
- Local Postgres: Docker container `our-summer-db` (`docker start our-summer-db`)

## Workspaces (MCP servers in `.mcp.json`)

- Notion (`notion`): product x business, marketing, growth, users. Hub page "Our Summer": https://app.notion.com/p/420a770c5ae6814da83de9112fc53621
  - When asked to write to Notion, never create a draft or a top-level page: pick the sub-page by topic and create or update under it (parent `page_id`). If the topic fits none, ask
  - Product & Business (vision, MVP, roadmap, shipped, pricing): `420a770c5ae681d18632e6bd09cf9dff`
  - Marketing (positioning, channels, messaging, launch): `420a770c5ae6813d9368f6c8c77f85ff`
  - Growth (metrics, acquisition, retention, experiments): `420a770c5ae6819bb577c6170ea5f381`
  - Users (segments, interviews, feedback, personas): `420a770c5ae68146b4ebca1466f0617c`
- Code specs stay in `docs/`; Notion links to them, not copy them

## Architecture

- `client/src/api/types.ts` mirrors `server/src/types/`; keep them in sync. `client/src/api/types.contract.test.ts` checks the shapes match (via `tsc -b` in `npm test`): add a line there for each new type
- The board rules (`factKey`, `errorFacts`, `isDone`) exist in `server/src/simulation/check.ts` and `client/src/components/simulation/simulation.ts`; change both, and `boardRules.contract.test.ts` checks they agree
- Same for the lab bench rules (`benchErrors`, `reactionsIn`, `isDone`): `server/src/lab/check.ts` and `client/src/components/lab/practice/labBench.ts`, checked by `labRules.contract.test.ts` on the shared benches in `server/src/lab/fixtures.ts`
- Server errors: route handlers don't need try/catch; a throw ends in the JSON error handler (`server/src/routes/shared/errors.ts`). Every error body is `{ error: { code, message, details } }`, sent with `sendError` (422 for invalid body data, 400 for bad query or path params; see `docs/specs/api-errors.md`). Shared route params (`SLUG`, `parseLang`) are in `routes/shared/params.ts`, SQL helpers in `db/sql.ts`, `ContentLang` in `types/lang.ts`
- Where things live and naming: `docs/codebase-map.md`
- Design system (tokens, components, layout): see `docs/design-system.md`
- Data model and specs: `docs/data-model/`, `docs/specs/`
- Mobile (`mobile/`) imports `client/src` only through `mobile/src/shared/index.ts` (`@shared/*` alias; allow-list checked by `portability.test.ts`). Shared modules stay pure TypeScript: no React, DOM, `localStorage` or three.js
- Dependency direction: client -> `/api` -> routes -> db; never the reverse

## Patterns and conventions

- Server uses `nodenext` modules: relative imports end in `.js` (e.g. `./pool.js`) even from `.ts` files
- Both sides use `verbatimModuleSyntax`: import types with `import { type X }`
- Use parameterized queries via `pool.query<Row>(text, [params])`
- Interface text: never hard-code it in components. Add the key to `en` in `client/src/i18n/messages.ts`, add the `fr` and `vi` translations (the type and `messages.test.ts` fail if one is missing), and read it with `const { t } = useI18n()`. Case content is stored in English in the main tables, with FR and VI in each object's `translations` map, including list items in `jsonb` (see `docs/data-model/translations.md`); queries take `lang` and fall back to English field by field
- 3D: three.js code lives only in `client/src/three/` and loads as a lazy chunk via `await import('../three')`. Outside that folder, import its types with `import type { X }`, never `import { type X }`: under `verbatimModuleSyntax` the latter keeps the import and pulls three.js into the main bundle. 3D colours come from the `--color-3d-*` tokens in `tokens-3d.css`, which the mobile embed loads on its own
- Images: a cover is stored in its owner's row (`case_study.cover_image`, `experiment.cover_image`), seeded as base64; a Device Hub object's 6 views are not stored but drawn as SVG from `hub_device.model` by `server/src/hub/render.ts` (a port of the 3D pipeline's `core.mjs`; `render.test.ts` keeps them identical, so change both). Served by `/api/.../images/...`. The API returns the URLs; the client renders only those. Never put content images in `client/public/` (see `docs/data-model/images.md`)
- Web look: the user's Figma file; build pages from `client/src/components/{ui,layout,brand,play}`. `scene-*.svg` come from `client/tools/make-scenes.mjs`
- Mobile look: the same Figma file, its own tokens in `mobile/src/theme/` (not the web's); build pages from `mobile/src/components/{ui,layout,brand,play}` (see "Mobile app" in `docs/design-system.md`)
- Styling: plain CSS with BEM-style classes (`block__element`, `block--modifier`, `is-state`); colours and sizes only via tokens in `tokens.css`, never raw hex in components

## Rules

- Do: keep secrets in `.env`; validate request input at the route boundary
- Do: use the shared `pool` from `server/src/db/pool.ts`; type query rows
- Don't: build SQL by string concatenation or use `any` to silence type errors
- Don't: put DB access in client code or business logic in route handlers
- Content rules the database can't check (slugs inside `jsonb`, practice facts, translated lengths) live in `server/src/content/validate.ts`; `server/src/db/content.integration.test.ts` runs them on the seeds
