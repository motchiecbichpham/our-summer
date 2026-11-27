# Data model: Experiment (Chemistry Lab)

Status: **approved and built 2026-11-22** (migrations `009_experiments.sql`, `010_experiment_detail.sql`, and `012_content_objects.sql`, which folded the lists and translations into the row). The virtual lab (`017_lab_practice.sql`, 2026-11-23) added `material.lab`, `experiment.practice` and `experiment_progress`

The full column list, the constraints and the reasons behind them are in the [Chemistry Lab list spec](../specs/chemistry-lab-list.md#data-model). In short:

```text
experiment
   materials[].material ┄┄> material.slug
```

- **`experiment`:** one experiment (name, short description, phenomenon, cover alt, topic, age group, difficulty, minutes, status, sort order, and `needs_adult`, shown only on the detail page). Its row also holds these `jsonb` columns, all `not null`:

  | Column | Shape |
  | ------ | ----- |
  | `translations` | `{ "fr": { name, short_description, phenomenon, cover_image_alt }, "vi": { … } }`, every field optional |
  | `materials` | `[{ material: "<material slug>", quantity, unit, amount, translations: { fr: { amount } } }]`, in display order. The slug must exist in `material` and appear once; the admin picks it from the Device Hub lab shelf, and saving makes the `material` row from the hub object when there is none. `quantity` (above 0, at most 1000) and `unit` (`piece`, `cup`, `tbsp`, `tsp`, `drop`, `squirt`, `splash`, `pinch`, `ml`, `g`) are both set or both `null`; the client words them in the reader's language ("2 tablespoons"). `amount` is a free note, 1–60 or `null`, shown after the quantity |
  | `steps` | `[{ text, translations: { fr: { text } } }]`, text 1–300. In the API, `position` is the index + 1 |
  | `safety` | Same shape as `steps`, text 1–200. Added by the [experiment detail spec](../specs/experiment-detail.md#data-model) |

- **`experiment.practice`** (`jsonb`, `not null`, default all lists empty): the virtual lab, from the [experiment practice spec](../specs/experiment-practice.md#data-model). An experiment whose `goal` is empty has no lab yet.

  | Key | Shape |
  | --- | ----- |
  | `items` | `[{ material, needed, quantity }]`, the shelf in order (substances first, then tools). `needed: false` marks an extra item; it is never sent to the client |
  | `start` | Lab facts already on the bench at the start (only `place` facts) |
  | `goal` | `[{ step, action, subject, target, instance, min_units, max_units }]`. `action` is `place`, `add` or `stir`; `subject` and `target` are material slugs (`target` null for a `place` on the table); `step` is an index + 1 into `steps`. `instance` (optional, adds and stirs only) pins the row to one of several containers (cup 2 of 4); missing or null means any one. A step with no rows happens off the bench and is ticked once the steps before it are |
  | `reactions` | `[{ effect, is_goal, inputs: [{ material, min_units }], colour_token }]`, exactly one `is_goal`, whose inputs the goal rows put into one container. `colour_token` (optional, a `--color-3d-*` token) is the colour the mix turns while the reaction plays (red cabbage turning pink or green) |

- **`material.lab.hub_device`**: the slug of the Device Hub object (lab shelf) the bench draws the item with, ingredients and equipment alike (renamed from `lab.model` on 2026-11-24, when the built-in tools and containers were dropped). The validator checks the object is on the hub's lab shelf; a container or surface also needs an OPENING marker on its model.

- **`material`:** a shared catalogue of `ingredient` and `equipment`, like `device` for case studies, with a `translations` map (`{ fr?: { name? }, vi?: … }`).
- **`material.lab`** (`jsonb`, nullable): what the item is and does on the lab bench. Null means it can't appear in the lab.

  | Key | Shape |
  | --- | ----- |
  | `roles` | Non-empty subset of `substance`, `container`, `measure`, `surface`, `stirrer` |
  | `form`, `unit` | For a substance: `powder` / `liquid` / `gel` / `solid`, and `tbsp` / `tsp` / `drop` / `squirt` / `splash` / `piece` |
  | `measure` | The slug of the measure it needs (a tablespoon), or absent |
  | `capacity` | For a container: how many units it holds |
  | `colour_token` | A `--color-3d-*` token for a substance that tints |
  | `hub_device` | The Device Hub object it is drawn with |
  | `description`, `translations` | The tooltip's "What it is", 1–200, with `{ fr: { description } }` |

- **`experiment_progress`:** one row per student and experiment, like `case_study_progress` with the simulation columns: `status`, `started_at`, `last_opened_at`, `finished_at`, `bench` (the lab facts, null for the start bench), `bench_version`, `active_seconds`, `last_tick_at`, `mistakes`, `attempt`, `attempt_finished_at`, `best_seconds`. Primary key `(user_id, experiment_id)`, cascade delete with both.
- **Images:** the cover is on the row (`cover_image`), and the material views are drawn from the model of the Device Hub object with the same slug. See [images.md](images.md).
- **Translations:** the rules in [translations.md](translations.md): only `fr` and `vi`, and English as the fallback for each field.

The database checks only the top-level type of each `jsonb` column, plus the shape of `material.lab` (roles, a substance's form and unit, a container's capacity, the colour token) and the goal units (`max_units ≥ min_units ≥ 1`). The content validator (`server/src/content/validate.ts`) checks slugs, duplicates and lengths, and the lab's references (every shelf item has `lab`, measures are on the shelf, goal steps exist, add targets are containers, one goal reaction reachable by the goal rows), and `content.integration.test.ts` runs it on the seeds.

The first content is [docs/experiments/001-mini-volcano.md](../experiments/001-mini-volcano.md).
