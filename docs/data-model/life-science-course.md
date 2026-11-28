# Data model: Life Science course

Status: **built 2026-11-28** (migration `040_life_science.sql`, seed `040_life-science-courses.sql`, both in the local `server/db/`; copies in [docs/life-science/sql/](../life-science/sql/)). From the [Life Science list spec](../specs/life-science-list.md).

## Table `life_science_course`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `slug` | `text`, unique | yes | Lowercase words joined by `-` |
| `name` | `text`, 1–80 | yes | |
| `short_description` | `text`, 1–240 | yes | For the card |
| `cover_image_alt` | `text`, 1–200 | yes | |
| `topic` | `text`, enum | yes | `plants`, `animals`, `human_body`, `ecosystems_life_cycles` |
| `age_group` | `text`, enum | yes | `primary`, `secondary`, `high_school` |
| `difficulty` | `smallint`, 1–3 | yes | |
| `estimated_minutes` | `smallint`, > 0 | yes | |
| `lessons` | `jsonb` array, ≥ 1 item | yes | `[{ title, translations: { fr: { title }, vi: { title } } }]`, title 1–120. The list shows the count; the [detail page](../specs/life-science-course-detail.md) the titles |
| `translations` | `jsonb` object | yes | `{ fr: { name, short_description, cover_image_alt }, vi: { … } }`, every field optional |
| `status` | `text`, enum | yes | `draft` or `published` |
| `cover_image`, `cover_image_type`, `cover_image_sha256` | | no | As in [images.md](images.md) |
| `created_at`, `updated_at` | `timestamptz` | yes | `updated_at` trigger |

Index `(status, created_at, id)`. Translations follow [translations.md](translations.md): English in the columns, FR and VI in `translations`, fallback field by field.
