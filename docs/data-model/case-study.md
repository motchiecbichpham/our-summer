# Data model: Case study

Status: **approved 2026-11-21**

## What a case study is

A case study is one real-world story that students solve with IoT devices, for example "Keep warm in Oymyakon" (heating in Siberia) or "Water the Tet cabbage" (rural Vietnam). It has a place, a problem, the devices needed to solve it and, later, the lessons that walk through the setup.

## Overview

```text
case_study ──── kit (optional)
   │  devices[].device ┄┄> device.slug
   └─ case_study_image
```

- **`case_study`:** the story itself. Since 2026-11-22 (migration `012_content_objects.sql`) its row also holds, as `jsonb`, everything that belongs to it: `translations`, `characters`, `devices` and `practice`. See "`jsonb` columns" below.
- **`device`:** the catalogue of IoT devices. It is shared, so the same "Temperature sensor" can be used in many cases.
- **`kit`:** the real hardware kit a case is built with, e.g. CircuitMess Butter Bot (added 2026-11-21).

Solid lines are foreign keys. The dotted line is a slug inside `jsonb` that the content validator (`server/src/content/validate.ts`) checks, not the database. Devices get their own table instead of a text list on the case. That way each device is described once, students can see "every case that uses a soil sensor" later, and the Device Lab can reuse the same catalogue.

In the tables below, **Source** says where each field came from:
- **You** means you listed it.
- **Accepted** means I proposed it and you approved it on 2026-11-21.

## Table `case_study`

| Column | Type | Required | Source | Description |
| ------ | ---- | -------- | ------ | ----------- |
| `id` | `integer`, identity | yes | You | Primary key |
| `slug` | `text`, unique | yes | Accepted | Readable ID for URLs, e.g. `siberia-heating`. Lowercase letters, digits and `-` |
| `name` | `text`, 1–80 chars | yes | You | Title shown on cards and pages, e.g. "Keep warm in Oymyakon" |
| `short_description` | `text`, 1–240 chars | yes | You | One or two sentences for cards and previews |
| `story_setting`, `story_problem`, `story_stakes`, `real_world_note` | `text` | see below | You (as structured fields) | The full description, split into parts. See "Story fields" |
| `mission` | `text`, 1–300 chars | yes | Accepted (was `problem_statement`) | One clear sentence of what the student must achieve, e.g. "Turn the heater on when the house drops below 18°C." Used as the goal at the top of the case |
| *(cover image)* | | yes | Accepted | Stored in `case_study_image` (`role = 'cover'`), see [images.md](images.md) |
| `cover_image_alt` | `text` | yes | Accepted | Description of the cover image for screen readers |
| `location_name` | `text` | yes | Accepted | Where the story happens, e.g. "Oymyakon, Siberia" |
| `country_code` | `char(2)` | yes | Accepted | ISO 3166 code, e.g. `RU`, `VN`. For a map or flag later |
| `domain` | `text`, enum | yes | Accepted | Type of solution: `smart_home`, `smart_city`, `smart_farm`, `health`, `environment` |
| `age_group` | `text`, enum | yes | Accepted | `primary`, `secondary` or `high_school`. Matches the brainstorm. The first cases are `secondary` |
| `difficulty` | `smallint`, 1–3 | yes | Accepted | 1 = beginner, 2 = intermediate, 3 = advanced, within that age group |
| `estimated_minutes` | `smallint`, > 0 | yes | Accepted | Roughly how long the whole case takes |
| `status` | `text`, enum | yes | Accepted | `draft` or `published`. Students only see published cases |
| `sort_order` | `integer`, default 0 | yes | Accepted | Controls the order in lists |
| `created_at` | `timestamptz`, default now | yes | Accepted | Set when the row is created |
| `updated_at` | `timestamptz`, default now | yes | Accepted | Updated on every change |

**Constraints and indexes**

- `slug` is unique.
- Each enum column has a check constraint that only allows the listed values.
- `difficulty between 1 and 3`, `estimated_minutes > 0`.
- An index on `(status, sort_order, id)` for listing published cases in order.

## Table `device`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `slug` | `text`, unique | yes | e.g. `temperature-sensor` |
| `name` | `text`, 1–60 chars | yes | e.g. "Temperature sensor" |
| `kind` | `text`, enum | yes | `sensor` (measures), `actuator` (acts), `controller` (decides) or `connectivity` (network, gateway) |
| `short_description` | `text`, 1–160 chars | yes | What it does, in student language, e.g. "Measures how hot or cold the air is." |
| `icon` | `text` | no | Icon name for the 2D interface |
| `model_url` | `text` | no | Path to the 3D model (for example `.glb`) for the simulation |
| `created_at`, `updated_at` | `timestamptz` | yes | |

`translations` (`jsonb`, default `{}`): `{ fr?: { name?, short_description? }, vi?: … }`, see [translations.md](translations.md).

Accepted 2026-11-21: a shared catalogue plus a link from each case. Since 2026-11-22 the link is the case's `devices` list, not a table.

## `jsonb` columns on `case_study` (2026-11-22)

All are `not null`, and the database checks only their top-level type. The content validator checks everything else, and `content.integration.test.ts` runs it on the seeds. Lists are read in their stored order.

| Column | Shape |
| ------ | ----- |
| `translations` | `{ "fr": { name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission, location_name, cover_image_alt, output_image_alt }, "vi": { … } }`, every field optional. Only `fr` and `vi` are allowed (database check) |
| `characters` | `[{ name, role, description, avatar_url, translations: { fr: { name, role, description } } }]`, in display order. `name` 1–60, `role` 1–80, `description` 1–300 or `null` |
| `devices` | `[{ device: "<device slug>", quantity, purpose, translations: { fr: { purpose } } }]`, in display order. The slug must exist in `device` and appear once. `quantity` ≥ 1, e.g. 3 temperature sensors, one per room. `purpose` 1–160 or `null`: its role in this story, e.g. "Measures the living room so the heater knows when to start" |
| `practice` | `{ "start": Fact[], "goal": Fact[] }`, the `Fact` type from `server/src/types/simulation.ts`, the same shape as `case_study_progress.board`. A scenery target goes in `target.device` |

A device that a case still uses can be deleted without the database stopping it. The validator test catches this for seeded content (see [tech-debt.md](../tech-debt.md)).

## Table `kit` (added 2026-11-21, migration `003_kits.sql`)

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `slug` | `text`, unique | yes | e.g. `butter-bot` |
| `name` | `text`, 1–80 chars | yes | e.g. "Butter Bot" |
| `maker` | `text`, 1–80 chars | yes | e.g. "CircuitMess" |
| `url` | `text` | no | Product page |
| `image_url` | `text` | no | Kit picture, for later |
| `created_at`, `updated_at` | `timestamptz` | yes | |

`case_study.kit_id` (`integer` → `kit.id`, optional): the kit the case is built with. A kit can't be deleted while a case uses it. Kit names are brand names and aren't translated.

Devices stay generic ("Gas sensor"), not the kit's own part names, so different kits can share them.

## Story fields (structured full description)

You chose structured fields over one Markdown text. The full description is split into parts, so every case is told in the same order and the interface can lay out each part in its own way: the setting with the cover image, the characters as cards, the stakes as a warning callout and the real-world note as an insight callout.

### Columns on `case_study`

| Column | Type | Required | Source | Description |
| ------ | ---- | -------- | ------ | ----------- |
| `story_setting` | `text`, 1–1000 chars | yes | Accepted | The place and daily life there. "In Oymyakon, the coldest village on Earth, winter lasts eight months…" |
| `story_problem` | `text`, 1–1000 chars | yes | Accepted | What goes wrong. "Grandma Anya's old stove goes out at night, and by morning the house is freezing." |
| `story_stakes` | `text`, 1–500 chars | yes | Accepted | Why it matters if nobody solves it. "If the pipes freeze, the house has no water until spring." |
| `real_world_note` | `text`, 1–500 chars | no | Accepted | A true fact that links the story to the real world. "Oymyakon recorded −67.7°C in 1933." This supports the goal of learning from real cases |

`mission` (see above) is the end of the story: what the student will build.

All story fields are plain text. Paragraphs are separated by a blank line, with no other formatting, which keeps translations simple later.

### Characters (`case_study.characters`)

| Field | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `name` | `text`, 1–60 chars | yes | e.g. "Grandma Anya" |
| `role` | `text`, 1–80 chars | yes | e.g. "Lives alone in the house" |
| `description` | `text`, 1–300 chars | no | A short introduction |
| `avatar_url` | `text` | no | Character picture |
| `translations` | map | no | `{ fr?: { name?, role?, description? }, vi?: … }` |

The list order is the display order. Characters are a list because a story can have several, and the lessons can reuse them later (for example, "Grandma Anya says the kitchen is still cold").

### Story order on the case page

1. Cover image, `name`, `location_name`
2. `story_setting`
3. Characters
4. `story_problem`
5. `story_stakes` (warn callout)
6. `real_world_note` (insight callout)
7. `mission` and the device list

## Example: the first two cases

Removed 2026-11-21: these two cases were cleared. The first real case is now drafted in [docs/cases/001-hanoi-study-room.md](../cases/001-hanoi-study-room.md). The table below stays as a worked example of the fields.

| Field | Siberia heating | Tet cabbage |
| ----- | --------------- | ----------- |
| `slug` | `siberia-heating` | `tet-cabbage` |
| `name` | Keep warm in Oymyakon | Water the Tet cabbage |
| `short_description` | Winter drops below −50°C. Help Grandma Anya's house heat itself before the pipes freeze. | The family is busy for Tet. Keep the cabbage field watered and fed while they celebrate. |
| `mission` | Turn the heater on when the house drops below 18°C, and off above 21°C. | Water the cabbage when the soil gets dry, and add nutrients once a day. |
| `location_name` / `country_code` | Oymyakon, Siberia / `RU` | Red River Delta, Vietnam / `VN` |
| `domain` | `smart_home` | `smart_farm` |
| `age_group` / `difficulty` | `secondary` / 1 | `secondary` / 2 |
| `estimated_minutes` | 30 | 40 |
| Devices (`position`, `quantity`) | 1. Temperature sensor ×1<br>2. Microcontroller ×1<br>3. Relay ×1<br>4. Electric heater ×1 | 1. Soil moisture sensor ×2<br>2. Microcontroller ×1<br>3. Water pump ×1<br>4. Nutrient doser ×1 |

The Tet location and the times are first guesses and can be changed in the seed.

## Decisions (2026-11-21)

- **Proposed `case_study` fields:** all accepted.
- **Devices:** a shared catalogue plus a link table.
- **Translations:** English first. A `case_study_translation` table comes later. Confirmed in the search spec: content will be provided in EN, FR and VI, and search runs on the student's language with English as the fallback.
- **Full description:** structured fields: the story columns plus the characters (a table at first, the `characters` list since 2026-11-22), as described in "Story fields".
- **Kits (2026-11-21):** a `kit` table and an optional `case_study.kit_id`. Cards show "Kit: CircuitMess Butter Bot".

## Still open

- **`domain` and `age_group` value lists:** kept as proposed unless you change them.
- **Lessons:** a separate `lesson` table linked to `case_study`, designed later.
