# Data model: Content translations (FR, VI)

Status: **approved and built 2026-11-21**, storage changed **2026-11-22** (migration `012_content_objects.sql`, see Decisions)

Builds on:
- [Case study data model](case-study.md): "A `case_study_translation` table comes later."
- [Search and filters spec](../specs/case-study-search-filters.md): search follows the student's language through `lang`, with English as the fallback.

## Goal

Store French and Vietnamese versions of every piece of case content a student reads. The API returns the student's language, field by field, and uses English for anything not translated yet. The first content is the FR and VI draft in [docs/cases/001-hanoi-study-room.md](../cases/001-hanoi-study-room.md).

## Rules

- **English is the source.** It stays in the object's own columns and fields, and `translations` only holds `fr` and `vi`.
- **Fallback field by field.** A missing translation, or a single missing field, shows the English text, so a half-translated case still works.
- **Not translated:** slugs, numbers, enums (`domain`, `age_group`, which the interface already translates), image URLs, and kit names (brand names).
- **Same length limits** as the English columns. French is often about 15% longer, and the Hanoi draft fits.

## Storage: one rule for translated text

**Every object holds its English fields, plus a `translations` map with the same field names for `fr` and `vi`.** This applies to table rows (`case_study`, `experiment`, `device`, `material`) and to items inside their `jsonb` lists alike.

```json
{ "purpose": "Detects smoke", "translations": { "fr": { "purpose": "Détecte la fumée" }, "vi": { "purpose": "Phát hiện khói" } } }
```

- Every translated field is optional. The field names inside `translations` are the column names (`short_description`, `story_setting` …).
- **Top-level fields** are resolved in SQL, so search matches the text the student sees: `coalesce(cs.translations #>> array[$lang, 'name'], cs.name)`. For `en` the path is missing, so English is used and every language runs the same SQL.
- **List items** (characters, device links, material links, steps, safety notes) are resolved in TypeScript with `localize(item, lang, fields)` in `server/src/db/localize.ts`.
- The languages are listed once, as `TRANSLATION_LANGS` next to `ContentLang` in `server/src/types/caseStudy.ts`. The database checks that `translations` holds only those keys (`translations - array['fr','vi'] = '{}'`). The content validator (`server/src/content/validate.ts`) checks the allowed fields and the same length limits as the English columns, and `content.integration.test.ts` runs it on the seeds.
- Adding a language: add it to `TRANSLATION_LANGS` and to `ContentLang`, plus one migration that updates the `translations` check on the 4 content tables.

| Object | Translated fields |
| ------ | ----------------- |
| `case_study` | `name`, `short_description`, `story_setting`, `story_problem`, `story_stakes`, `real_world_note`, `mission`, `location_name`, `cover_image_alt`, `output_image_alt` |
| `case_study.characters[]` | `name`, `role`, `description` |
| `case_study.devices[]` | `purpose` |
| `device` | `name`, `short_description` |
| `experiment` | `name`, `short_description`, `phenomenon`, `cover_image_alt` |
| `experiment.materials[]` | `amount` |
| `experiment.steps[]`, `experiment.safety[]` | `text` |
| `material` | `name` |

## What changes in the API

- **`GET /api/case-studies?lang=vi`:**
  - returns `name`, `shortDescription`, `locationName`, `coverImage.alt` and device names in Vietnamese, falling back to English field by field
  - search matches the same text the student sees (the translated text, or the English fallback)
  - still at most 3 queries, with `coalesce(cs.translations #>> array[$n, 'field'], cs.field)`
- **`GET /api/devices?lang=vi`:** device names in that language, sorted A–Z in that language.
- **Client:** passes `lang` to `/api/devices` too, and reloads both when the language changes. No other interface change.
- **The case detail endpoint**, when it's built, uses the same pattern for the story fields and characters.

## Seeds

Translations go in the same seed file as their object (e.g. `001_hanoi-study-room.sql`), inside the object's `jsonb` values, using `on conflict (slug) do update`. That way, fixing a translation and running `db:seed` again updates it.

## Alternative considered (2026-11-21)

One JSONB column per field, e.g. `name jsonb` holding `{"en": …, "fr": …, "vi": …}`.
- **Pros:** no new tables.
- **Cons:** length checks and "English is required" are harder to enforce, every query has to dig into JSON, and it changes every existing column.

On 2026-11-21 separate translation tables were chosen instead, matching the earlier decision to add a `case_study_translation` table. On 2026-11-22 they were folded into a `translations` map per object (see Decisions); the length checks moved to the content validator, which answers the first con.

## Decisions (2026-11-21)

1. **Separate translation tables:** four tables rather than JSONB. *Superseded on 2026-11-22, see below.*
2. **Fallback field by field:** English is used for anything missing; untranslated cases are still shown.
3. **Translatable names:** character and device names can be translated (Mme Lan, Capteur de gaz). Kit names can't.

## Decisions (2026-11-22)

1. **A `translations` map on each object replaces the `*_translation` tables** (supersedes decision 1 of 2026-11-21). The schema had 9 translation tables, and every new kind of content added more. Holding the translations in the object keeps the table count flat (one table per object, see [the design](../superpowers/specs/2026-11-22-content-as-objects-design.md)), and a new language is one list change instead of 9 tables. The length limits that the translation columns used to enforce moved to the content validator.

## As built

- **The same SQL runs for every language.** For English the `translations` path is missing, and `coalesce` falls back to the English columns.
- **The Hanoi FR and VI texts** are in `server/db/seeds/001_hanoi-study-room.sql`, generated from the approved case doc.
