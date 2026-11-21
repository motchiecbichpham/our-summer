# Data model: Content translations (FR, VI)

Status: **approved and built 2026-11-21** (migration `004_translations.sql`)

Builds on:
- [Case study data model](case-study.md): "A `case_study_translation` table comes later."
- [Search and filters spec](../specs/case-study-search-filters.md): search follows the student's language through `lang`, with English as the fallback.

## Goal

Store French and Vietnamese versions of every piece of case content a student reads. The API returns the student's language, field by field, and uses English for anything not translated yet. The first content is the FR and VI draft in [docs/cases/001-hanoi-study-room.md](../cases/001-hanoi-study-room.md).

## Rules

- **English is the source.** It stays in the existing tables, and the translation tables only hold `fr` and `vi`.
- **Fallback field by field.** A missing translation, or a single missing field, shows the English text, so a half-translated case still works.
- **Not translated:** slugs, numbers, enums (`domain`, `age_group`, which the interface already translates), image URLs, and kit names (brand names).
- **Same length limits** as the English columns. French is often about 15% longer, and the Hanoi draft fits.

## Tables

```text
case_study 1 ──── * case_study_translation
case_study_character 1 ──── * case_study_character_translation
device 1 ──── * device_translation
case_study_device 1 ──── * case_study_device_translation
```

### `case_study_translation`

| Column | Type | Required | Notes |
| ------ | ---- | -------- | ----- |
| `case_study_id` | `integer` → `case_study.id` | yes | Deleting the case deletes its translations |
| `lang` | `text`, `fr` or `vi` | yes | |
| `name` | `text`, 1–80 | no | Each text column is optional: missing means "use English" |
| `short_description` | `text`, 1–240 | no | |
| `story_setting`, `story_problem` | `text`, 1–1000 | no | |
| `story_stakes`, `real_world_note` | `text`, 1–500 | no | |
| `mission` | `text`, 1–300 | no | |
| `location_name` | `text` | no | e.g. "Hà Nội, Việt Nam" |
| `cover_image_alt` | `text` | no | |
| `updated_at` | `timestamptz` | yes | |

Primary key `(case_study_id, lang)`.

### `case_study_character_translation`

| Column | Type | Notes |
| ------ | ---- | ----- |
| `character_id` | → `case_study_character.id` | Cascade delete |
| `lang` | `fr` or `vi` | |
| `name` | `text`, 1–60, optional | Usually the same, but e.g. "Mrs. Lan" becomes "Mme Lan" or "Cô Lan" |
| `role` | `text`, 1–80, optional | |
| `description` | `text`, 1–300, optional | |

Primary key `(character_id, lang)`.

### `device_translation`

| Column | Type | Notes |
| ------ | ---- | ----- |
| `device_id` | → `device.id` | Cascade delete |
| `lang` | `fr` or `vi` | |
| `name` | `text`, 1–60, optional | "Capteur de gaz", "Cảm biến khí" |
| `short_description` | `text`, 1–160, optional | |

Primary key `(device_id, lang)`.

### `case_study_device_translation`

| Column | Type | Notes |
| ------ | ---- | ----- |
| `case_study_id`, `device_id` | → `case_study_device` | Cascade delete with the link |
| `lang` | `fr` or `vi` | |
| `purpose` | `text`, 1–160, optional | |

Primary key `(case_study_id, device_id, lang)`.

## What changes in the API

- **`GET /api/case-studies?lang=vi`:**
  - returns `name`, `shortDescription`, `locationName`, `coverImage.alt` and device names in Vietnamese, falling back to English field by field
  - search matches the same text the student sees (the translated text, or the English fallback)
  - still at most 3 queries, using `left join … and t.lang = $n` with `coalesce(t.field, cs.field)`
- **`GET /api/devices?lang=vi`:** device names in that language, sorted A–Z in that language.
- **Client:** passes `lang` to `/api/devices` too, and reloads both when the language changes. No other interface change.
- **The case detail endpoint**, when it's built, uses the same pattern for the story fields and characters.

## Seeds

Translations go in the same seed file as their case (e.g. `001_hanoi-study-room.sql`), using `on conflict … do update`. That way, fixing a translation and running `db:seed` again updates it.

## Alternative considered

One JSONB column per field, e.g. `name jsonb` holding `{"en": …, "fr": …, "vi": …}`.
- **Pros:** no new tables.
- **Cons:** length checks and "English is required" are harder to enforce, every query has to dig into JSON, and it changes every existing column.

I recommend the separate tables above. They also match the earlier decision to add a `case_study_translation` table.

## Decisions (2026-11-21)

1. **Separate translation tables:** four tables, as above, rather than JSONB.
2. **Fallback field by field:** English is used for anything missing; untranslated cases are still shown.
3. **Translatable names:** character and device names can be translated (Mme Lan, Capteur de gaz). Kit names can't.

## As built

- **The translation join always runs**, for English too. For English it matches nothing, and `coalesce` falls back to the English columns, so every language uses the same SQL.
- **The Hanoi FR and VI texts** are in `server/db/seeds/001_hanoi-study-room.sql`, generated from the approved case doc.
