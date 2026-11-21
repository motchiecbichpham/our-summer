# Our Summer

## Commands

- Dev/run: `npm run dev:server` (port 3001) and `npm run dev:client` (port 5173)
- Test: `npm test` (Vitest in `server/` and `client/`). Server integration tests need `TEST_DATABASE_URL` in `server/.env` (database name must end in `_test`; tests drop and recreate its tables) and are skipped without it
- Database: `npm run db:migrate`, `npm run db:seed` (real content), `npm run db:seed:dev` (adds filler cases for testing). SQL files live in `server/db/migrations/` and `server/db/seeds/` (`dev_` prefix = dev only); every file must be safe to run twice
- Local Postgres: Docker container `our-summer-db` (`docker start our-summer-db`)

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
- Interface text: never hard-code it in components. Add the key to `en` in `client/src/i18n/messages.ts`, add the `fr` and `vi` translations (the type and `messages.test.ts` fail if one is missing), and read it with `const { t } = useI18n()`. Case content is stored in English in the main tables, with FR and VI in the `*_translation` tables (see `docs/data-model/translations.md`); queries take `lang` and fall back to English field by field
- 3D: three.js code lives only in `client/src/three/` and loads as a lazy chunk via `await import('../three')`. Outside that folder, import its types with `import type { X }`, never `import { type X }`: under `verbatimModuleSyntax` the latter keeps the import and pulls three.js into the main bundle. 3D colours come from the `--color-3d-*` and other CSS tokens
- Styling: plain CSS with BEM-style classes (`block__element`, `block--modifier`, `is-state`); colours and sizes only via tokens in `tokens.css`, never raw hex in components

## Rules

- Do: keep secrets in `.env`; validate request input at the route boundary
- Do: use the shared `pool` from `server/src/db.ts`; type query rows
- Don't: build SQL by string concatenation or use `any` to silence type errors
- Don't: put DB access in client code or business logic in route handlers
