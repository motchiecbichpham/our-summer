# Codebase map

Where things live and how files are named. Start here if you are new; `CLAUDE.md` has the rules.

## Top level

| Folder | What it holds |
|---|---|
| `client/` | The React app (Vite, TypeScript, three.js) |
| `server/` | The Express API and the SQL migrations and seeds |
| `mobile/` | The Expo app (React Native, TypeScript, Expo Router); shares pure modules with `client/src` |
| `docs/` | Specs (`specs/`), data model (`data-model/`), design system, content sources (`cases/`, `experiments/`, `life-science/`), 3D object designs (`3d-objects/`) |
| `.claude/` | Claude Code agents, skills and project rules |

## A request, end to end

```
client/src/pages/LabPage.tsx            page: reads the URL, lays out components
  └ client/src/api/experiments.ts       fetch wrapper, typed with client/src/api/types.ts
      └ GET /api/experiments
          └ server/src/app.ts           mounts each router under /api/...
              └ server/src/routes/experiments.ts    validates input, calls db
                  └ server/src/db/experiments.ts    parameterized SQL via db/pool.ts
                      └ server/db/migrations, server/db/seeds   schema and content
```

## Server (`server/src/`)

Layered by type, so each layer only calls the one below it.

| Folder | What it holds |
|---|---|
| `app.ts`, `index.ts` | The Express app (all routers mounted here) and the process entry |
| `routes/` | One router per resource (`experiments.ts`, `caseStudies.ts`, …), its input parsing (`*Input.ts`, `*Filters.ts`) and its tests |
| `routes/shared/` | Helpers every router uses: the JSON error handler (`errors.ts`), `SLUG` and `parseLang` (`params.ts`), pagination, list filters, image responses |
| `db/` | `pool.ts` (the one Postgres pool), `sql.ts` helpers, one query module per table group, the migration runner (`runSqlFiles.ts`) |
| `types/` | API response types; mirrored by `client/src/api/types.ts` |
| `auth/` | Passwords, sessions, rate limit, session middleware |
| `content/` | Content rules the database can't check (`validate.ts`) |
| `simulation/`, `lab/`, `ai/`, `stars/`, `home/`, `practice/`, `admin/` | Business rules per feature, kept out of routes (`ai/` holds the AI Basics activity rules and their shared fixtures) |
| `coach/` | Pin, the AI coach: prompt, LLM clients, context |
| `hub/` | Device Hub SVG views drawn from a model (`render.ts`) |
| `hubAgent/` | Runs the 3d-object design agent from the Device Hub page |
| `scripts/dbCli.ts` | `npm run db:migrate` / `db:seed` |
| `test/` | Test setup, HTTP helper, database reset, fixtures |

## Client (`client/src/`)

| Folder | What it holds |
|---|---|
| `main.tsx`, `App.tsx` | Entry and the route table |
| `pages/` | One `*Page.tsx` per route. Pages fetch and compose; logic lives in components or helpers |
| `api/` | One fetch module per server resource, plus `types.ts` |
| `components/ui/` | Design-system primitives (Button, Card, Pill, …), see `docs/design-system.md` |
| `components/layout/` | `PageShell` (side bar, header row, drawer) and the header controls |
| `components/brand/` | The drawn scenes, the subject banner and Pin |
| `components/play/` | The bar and the done screen shared by labs, missions and AI games |
| `components/lists/`, `components/detail/` | Parts shared by list pages and by detail pages |
| `components/<feature>/` | One folder per feature, named like its API module: `caseStudies`, `lab` (experiments), `lifeScience`, `hub` (Device Hub drafts), `simulation` (case practice board), `lab/practice` (lab bench), `aiBasics` (AI Basics lessons: `aiRules.ts` mirrors `server/src/ai/check.ts`, `boards/` holds one work area per mode), `practice` (the Practice list), `stars`, `coach`, `profile`, `tour`, `admin` |
| `auth/` | Session provider and hooks, sign-in form rules and error messages |
| `i18n/` | `messages.ts` (EN, FR, VI) and `useI18n` |
| `lib/` | Small helpers with no feature of their own: `paths.ts` (every in-app URL), `safeNext.ts`, `pagination.ts`, `listQuery.ts`, `ageGroups.ts`, `homeSuggestion.ts` |
| `three/` | All three.js code, loaded as a lazy chunk; `three/lab/` is the 3D lab bench |
| `styles/` | `tokens.css`, `tokens-3d.css` and one stylesheet per area |
| `assets/art/` | Interface art; `scene-*.svg` are written by `client/tools/make-scenes.mjs` |

## Mobile (`mobile/`)

| Path | What it holds |
|---|---|
| `src/app/` | Expo Router screens: every file is a route, `_layout.tsx` sets the navigator. Nothing else lives here (tests and helpers would be bundled as routes) |
| `src/shared/index.ts` | The one door into `client/src`: re-exports allow-listed pure modules through the `@shared/*` alias. `portability.test.ts` checks the allow-list and that those modules use no React, DOM or three.js |
| `src/theme/` | The mobile tokens, text styles, shadows and fonts (see "Mobile app" in `design-system.md`) |
| `src/components/` | `ui/` (the kit), `layout/` (page shapes), `brand/` (scenes and Pin), `play/` (shared by the lab and the AI lessons), then one folder per feature |
| `src/navigation/` | `tabs.ts` (the six tabs), `paths.ts` (every in-app URL), back and tab bar hooks |
| `src/__tests__/` | Screen tests (Jest via `jest-expo`, `@testing-library/react-native`) |
| `tsconfig.json`, `babel.config.js`, `metro.config.js`, `jest.config.js` | Each maps `@shared/*` to `../client/src/*`; Metro and Jest also resolve packages for shared files from `mobile/node_modules` |
| `.env.example` | `EXPO_PUBLIC_API_URL`, the API the app talks to |

## Naming

- **React components:** `PascalCase.tsx`, one main component per file (`ExperimentCard.tsx`). Pages end in `Page`
- **Hooks:** `useThing.ts`
- **Other modules:** `camelCase.ts`. A feature's pure helpers sit next to its components, named for what they do: `*Display.ts` (labels and formatting), `*Text.ts` (message keys), `*Query.ts` (URL params), `*Sync.ts` (client/server state)
- **Tests:** next to the file, `name.test.ts(x)`. `*.integration.test.ts` need Postgres; `*.contract.test.ts` check that client and server agree
- **Barrels:** a feature folder may have an `index.ts` exporting what pages import
- **Server imports** end in `.js` (`./pool.js`), client imports have no extension
- **CSS:** BEM classes (`block__element`, `block--modifier`, `is-state`)
- **SQL files:** numbered, `NNN_name.sql`, each safe to run twice
