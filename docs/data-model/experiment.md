# Data model: Experiment (Chemistry Lab)

Status: **approved and built 2026-11-22** (migrations `009_experiments.sql`, `010_experiment_detail.sql`, and `012_content_objects.sql`, which folded the lists and translations into the row)

The full column list, the constraints and the reasons behind them are in the [Chemistry Lab list spec](../specs/chemistry-lab-list.md#data-model). In short:

```text
experiment ── experiment_image
   materials[].material ┄┄> material.slug
```

- **`experiment`:** one experiment (name, short description, phenomenon, cover alt, topic, age group, difficulty, minutes, status, sort order, and `needs_adult`, shown only on the detail page). Its row also holds these `jsonb` columns, all `not null`:

  | Column | Shape |
  | ------ | ----- |
  | `translations` | `{ "fr": { name, short_description, phenomenon, cover_image_alt }, "vi": { … } }`, every field optional |
  | `materials` | `[{ material: "<material slug>", amount, translations: { fr: { amount } } }]`, in display order. The slug must exist in `material` and appear once. `amount` is free text, 1–60 or `null` |
  | `steps` | `[{ text, translations: { fr: { text } } }]`, text 1–300. In the API, `position` is the index + 1 |
  | `safety` | Same shape as `steps`, text 1–200. Added by the [experiment detail spec](../specs/experiment-detail.md#data-model) |

- **`material`:** a shared catalogue of `ingredient` and `equipment`, like `device` for case studies, with a `translations` map (`{ fr?: { name? }, vi?: … }`).
- **Images:** the cover and the material views live in `experiment_image`, keyed by `cover` or `material/<slug>/<view>`. See [images.md](images.md).
- **Translations:** the rules in [translations.md](translations.md): only `fr` and `vi`, and English as the fallback for each field.

The database checks only the top-level type of each `jsonb` column. The content validator (`server/src/content/validate.ts`) checks slugs, duplicates and lengths, and `content.integration.test.ts` runs it on the seeds.

The first content is [docs/experiments/001-mini-volcano.md](../experiments/001-mini-volcano.md).
