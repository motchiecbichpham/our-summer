# Design: one table per content object

Status: **draft, waiting for approval** (2026-11-22)

Supersedes: the "Separate translation tables" decision in [docs/data-model/translations.md](../../data-model/translations.md) (2026-11-21), and the table layouts in [case-study.md](../../data-model/case-study.md), [experiment.md](../../data-model/experiment.md) and [images.md](../../data-model/images.md).

## Intent

The schema has 26 tables. Most of them are pieces of one object: an experiment is stored across 11 tables (its row, steps, safety notes, material links, a translation table for each of those, and three image tables). The owner wants each object a person would name (user, case study, experiment, device, material, kit) to be **one table that holds everything belonging to it**. The worry is growth: today every new kind of content costs 5 or 6 tables, and every new language means editing the same rule in 9 places.

## Goals

- One table per object. The lists, links and translations that belong to an object live inside its row as `jsonb`.
- A new kind of content costs about 2 tables (its row and its images), plus a progress table if students practise it.
- A new language is one change to the language list, not 9.
- The API responses stay exactly the same, so the client doesn't change at all.
- Accounts and progress survive the migration on an existing database.

## Non-goals

- No change to the API, `client/src/api/types.ts` or anything in `client/`.
- No change to `app_user`, `user_session` or `case_study_progress`.
- No new content. The Hanoi study room and the mini volcano are carried over as they are.
- No admin or editing interface. Content still only enters through the seed files.

## Anti-goals (a failure even if it works)

- Any API response changes shape or text, in any of `en`, `fr`, `vi`.
- A user, session or progress row is lost in the migration.
- Content becomes invalid without anything noticing. The database used to reject bad content, so the validator below has to be in place **before** the old tables go.

## Approaches considered

| | Tables | Trade-off |
|---|---|---|
| A. Keep the current design | 26 | The database checks every rule. The count grows by 5 or 6 per new kind of content. |
| B. Middle path | about 14 | Translations and owned lists become `jsonb`. Link tables (`case_study_device`, `experiment_material`, `practice_fact`) stay, so references are still checked. |
| **C. One table per object (chosen)** | **10** | Only users, sessions, progress, kit, device, material, case study and experiment stay, plus 2 image tables. Everything else becomes `jsonb` in its owner. The database no longer checks references from content to devices and materials, or the practice rules. A content validator and its test take over those checks. |

The owner chose C on 2026-11-22, after seeing that it gives up the database checks on references and practice rules.

## The 10 tables

```text
app_user ─┬─ user_session
          └─ case_study_progress ── case_study ── kit
                                       │  devices[].device ┄┄> device.slug
                                       └─ case_study_image
experiment ── experiment_image
   materials[].material ┄┄> material.slug
```

Solid lines are real foreign keys. Dotted lines are slugs inside `jsonb` that the validator checks.

| Table | Change |
|---|---|
| `app_user`, `user_session`, `case_study_progress` | None |
| `kit` | None (kit names aren't translated) |
| `device` | Gains `translations` |
| `material` | Gains `translations` |
| `case_study` | Gains `translations`, `characters`, `devices`, `practice`. The other columns stay. |
| `experiment` | Gains `translations`, `materials`, `steps`, `safety` |
| `case_study_image` | Key becomes `(case_study_id, key)` |
| `experiment_image` | Key becomes `(experiment_id, key)`, and it also holds the material views |

Removed: `case_study_character`, `case_study_device`, `practice_fact`, `experiment_material`, `experiment_step`, `experiment_safety`, `experiment_material_image`, and the 9 `*_translation` tables.

## One rule for translated text

**Every object holds its English fields, plus a `translations` map with the same field names for `fr` and `vi`.** This applies to table rows and to items inside `jsonb` lists alike.

```json
{ "purpose": "Detects smoke", "translations": { "fr": { "purpose": "Détecte la fumée" }, "vi": { "purpose": "Phát hiện khói" } } }
```

- English stays the source, and every translated field is optional. The fallback is still field by field, as today.
- Top-level fields are resolved in SQL, so search still matches the text the student sees: `coalesce(cs.translations #>> array[$lang, 'name'], cs.name)`. For `en` the path is missing, so English is used and every language runs the same SQL.
- Items inside lists are resolved in TypeScript, with one shared helper (`localize(item, lang, fields)` in `server/src/db/`).
- The field names inside `translations` are the column names (`short_description`, `story_setting` …), so the SQL and the seeds read the same.
- The languages are listed once, as a constant next to `ContentLang` in `server/src/types/`. The validator and the DB check below both follow it, so adding a language changes that list plus one migration that updates the `translations` check on the 4 content tables.

## The `jsonb` shapes

### `case_study`

| Column | Shape |
|---|---|
| `translations` | `{ "fr": { name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission, location_name, cover_image_alt, output_image_alt }, "vi": { … } }` |
| `characters` | `[{ name, role, description, avatar_url, translations: { fr: { name, role, description } } }]`, in display order |
| `devices` | `[{ device: "<device slug>", quantity, purpose, translations: { fr: { purpose } } }]`, in display order |
| `practice` | `{ "start": Fact[], "goal": Fact[] }`, using the `Fact` type from `server/src/types/simulation.ts`, the same shape as `case_study_progress.board`. A scenery target goes in `target.device`, which is what `loadFacts` returns today. |

### `experiment`

| Column | Shape |
|---|---|
| `translations` | `{ "fr": { name, short_description, phenomenon, cover_image_alt }, … }` |
| `materials` | `[{ material: "<material slug>", amount, translations: { fr: { amount } } }]`, in display order |
| `steps` | `[{ text, translations: { fr: { text } } }]`. In the API, `position` is the index + 1. |
| `safety` | Same shape as `steps` |

The lab planned in [experiment-practice.md](../../specs/experiment-practice.md) will add an `experiment.practice` column the same way, not a goal-rows table. That spec's data model section gets a note saying so.

### `device`, `material`

`translations`: `{ "fr": { name, short_description } }` for devices and `{ "fr": { name } }` for materials.

### Images

- `case_study_image (case_study_id, key)` and `experiment_image (experiment_id, key)`, with the same picture columns as today (`content_type`, `data`, `sha256` generated), and cascade delete with their owner.
- `key` is `cover` or `material/<material slug>/<view>`, with a `check` on that pattern and the 6 views.
- The image URLs, caching and headers in `images.md` don't change.

## What the database still checks

- Everything on the remaining columns: types, enums, lengths, slugs, real foreign keys (progress → user and case, case → kit, image → owner).
- Each `jsonb` column has the right top-level type: `jsonb_typeof(devices) = 'array'`, and `practice` is an object with `start` and `goal` arrays.
- `translations` only has allowed language keys: `check (translations - array['fr','vi'] = '{}'::jsonb)`.

## What moves to the content validator

A pure TypeScript module (e.g. `server/src/content/validate.ts`) that takes a loaded object and returns a list of problems. It needs no library, since the server doesn't use one today.

| Rule | Replaces |
|---|---|
| Required English text is present, and every text field (English or translated) is within today's limits: names 1–60 or 1–80, `purpose` 1–160, `amount` 1–60, step text 1–300, safety text 1–200, etc. | The column `check`s on the old tables |
| `translations` only holds fields that object allows | The old translation table columns |
| Every `devices[].device` and `materials[].material` slug exists, and none appears twice in one list | FKs and primary keys on the link tables |
| `quantity >= 1` | `case_study_device` check |
| Every fact's `subject.device` is in the case's `devices`. `target.device` is a case device or, for scenery, any slug (the scenery list lives in the client's `kitSlugs.ts`, so the server checks only the slug format, as today). Instances `>= 1`. Anchors are slugs. Actions in `TARGET_ACTIONS` have a target with an anchor, and others have none. No duplicate fact in `start` or in `goal`. | `practice_fact` FKs, `practice_fact_target_check`, `practice_fact_unique_idx` |
| Every image key `material/<slug>/…` names a material in that experiment | FK from `experiment_material_image` |

`content.integration.test.ts` loads every case study, experiment, device and material from the seeded test database and expects no problems. Because content only enters through seeds, this test is where a bad seed or a removed device in use gets caught. The tests in `experiments.integration.test.ts` that insert bad rows on purpose (a safety note 201 characters long, a duplicate position) become unit tests of the validator.

A device or material that a case or experiment still uses can now be deleted without the database stopping it. The validator test catches this for seeded content. Add a `docs/tech-debt.md` entry: **act when** content can be edited outside the seeds (an admin UI), and then run the validator on that write path, at the route boundary.

## Queries

Every function in `server/src/db/` returns the same values as today. The changes:

- `caseStudies.ts`, `experiments.ts`: one row per object. Lists come from the `jsonb` columns, and device and material names come from joining their tables on slug (`jsonb_array_elements(cs.devices) x join device d on d.slug = x->>'device'`). Search and the device and material filters use the same join.
- `devices.ts`, `materials.ts`: "used in a published case or experiment" becomes an `exists` over those `jsonb` arrays.
- `simulation.ts`, `coach.ts`: facts come from `case_study.practice` with no joins, since they're already `Fact` objects.
- `images.ts`: look up by `key`.
- Same number of queries per request or fewer. No GIN index on the `jsonb` columns while there are 2 content items. Add one when listing slows down.

## Migration

The migration runner has no history table and runs every file on every `db:migrate`. So if the old files stayed as they are, they'd recreate the dropped tables on every run. Therefore:

1. Edit the existing migrations so that, run on an empty database, they create the new 10-table shape directly. Delete files that would then do nothing (`004_translations.sql`).
2. Add `012_content_objects.sql` to bring an existing database to the same shape: `add column if not exists` for the new columns, `drop table if exists … cascade` for the removed tables, and replace the old-shape image tables (detected by their `role` column) with the new ones.
3. Content isn't converted in SQL. The rewritten seeds fill the new columns (`on conflict (slug) do update`), so `db:migrate && db:seed` gives the final state. `case_study` and `experiment` rows keep their ids, so progress rows still point at the right case.

**Done means:** running `db:migrate` twice then `db:seed` twice gives the same 10-table schema and the same content on (a) an empty database and (b) a copy of the current dev database. On (b), every `app_user`, `user_session` and `case_study_progress` row is unchanged.

## Seeds

Rewrite `001_hanoi-study-room.sql`, `007_hanoi-study-room-simulation.sql`, `009_mini-volcano.sql`, `010_mini-volcano-safety.sql` and the two `011_*-images.sql` files so they write the new columns, with the same English, French and Vietnamese text and the same images. They must stay safe to run twice. The image seeds keep writing only when the bytes changed.

## Tests

- The API route and integration tests are the safety net for "responses don't change". They pass unchanged, apart from setup that edits old tables directly: e.g. `delete from device_translation …` becomes `update device set translations = translations #- '{fr,name}' …`.
- New: validator unit tests (one per rule above, pass and fail), and `content.integration.test.ts`.
- New: a migration test, run against the test database, for the "done means" check above.

## Docs to update in the same change

- `docs/data-model/translations.md`: replace the tables with the rule above, and record the 2026-11-22 decision.
- `docs/data-model/case-study.md`, `experiment.md`, `images.md`: new columns and shapes.
- `docs/specs/experiment-practice.md`: goal and start rows live in `experiment.practice`.
- `CLAUDE.md`: the line "with FR and VI in the `*_translation` tables" becomes "with FR and VI in each object's `translations` map", and the line about `*_image` tables names the 2 tables and the `key`.
- `docs/tech-debt.md`: the entry on lost delete protection (above).

## Left to the builder

- Exact SQL and file layout of the rewritten migrations, as long as the "done means" check holds.
- The validator's module and function names, and how it's split.
- Whether `localize` also covers top-level fields when an object is already loaded in TypeScript.
