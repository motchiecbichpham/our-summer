# Our Summer

## Commands

- Dev/run: `npm run dev:server` (port 3001) and `npm run dev:client` (port 5173)
- Test: `npm test` (Vitest in `server/` and `client/`). Server integration tests need `TEST_DATABASE_URL` in `server/.env` (database name must end in `_test`; tests drop and recreate its tables) and are skipped without it
- Database: `npm run db:migrate`, `npm run db:seed`. SQL files live in `server/db/migrations/` and `server/db/seeds/`; every file must be safe to run twice
- Content: the only case study is the Hanoi study room and the only experiment is the mini volcano. Never add filler, placeholder or fake cases, experiments, devices or materials, in seeds or anywhere else; tests use the real seeds
- Local Postgres: Docker container `our-summer-db` (`docker start our-summer-db`)

## Workspaces (MCP servers in `.mcp.json`)

- Notion (`notion`): product x business, marketing, growth, users. Hub page "Our Summer": https://app.notion.com/p/420a770c5ae6814da83de9112fc53621
  - When asked to write to Notion, never create a draft or a top-level page: pick the sub-page by topic and create or update under it (parent `page_id`). If the topic fits none, ask
  - Product & Business (vision, MVP, roadmap, shipped, pricing): `420a770c5ae681d18632e6bd09cf9dff`
  - Marketing (positioning, channels, messaging, launch): `420a770c5ae6813d9368f6c8c77f85ff`
  - Growth (metrics, acquisition, retention, experiments): `420a770c5ae6819bb577c6170ea5f381`
  - Users (segments, interviews, feedback, personas): `420a770c5ae68146b4ebca1466f0617c`
- Figma (`figma`): design. File "Our Summer — 3D IoT Devices": https://www.figma.com/design/YvarBrSulIRqafckNEV3nQ (Starter plan: tool-call cap, batch calls)
- Code specs stay in `docs/`; Notion and Figma link to them, not copy them

## Architecture

- `client/src/api/types.ts` mirrors `server/src/types/`; keep them in sync
- Design system (tokens, components, layout): see `docs/design-system.md`
- Data model and specs: `docs/data-model/`, `docs/specs/`
- New code goes: components in `client/src/components/`, API routes in `server/src/routes/`, DB queries in `server/src/db/`
- Dependency direction: client -> `/api` -> routes -> db; never the reverse

## Patterns and conventions

- Vite dev server proxies `/api` to `localhost:3001`; client calls relative `/api/...` URLs
- Server env lives in `server/.env` (copy from `server/.env.example`): `DATABASE_URL`, `PORT`
- Server uses `nodenext` modules: relative imports end in `.js` (e.g. `./db.js`) even from `.ts` files
- Both sides use `verbatimModuleSyntax`: import types with `import { type X }`
- Use parameterized queries via `pool.query<Row>(text, [params])`
- React components: `PascalCase.tsx`, function components with hooks
- Interface text: never hard-code it in components. Add the key to `en` in `client/src/i18n/messages.ts`, add the `fr` and `vi` translations (the type and `messages.test.ts` fail if one is missing), and read it with `const { t } = useI18n()`. Case content is stored in English in the main tables, with FR and VI in each object's `translations` map, including list items in `jsonb` (see `docs/data-model/translations.md`); queries take `lang` and fall back to English field by field
- 3D: three.js code lives only in `client/src/three/` and loads as a lazy chunk via `await import('../three')`. Outside that folder, import its types with `import type { X }`, never `import { type X }`: under `verbatimModuleSyntax` the latter keeps the import and pulls three.js into the main bundle. 3D colours come from the `--color-3d-*` and other CSS tokens
- Images: every case/experiment image (covers, material SVGs) belongs to its owner and is stored in the database (`case_study_image`, `experiment_image`, keyed by `key`, seeded as base64), served by `/api/.../images/...`. The API returns the URLs; the client renders only those. Never put content images in `client/public/` (see `docs/data-model/images.md`)
- Styling: plain CSS with BEM-style classes (`block__element`, `block--modifier`, `is-state`); colours and sizes only via tokens in `tokens.css`, never raw hex in components

## Rules

- Do: keep secrets in `.env`; validate request input at the route boundary
- Do: use the shared `pool` from `server/src/db.ts`; type query rows
- Don't: build SQL by string concatenation or use `any` to silence type errors
- Don't: put DB access in client code or business logic in route handlers
- Content rules the database can't check (slugs inside `jsonb`, practice facts, translated lengths) live in `server/src/content/validate.ts`; `server/src/db/content.integration.test.ts` runs them on the seeds
