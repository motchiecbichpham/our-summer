# Content as Objects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fold the 26-table schema into 10 tables (one row per content object, holding its lists, links and translations as `jsonb`), with no change to any API response.

**Architecture:** Expand, then contract. First add the `jsonb` columns next to the old tables and fill them from the old tables with a temporary backfill seed. Then switch the query modules one at a time, with the existing API tests as the guard. Last, write the seeds straight to the new columns, drop the old tables and rewrite the old migrations. The suite stays green after every task.

**Tech Stack:** Postgres (`jsonb`, `unaccent`), Node + Express + `pg`, TypeScript (`nodenext`, `verbatimModuleSyntax`), Vitest.

**Spec:** `docs/superpowers/specs/2026-11-22-content-as-objects-design.md`

## Global Constraints

- API responses don't change, in shape or text, for `en`, `fr` and `vi`. `client/` and `client/src/api/types.ts` are not touched.
- `app_user`, `user_session` and `case_study_progress` don't change, and their rows survive migration.
- No new content: only the Hanoi study room and the mini volcano, with their current text and images. Tests use the real seeds.
- Every migration and seed file is safe to run twice. The runner re-runs every file on each `db:migrate` or `db:seed` (`server/src/db/runSqlFiles.ts`, no history table).
- Translated text: each object holds its English fields plus `translations: { fr?: {...}, vi?: {...} }`, keyed by the English field or column names, and every translated field is optional. This applies to rows and to list items alike.
- Top-level fallback happens in SQL: `coalesce(x.translations #>> array[$lang, '<field>'], x.<field>)`. List items fall back in TypeScript with `localize`.
- `jsonb` lists are read in their stored order: `jsonb_array_elements(...) with ordinality`, `order by ordinality`.
- Image `key` is `cover` or `material/<material slug>/<view>`, where `<view>` is one of `front-right`, `back-right`, `back-left`, `front-left`, `top`, `bottom`.
- Project rules from `CLAUDE.md`: `.js` relative imports, `import { type X }`, parameterized `pool.query<Row>`, no `any`, DB access only in `server/src/db/`.

## Before Task 1 (needs the owner)

The working tree has a lot of uncommitted work on `master`, including migrations `009`–`011`, the experiment queries and their tests. Each task below commits the files it touches, which would mix that work into these commits. **Ask the owner to commit or stash their current work first**, then run `git switch -c content-as-objects`.

## Review Focus

1. **List order.** A case's devices, characters and practice facts, and an experiment's materials, steps and safety notes, must come back in their stored order. `jsonb_array_elements` joined to another table doesn't guarantee order without `with ordinality`. Tested in Tasks 4 and 6 by reversing a stored array and expecting the API order to reverse.
2. **Partly translated list items.** A French character with `name` but no `role` must show the French name and the English role. Tested in Task 2 (`localize`) and Task 4 (integration).
3. **An existing dev database.** `db:migrate` run twice, then `db:seed` twice, on the old 26-table shape must end in the 10-table shape with every user, session and progress row unchanged. Tested in Task 8.
4. **Empty lists.** An experiment with `steps = '[]'` must list with `stepCount: 0` and return `steps: []`, not an error or `null`. Tested in Task 6.
5. **A dangling slug.** A `devices[].device` that names no device makes the query join drop that device silently. The validator must report it. Tested in Task 2 (unit) and Task 3 (content test fails on it).

---

## File Structure

| File | Responsibility |
|---|---|
| `server/src/test/resetDb.ts` (new) | Drops every table in the test database's `public` schema. Used by all integration tests. |
| `server/src/content/shapes.ts` (new) | TypeScript types for the `jsonb` shapes and the translation language list |
| `server/src/content/limits.ts` (new) | Text length limits per field |
| `server/src/content/validate.ts` (new) | Pure content validator |
| `server/src/db/localize.ts` (new) | `localize` helper for list items |
| `server/src/db/contentObjects.ts` (new) | Loads every content object, for the content test |
| `server/src/db/content.integration.test.ts` (new) | Every seeded object passes the validator |
| `server/src/db/migration.integration.test.ts` (new) | Old shape and empty DB both migrate to the same 10 tables |
| `server/db/migrations/012_content_objects.sql` (new) | New `jsonb` columns and checks. Later also drops the old tables. |
| `server/db/migrations/013_image_keys.sql` (new) | Converts the image tables to `key` |
| `server/db/seeds/090_objects_backfill.sql` (new, temporary) | Fills the `jsonb` columns from the old tables. Deleted in Task 8. |
| `server/src/db/caseStudies.ts`, `devices.ts`, `simulation.ts`, `coach.ts`, `experiments.ts`, `materials.ts`, `images.ts` | Read the new columns. Exported signatures don't change. |

---

### Task 1: Shared test database reset

**Files:**
- Create: `server/src/test/resetDb.ts`, `server/src/test/fixtures/schema-before-objects.sql`, `server/src/test/fixtures/seed-before-objects.sql`
- Modify: the `beforeAll` of the 6 integration tests: `server/src/db/caseStudies.integration.test.ts`, `server/src/db/experiments.integration.test.ts`, `server/src/routes/auth.integration.test.ts`, `coach.integration.test.ts`, `simulation.integration.test.ts`, `practice.integration.test.ts`

**Interfaces:**
- Produces: `resetTestDatabase(pool: Pool): Promise<void>`. It throws `Refusing to reset "<name>": the test database name must end in _test` unless `current_database()` ends in `_test`. Then it drops every table in `public` with `cascade` (names from `pg_tables`, quoted with `format('%I')`) and runs every migration once.

- [ ] **Step 0: Capture the starting shape for Task 8.** Before changing anything, reset the test DB and migrate. Then run `docker exec our-summer-db pg_dump --schema-only --no-owner -d <test db name>` into `server/src/test/fixtures/schema-before-objects.sql`, and concatenate the current seed files into `server/src/test/fixtures/seed-before-objects.sql`. Commit these with this task. They are the "existing dev database" that Task 8 migrates.
- [ ] **Step 1:** In each of the 6 files, replace the `_test` guard, the hand-written `drop table if exists …` list and the `runSqlFiles(pool, await listSqlFiles('migrate'))` call with `await resetTestDatabase(pool)`. Keep each file's own seeding.
- [ ] **Step 2:** Implement `resetTestDatabase` in `server/src/test/resetDb.ts`.
- [ ] **Step 3:** Run `npm test --prefix server`. Expected: the same pass count as before the change, 0 failures.
- [ ] **Step 4:** Commit: `test: share one test database reset across integration tests`

---

### Task 2: Shapes, limits, `localize` and the validator

**Files:**
- Create: `server/src/content/shapes.ts`, `server/src/content/limits.ts`, `server/src/content/validate.ts`, `server/src/db/localize.ts`
- Test: `server/src/content/validate.test.ts`, `server/src/db/localize.test.ts`

**Interfaces:**
- Produces (`shapes.ts`):
  ```ts
  export const TRANSLATION_LANGS = ['fr', 'vi'] as const
  export type TranslationLang = (typeof TRANSLATION_LANGS)[number]
  export type Translations<F extends string> = Partial<Record<TranslationLang, Partial<Record<F, string>>>>
  export type CaseCharacter = { name: string; role: string; description: string | null; avatar_url: string | null; translations?: Translations<'name' | 'role' | 'description'> }
  export type CaseDeviceLink = { device: string; quantity: number; purpose: string | null; translations?: Translations<'purpose'> }
  export type CasePractice = { start: Fact[]; goal: Fact[] }   // Fact from ../types/simulation.js
  export type ExperimentMaterialLink = { material: string; amount: string | null; translations?: Translations<'amount'> }
  export type TextItem = { text: string; translations?: Translations<'text'> }
  export type CaseStudyObject = { slug: string; translations: Translations<CaseTranslatedField>; characters: CaseCharacter[]; devices: CaseDeviceLink[]; practice: CasePractice }
  export type ExperimentObject = { slug: string; translations: Translations<ExperimentTranslatedField>; materials: ExperimentMaterialLink[]; steps: TextItem[]; safety: TextItem[]; imageKeys: string[] }
  export type DeviceObject = { slug: string; translations: Translations<'name' | 'short_description'> }
  export type MaterialObject = { slug: string; translations: Translations<'name'> }
  ```
  `CaseTranslatedField` is `name | short_description | story_setting | story_problem | story_stakes | real_world_note | mission | location_name | cover_image_alt | output_image_alt`. `ExperimentTranslatedField` is `name | short_description | phenomenon | cover_image_alt`.
- Produces (`limits.ts`): `LIMITS`, a map from `'<object>.<field>'` to `[min, max]`. Copy these values from today's column checks: case `name` 1–80, `short_description` 1–240, `story_setting`/`story_problem` 1–1000, `story_stakes`/`real_world_note` 1–500, `mission` 1–300, `location_name`/`cover_image_alt` 1–∞, `output_image_alt` 1–200. Character `name` 1–60, `role` 1–80, `description` 1–300. Device `name` 1–60, `short_description` 1–160. Link `purpose` 1–160. Experiment `name` 1–80, `short_description` 1–240, `phenomenon` 1–500, `cover_image_alt` 1–∞. Material `name` 1–60. `amount` 1–60. Step `text` 1–300. Safety `text` 1–200.
- Produces (`validate.ts`):
  ```ts
  export type Problem = { object: string; path: string; message: string }   // object e.g. 'case_study:hanoi-study-room', path e.g. 'devices[2].device'
  export type Catalog = { deviceSlugs: ReadonlySet<string>; materialSlugs: ReadonlySet<string> }
  export function validateCaseStudy(cs: CaseStudyObject, catalog: Catalog): Problem[]
  export function validateExperiment(e: ExperimentObject, catalog: Catalog): Problem[]
  export function validateDevice(d: DeviceObject): Problem[]
  export function validateMaterial(m: MaterialObject): Problem[]
  ```
- Produces (`localize.ts`): `localize<T extends { translations?: Translations<F> }, F extends string>(item: T, lang: ContentLang, fields: readonly F[]): Omit<T, 'translations'>`. Each listed field takes `item.translations?.[lang]?.[field]` when `lang` isn't `en` and that value is a string, and the English value otherwise.

- [ ] **Step 1: Write the failing tests.** In `localize.test.ts`:
  - `uses English for en even when a translation exists`
  - `falls back field by field`: `{ name: 'Mrs. Lan', role: 'Teacher', translations: { fr: { name: 'Mme Lan' } } }` with `fr` gives `{ name: 'Mme Lan', role: 'Teacher' }` and has no `translations` key
  - `uses English when the language is missing`: `vi` on the same item gives `Mrs. Lan`

  In `validate.test.ts`, start from one valid object per type (shaped like the Hanoi case and the mini volcano, with short real-looking text) and expect `[]`. Then expect exactly one problem, with the given `path`, for each change:
  - `devices[0].device` set to a slug not in the catalog → `devices[0].device`
  - the same device twice → `devices[1].device`
  - `quantity: 0` → `devices[0].quantity`
  - `translations.fr.name` 81 characters long → `translations.fr.name`
  - `translations.fr.colour = 'x'` (a field that isn't allowed) → `translations.fr.colour`
  - `translations.de = {}` → `translations.de`
  - a character `role` of `''` → `characters[0].role`
  - a goal fact whose `subject.device` isn't in `devices` → `practice.goal[0].subject.device`
  - a `connect` fact with no `target` → `practice.goal[0].target`
  - a `tighten` fact that has a `target` → `practice.goal[0].target`
  - `subject.instance: 0` → `practice.goal[0].subject.instance`
  - `subject.anchor: 'Bad Anchor'` → `practice.goal[0].subject.anchor`
  - the same fact twice in `goal` → `practice.goal[1]`
  - a safety `text` 201 characters long → `safety[0].text`
  - `amount: ''` → `materials[0].amount`
  - `imageKeys` containing `material/salt/top` when `salt` isn't one of the experiment's materials → `imageKeys[0]`
  - the same material twice → `materials[1].material`
- [ ] **Step 2:** Run `npx vitest run src/content src/db/localize.test.ts` in `server/`. Expected: FAIL (the modules don't exist).
- [ ] **Step 3:** Implement the four modules. Get the fact rules from `TARGET_ACTIONS` and `FACT_ACTIONS` in `server/src/types/simulation.ts`. Anchors and scenery targets use the slug pattern `^[a-z0-9]+(-[a-z0-9]+)*$`. A `target.device` that isn't one of the case's devices is treated as scenery, so only its format is checked. Two facts are duplicates when their `JSON.stringify` matches after filling in the defaults (`instance` 1, `anchor` null).
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: content shapes, length limits, localize and validator`

---

### Task 3: Add the `jsonb` columns and backfill them

**Files:**
- Create: `server/db/migrations/012_content_objects.sql`, `server/db/seeds/090_objects_backfill.sql`, `server/src/db/contentObjects.ts`, `server/src/db/content.integration.test.ts`

**Interfaces:**
- Consumes: Task 2 shapes and validators. Task 1 `resetTestDatabase`.
- Produces: the columns below, with `not null` and the defaults shown.
  - `case_study`: `translations jsonb default '{}'`, `characters jsonb default '[]'`, `devices jsonb default '[]'`, `practice jsonb default '{"start":[],"goal":[]}'`
  - `experiment`: `translations jsonb default '{}'`, `materials jsonb default '[]'`, `steps jsonb default '[]'`, `safety jsonb default '[]'`
  - `device`, `material`: `translations jsonb default '{}'`

  Each column gets a named check, added only if missing (the `pg_constraint` guard used in `007`). Lists need `jsonb_typeof(col) = 'array'`. `practice` needs `jsonb_typeof(practice->'start') = 'array' and jsonb_typeof(practice->'goal') = 'array'`. `translations` needs `jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb`.
- Produces (`contentObjects.ts`): `loadContentObjects(): Promise<{ caseStudies: CaseStudyObject[]; experiments: ExperimentObject[]; devices: DeviceObject[]; materials: MaterialObject[] }>`. `imageKeys` is empty until Task 7.

- [ ] **Step 1: Write the failing test** in `content.integration.test.ts` (`describe.skipIf(!process.env.TEST_DATABASE_URL)`, `resetTestDatabase`, then seed):
  - `every seeded object passes the validator`: build the `Catalog` from the loaded devices and materials, run all four validators, and expect `[]`
  - `backfills the Hanoi case`: `devices.map(d => d.device)` equals the 7 slugs in seed order (`gas-sensor`, `temp-humidity-sensor`, `motion-sensor`, `robot-controller`, `led-module`, `speaker`, `ir-module`). `practice.goal.length` equals `select count(*) from practice_fact where role = 'goal'`. `translations.fr.name` equals the `fr` row of `case_study_translation`.
  - `backfills the mini volcano`: 5 materials in order, starting with `bottle-or-cup`. 3 steps. 4 safety notes, each with `fr` and `vi`.
  - `seeding twice gives the same objects`: `loadContentObjects()` deep-equals itself after another `db:seed` run.
- [ ] **Step 2:** Run `npx vitest run src/db/content.integration.test.ts`. Expected: FAIL (the columns don't exist).
- [ ] **Step 3:** Write `012_content_objects.sql` (`add column if not exists`, plus the guarded checks) and `090_objects_backfill.sql`. The backfill is one `update … set col = (select coalesce(jsonb_agg(… order by position), '[]') …)` per column, built from the old tables, with translations from `jsonb_object_agg(lang, jsonb_strip_nulls(jsonb_build_object(...)))`. Facts take the exact shape of `toFact` in `server/src/db/simulation.ts`, with `coalesce(td.slug, f.target_scenery)` as `target.device`. It runs after every other seed, so re-seeding refreshes it.
- [ ] **Step 4:** Implement `loadContentObjects` (one `select` per table, in `slug` order).
- [ ] **Step 5:** Run `npx vitest run src/db/content.integration.test.ts`, then `npm test --prefix server`. Expected: all PASS.
- [ ] **Step 6:** Commit: `feat: add jsonb content columns, backfilled from the old tables`

---

### Task 4: Case study list, detail and device options read the objects

**Files:**
- Modify: `server/src/db/caseStudies.ts`, `server/src/db/devices.ts`
- Test: `server/src/db/caseStudies.integration.test.ts`

**Interfaces:**
- Consumes: `localize` (Task 2), the `case_study.devices`, `characters` and `translations` columns and `device.translations` (Task 3).
- Produces: no new exports. `listPublishedCaseStudies`, `getPublishedSummaries`, `getPublishedCaseStudy`, `buildCaseStudyWhere` and `listDevicesInPublishedCases` keep their signatures and results.

- [ ] **Step 1: Change the tests that edit old tables, and add the order test.**
  - The test at line 226 that deletes `device_translation` becomes `update device set translations = translations #- '{fr,name}' where slug = 'gas-sensor'` and expects the same English fallback.
  - Add `returns devices and characters in stored order`: reverse both arrays (`update case_study set devices = (select jsonb_agg(x order by o desc) from jsonb_array_elements(devices) with ordinality t(x, o)) …`, same for `characters`), expect the detail's device slugs and character names reversed, then put them back in a `finally`.
  - Add `falls back per field for a character`: remove `translations.fr.role` from character 0 and expect `fr` to give the French name with the English role.
- [ ] **Step 2:** Run `npx vitest run src/db/caseStudies.integration.test.ts`. Expected: the two new tests FAIL, because the queries still read the old tables.
- [ ] **Step 3:** Rewrite the queries. Change `tr(column)` to `coalesce(cs.translations #>> array[${lang}, '${column}'], cs.${column})` and drop the `case_study_translation` join. Search and the device filter use `exists (select 1 from jsonb_array_elements(cs.devices) x join device d on d.slug = x->>'device' …)`, with the device name resolved the same way from `d.translations`. Devices are loaded with `with ordinality`. Characters are read from `cs.characters` and passed through `localize`. The device options query looks for the slug in the published cases' `devices`.
- [ ] **Step 4:** Run `npm test --prefix server`. Expected: all PASS, including the existing query-count and search tests.
- [ ] **Step 5:** Commit: `refactor: case study queries read the case study object`

---

### Task 5: Simulation and coach read `case_study.practice`

**Files:**
- Modify: `server/src/db/simulation.ts`, `server/src/db/coach.ts`
- Test: `server/src/routes/simulation.integration.test.ts`, `server/src/routes/coach.integration.test.ts`

**Interfaces:**
- Consumes: `case_study.practice`, `devices` and `translations` (Task 3), and `localize`.
- Produces: no new exports. `getSession`, `addTime`, `saveBoard`, `restartAttempt`, `getCoachCase` and `setCoachEnabled` stay the same.

- [ ] **Step 1:** Add `serves start and goal facts in stored order` to `simulation.integration.test.ts`: reverse `practice->'goal'`, expect `session.goal` reversed, then restore it.
- [ ] **Step 2:** Run the two test files. Expected: the new test FAILS.
- [ ] **Step 3:** `loadFacts` returns `practice.start` and `practice.goal` as they are (they're already `Fact[]`), and `coach.ts` reads `practice.goal` the same way. The session and coach device lists are read from `cs.devices` with ordinality, joined to `device` on slug, with `purpose` resolved by `localize`. The case `name`, `mission` and `output_image_alt` fall back the same way as in Task 4.
- [ ] **Step 4:** Run `npm test --prefix server`. Expected: all PASS.
- [ ] **Step 5:** Commit: `refactor: simulation and coach read practice facts from the case study`

---

### Task 6: Experiment list, detail and material options read the objects

**Files:**
- Modify: `server/src/db/experiments.ts`, `server/src/db/materials.ts`
- Test: `server/src/db/experiments.integration.test.ts`

**Interfaces:**
- Consumes: the `experiment` and `material` columns (Task 3), and `localize`.
- Produces: no new exports. Signatures and results don't change. `stepCount` is `jsonb_array_length(e.steps)`. Step and safety `position` is the array index + 1.

- [ ] **Step 1: Change the tests.**
  - `detail AC1` (line 199) counts `jsonb_array_length(safety)` and the `fr`/`vi` entries, expecting `{ notes: 4, translations: 8 }` before and after re-running migrate and seed. Drop its two `insert into experiment_safety` rejections (Task 2's validator tests now cover them).
  - The `material_translation` delete at line 157 becomes `update material set translations = translations #- '{fr,name}' where slug = 'vinegar'`.
  - The `experiment_safety_translation` delete at line 276 becomes the same `#-` on `safety`.
  - Add `returns materials, steps and safety in stored order` (reverse all three, expect them reversed with positions 1..n, restore).
  - Add `handles an experiment with no steps`: set `steps = '[]'` and expect the list item's `stepCount` to be `0` and the detail's `steps` to be `[]`, then restore.
- [ ] **Step 2:** Run `npx vitest run src/db/experiments.integration.test.ts`. Expected: the new and changed tests FAIL.
- [ ] **Step 3:** Rewrite the queries following Task 4's pattern. Material images still come from `experiment_material_image` until Task 7, joined by material slug.
- [ ] **Step 4:** Run `npm test --prefix server`. Expected: all PASS.
- [ ] **Step 5:** Commit: `refactor: experiment queries read the experiment object`

---

### Task 7: Image tables keyed by `key`

**Files:**
- Create: `server/db/migrations/013_image_keys.sql`
- Modify: `server/db/migrations/011_images.sql`, `server/db/seeds/011_hanoi-study-room-images.sql`, `server/db/seeds/011_mini-volcano-images.sql`, `server/src/db/images.ts`, `server/src/db/experiments.ts`, `server/src/db/contentObjects.ts`, `docs/data-model/images.md`
- Test: `server/src/db/experiments.integration.test.ts` (`images` block), `server/src/db/content.integration.test.ts`

**Interfaces:**
- Produces: `case_study_image (case_study_id, key)` and `experiment_image (experiment_id, key)`, both with a check `key ~ '^(cover|material/[a-z0-9]+(-[a-z0-9]+)*/(front-right|back-right|back-left|front-left|top|bottom))$'`. `experiment_material_image` is gone. `ExperimentObject.imageKeys` is now filled in.

- [ ] **Step 1:** Add `content.integration.test.ts › every material image key names one of the experiment's materials` (the validator, now with real `imageKeys`). Add `images › stores 6 material views per material in experiment_image`: count `key like 'material/%'` grouped by material, and expect 6 per material that has images.
- [ ] **Step 2:** Run both files. Expected: the new tests FAIL.
- [ ] **Step 3:** `011_images.sql` creates the new shape directly, with no `experiment_material_image`. `013_image_keys.sql` only acts when `case_study_image` still has a `role` column (check `information_schema.columns`): rename `role` to `key`, swap the check, move every `experiment_material_image` row into `experiment_image` as `'material/' || m.slug || '/' || view`, then `drop table experiment_material_image`. The seeds write `key`, still only updating when `data is distinct from excluded.data`. `getMaterialImage` looks up `key = 'material/' || $2 || '/' || $3`, and the detail query builds `images` from `experiment_image` keys.
- [ ] **Step 4:** Run `npm test --prefix server`. Expected: all PASS, including the caching, `nosniff` and draft-hiding image tests.
- [ ] **Step 5:** Update the tables section of `docs/data-model/images.md`. Commit: `refactor: one image table per owner, keyed by key`

---

### Task 8: Seeds write the objects, then drop the old tables

**Files:**
- Create: `server/src/db/migration.integration.test.ts`, `server/src/test/fixtures/content-objects.json`
- Modify: `server/db/migrations/001_case_studies.sql`, `007_practice_simulation.sql`, `009_experiments.sql`, `010_experiment_detail.sql`, `012_content_objects.sql`, the seeds `001_hanoi-study-room.sql`, `007_hanoi-study-room-simulation.sql`, `009_mini-volcano.sql`, `010_mini-volcano-safety.sql`
- Delete: `server/db/migrations/004_translations.sql`, `server/db/seeds/090_objects_backfill.sql`

**Interfaces:**
- Consumes: everything above. After this task, nothing reads the old tables.
- Produces: exactly these tables in `public`: `app_user`, `case_study`, `case_study_image`, `case_study_progress`, `device`, `experiment`, `experiment_image`, `kit`, `material`, `user_session`.

- [ ] **Step 1: Snapshot the content.** With the test DB migrated and seeded, save `loadContentObjects()` as JSON to `server/src/test/fixtures/content-objects.json`, for Steps 2 and 6.
- [ ] **Step 2: Write the failing test** `migration.integration.test.ts`:
  - `migrates the old shape and keeps accounts`: drop all tables, then run `schema-before-objects.sql` and `seed-before-objects.sql` (from Task 1). Insert one `app_user`, one `user_session` and one `case_study_progress` for `hanoi-study-room`. Run migrate twice and seed twice. Expect exactly the 10 table names above, the three rows unchanged (compared with `to_jsonb(row)`), and the progress row still joined to `hanoi-study-room`.
  - `an empty database gets the same schema`: compare `information_schema.columns` (table, column, type, nullable, default) from the test above with a fresh `resetTestDatabase` plus a second migrate.
  - `content is unchanged`: `loadContentObjects()` deep-equals `content-objects.json`.
- [ ] **Step 3:** Run it. Expected: FAIL (the old tables are still there).
- [ ] **Step 4:** In `012_content_objects.sql`, add `drop table if exists case_study_character_translation, case_study_device_translation, case_study_translation, device_translation, experiment_material_translation, experiment_step_translation, experiment_safety_translation, experiment_translation, material_translation, practice_fact, case_study_character, case_study_device, experiment_material, experiment_step, experiment_safety cascade`.
- [ ] **Step 5:** Change `001`, `007`, `009` and `010` so they no longer create those tables (keep each `alter … add column if not exists` that a remaining table needs), and delete `004_translations.sql`.
- [ ] **Step 6:** Rewrite the four seeds so each object is one `insert … on conflict (slug) do update set <every jsonb column> = excluded.<column>`. The `jsonb` values are dollar-quoted literals (`$json$…$json$::jsonb`) taken from `content-objects.json`, so the text is byte-for-byte the same. The practice facts move from `007_hanoi-study-room-simulation.sql` into `update case_study set practice = … where slug = 'hanoi-study-room'`, and the safety notes from `010_mini-volcano-safety.sql` into an `update experiment set safety = …`. Delete `090_objects_backfill.sql`.
- [ ] **Step 7:** Run `npm test --prefix server`, then `npm run db:migrate && npm run db:migrate && npm run db:seed && npm run db:seed` against the dev DB (`docker start our-summer-db`). Expected: all tests PASS. `select count(*) from pg_tables where schemaname = 'public'` returns `10`, and the dev user rows are still there.
- [ ] **Step 8:** Commit: `refactor: seeds write content objects; drop the 16 folded tables`

---

### Task 9: Docs and project rules

**Files:**
- Modify: `docs/data-model/translations.md`, `docs/data-model/case-study.md`, `docs/data-model/experiment.md`, `docs/specs/experiment-practice.md`, `docs/tech-debt.md`, `CLAUDE.md`

- [ ] **Step 1:** In `translations.md`, replace the Tables section with the one rule from the spec's "One rule for translated text", plus a `Decisions (2026-11-22)` entry saying it supersedes the 2026-11-21 choice and why (one table per object, a flat table count). Keep the fallback and "not translated" rules.
- [ ] **Step 2:** In `case-study.md` and `experiment.md`, replace the folded tables with the `jsonb` columns and the shapes from the spec. In `experiment-practice.md`, change the start and goal rows to `experiment.practice` (`{ start, goal }`, in the case study's shape).
- [ ] **Step 3:** In `tech-debt.md`, add "Deleting a device or material in use isn't blocked". **Act when** content can be edited outside the seeds: then run `validate*` at the route boundary on that write path.
- [ ] **Step 4:** In `CLAUDE.md`:
  - "with FR and VI in the `*_translation` tables (see `docs/data-model/translations.md`)" becomes "with FR and VI in each object's `translations` map, including list items in `jsonb` (see `docs/data-model/translations.md`)"
  - "stored in the database (`*_image` tables, …)" becomes "stored in the database (`case_study_image`, `experiment_image`, keyed by `key`, …)"
  - add: "Content rules the database can't check live in `server/src/content/validate.ts`; `content.integration.test.ts` runs them on the seeds"
- [ ] **Step 5:** Run `grep -rn "_translation\|practice_fact\|experiment_step\|experiment_material_image\|case_study_device\b" docs CLAUDE.md server/src`. Expected: matches only in decision history and the migration test fixtures.
- [ ] **Step 6:** Commit: `docs: one table per content object`
