# Feature spec: Chemistry Lab list

Status: **built 2026-11-22**

Builds on:
- [Home page spec](home-page.md): the header bar and the nav.
- [Case study list spec](case-study-list.md): the grid, the card, pagination, the URL page number and the states. This spec reuses them and only lists what is different.
- [Search and filters spec](case-study-search-filters.md): search, filter menus, chips, URL params and `lang`. Same behaviour here, with materials instead of devices.
- [Translations data model](../data-model/translations.md): EN in the main tables, FR and VI in `*_translation` tables, fallback field by field.
- First content: [docs/experiments/001-mini-volcano.md](../experiments/001-mini-volcano.md).

## Goal

The third nav tab, until now a placeholder called "Device Lab", becomes the **Chemistry Lab**. It lists small, safe chemistry experiments that students can do at home with kitchen materials, for example the mini volcano (baking soda + vinegar). The list looks and works like the case study list: a grid of cards, a search field, filters, pagination and shareable URLs.

## Out of scope

- The experiment detail page (steps, explanation, safety). Clicking a card goes to `/chemistry-lab/:slug`, which shows the existing "Coming soon" placeholder until the detail spec is written.
- 3D or simulation of experiments, the coach, and practice progress for experiments.
- Linking experiments to case studies.
- Admin screens. Content is added with SQL seed files.
- A Type (topic) filter and student-chosen sorting, as for case studies.

## Rename and routing

| | EN | FR | VI |
| - | -- | -- | -- |
| `nav.lab` | Chemistry Lab | Labo de chimie | Lab hoá học |

- **Nav item:** `{ id: 'lab', labelKey: 'nav.lab', icon: 'flask', to: '/chemistry-lab' }`. Add a `flask` icon to `Icon.tsx` (same stroke style as the other icons). The item stops being a "Coming soon" button.
- **Routes:**

| Route | Page |
| ----- | ---- |
| `/chemistry-lab` | Chemistry Lab list, nav item `lab` active |
| `/chemistry-lab/:slug` | "Coming soon" placeholder, nav item `lab` active |

- Update the home page spec's nav list ("Device Lab" → "Chemistry Lab") and the search spec's out-of-scope line, so the docs agree.

## Data model

This feature creates the whole experiment model, including what only the detail page will show (steps, explanation), so the detail spec doesn't need another migration. The list only reads some of it.

```text
experiment_step * ──── 1 experiment 1 ──── * experiment_material * ──── 1 material
```

Experiments get their own tables instead of reusing `case_study`: they have no story, characters, kit, devices or location, and they have materials and steps.

### Table `experiment`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `slug` | `text`, unique | yes | e.g. `mini-volcano`. Lowercase letters, digits and `-` |
| `name` | `text`, 1–80 | yes | e.g. "Mini volcano" |
| `short_description` | `text`, 1–240 | yes | One or two sentences for the card |
| `phenomenon` | `text`, 1–500 | yes | What the student sees and why, for the detail page |
| `cover_image_alt` | `text` | yes | As for case studies. The cover itself is in `experiment.cover_image`, see [images.md](../data-model/images.md) |
| `topic` | `text`, enum | yes | `acid_base`, `gases`, `colour_change`, `mixtures`, `crystals`. Shown as the pill on the cover |
| `age_group` | `text`, enum | yes | `primary`, `secondary`, `high_school` (same values as case studies) |
| `difficulty` | `smallint`, 1–3 | yes | Same meaning as case studies |
| `estimated_minutes` | `smallint`, > 0 | yes | |
| `status` | `text`, enum | yes | `draft` or `published` |
| `created_at`, `updated_at` | `timestamptz` | yes | `updated_at` trigger as for `case_study` |

Check constraints for every enum and range, and an index on `(status, created_at, id)` (lists are oldest first; `sort_order` was dropped in migration 021).

### Table `material`

A shared catalogue, like `device`, so "Vinegar" is described once and can be filtered across experiments.

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | |
| `slug` | `text`, unique | yes | e.g. `baking-soda` |
| `name` | `text`, 1–60 | yes | e.g. "Baking soda" |
| `kind` | `text`, enum | yes | `ingredient` (goes into the reaction) or `equipment` (bottle, cup, spoon) |
| `created_at`, `updated_at` | `timestamptz` | yes | |

### Table `experiment_material`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `experiment_id` | → `experiment.id` | yes | Cascade delete |
| `material_id` | → `material.id` | yes | Restrict delete |
| `position` | `smallint`, ≥ 0 | yes | Order on the card and the detail page |
| `amount` | `text`, 1–60 | no | Free text, e.g. "2–3 tablespoons", "a few drops" |

Primary key `(experiment_id, material_id)`, unique `(experiment_id, position)`.

### Table `experiment_step`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | |
| `experiment_id` | → `experiment.id` | yes | Cascade delete |
| `position` | `smallint`, ≥ 1 | yes | Unique per experiment |
| `text` | `text`, 1–300 | yes | One instruction |

### Translations

Same rules as [translations.md](../data-model/translations.md): only `fr` and `vi`, every text column optional, fallback to English field by field.

| Table | Key | Text columns |
| ----- | --- | ------------ |
| `experiment_translation` | `(experiment_id, lang)` | `name`, `short_description`, `phenomenon`, `cover_image_alt` |
| `material_translation` | `(material_id, lang)` | `name` |
| `experiment_material_translation` | `(experiment_id, material_id, lang)` | `amount` |
| `experiment_step_translation` | `(step_id, lang)` | `text` |

Add a section to `docs/data-model/` (`experiment.md`) with these tables once approved.

### Migration and seeds

- `server/db/migrations/009_experiments.sql`: every table above, with constraints, index and trigger. Safe to run twice.
- `server/db/seeds/009_mini-volcano.sql`: the materials and the mini volcano in EN, FR and VI, from [001-mini-volcano.md](../experiments/001-mini-volcano.md). `on conflict do nothing`.

## API

### `GET /api/experiments`

Same query parameters and rules as `GET /api/case-studies`, with `material` instead of `device`:

| Name | Rules |
| ---- | ----- |
| `page`, `pageSize` | As case studies (1+, 1–48, default 12) |
| `q` | Trimmed, up to 100 characters. Matches `name`, `short_description` and the names of the experiment's materials, ignoring case and accents, with `%`, `_` and `\` escaped |
| `age` | `primary`, `secondary`, `high_school`, comma list |
| `difficulty` | 1, 2, 3, comma list |
| `material` | Material slugs, comma list. Any of them matches. Unknown slugs match nothing, with no error |
| `lang` | `en`, `fr`, `vi`, default `en`. Search and returned text use this language with the English fallback |

Within one filter, any option matches; across filters, all must match. Bad values return `400` with an `error` message. Only published experiments are returned or counted, ordered by `sort_order`, then `id`.

**200 response**

```json
{
  "items": [
    {
      "id": 1,
      "slug": "mini-volcano",
      "name": "Mini volcano",
      "shortDescription": "Mix baking soda and vinegar in a bottle and watch coloured foam \"lava\" pour out.",
      "coverImage": { "url": "/api/experiments/mini-volcano/images/cover?v=ba4edff507d3", "alt": "A bottle overflowing with red foam on a tray" },
      "topic": "acid_base",
      "ageGroup": "primary",
      "difficulty": 1,
      "estimatedMinutes": 15,
      "stepCount": 3,
      "materials": [
        { "slug": "bottle-or-cup", "name": "Bottle or cup", "kind": "equipment" },
        { "slug": "baking-soda", "name": "Baking soda", "kind": "ingredient" }
      ]
    }
  ],
  "page": 1,
  "pageSize": 12,
  "total": 1,
  "totalPages": 1
}
```

- `phenomenon`, steps and amounts are left out; they are for the detail page.
- `materials` follow `position`.
- Errors: `500` with `{ "error": "Could not load experiments" }`, the real error only logged.
- At most 3 queries per request (count, page, materials for that page); count and page share one `where` builder.

### `GET /api/materials?lang=`

`{ "items": [ { "slug": "vinegar", "name": "Vinegar", "kind": "ingredient" } ] }`. Only materials used by at least one published experiment, ordered by name in `lang`. One query. `500` with `{ "error": "Could not load materials" }`; if it fails, the list still works and the Material filter is hidden.

### Server files

| File | What it is |
| ---- | ---------- |
| `server/src/routes/experiments.ts`, `server/src/routes/experimentFilters.ts` | Validation (reuses `parsePagination` and the shared list/`q`/`lang` helpers from `caseStudyFilters.ts`) |
| `server/src/routes/materials.ts` | New endpoint |
| `server/src/db/experiments.ts`, `server/src/db/materials.ts` | Queries, translation fallback with `coalesce` as in `caseStudies.ts` |
| `server/src/types/experiment.ts`, `client/src/api/types.ts` | `ExperimentSummary`, `ExperimentFilters`, `MaterialOption`, kept in sync |
| `server/src/index.ts` | Mounts `/api/experiments` and `/api/materials` |

If a helper in `caseStudyFilters.ts` or the `where` builder is needed by both lists, move it to a shared module rather than copying it.

## Frontend

### Page layout

```text
┌ header (fixed) ─────────────────────────────────────────────────────────────┐
├─────────────────────────────────────────────────────────────────────────────┤
│  CHEMISTRY LAB                                                              │
│  Small experiments with things from your kitchen.                           │
│  ● ingredient  ■ equipment                                                  │
│                                                                             │
│  [🔍 Search experiments…                ×] [Age group ▾] [Difficulty ▾] [Material ▾] │
│  (Beginner ×) (Vinegar ×)   Clear all                                       │
│  4 experiments                                                              │
│                                                                             │
│  ┌ card ────┐  ┌ card ────┐  ┌ card ────┐                                   │
│  └──────────┘  └──────────┘  └──────────┘                                   │
│                                                                             │
│  [← Previous] 1 [2] [Next →]                       Showing 1–4 of 4         │
└─────────────────────────────────────────────────────────────────────────────┘
```

Same container, columns, gaps, toolbar layout, chips, result count (`aria-live`), small-screen Filters panel and pagination as the case study list.

### Card (`ExperimentCard`)

```text
┌──────────────────────────────┐
│ cover image 16:9             │
│              [Acids & bases] │  topic pill
├──────────────────────────────┤
│ 3 steps · 15 min             │  meta line
│ Mini volcano                 │  name, 2 lines
│ Mix baking soda and vinegar  │  short description, 3 lines
│ in a bottle and watch…       │
│ [■ Bottle or cup]            │  material pills, 2 rows
│ [● Baking soda] [● Vinegar] [+2] │
└──────────────────────────────┘
```

- Same structure, fixed height, hover, focus ring, letter fallback for a broken cover, and "up to 4, else 3 + '+N more' with a tooltip" rule as `CaseStudyCard`. The whole card links to `/chemistry-lab/:slug`.
- **Meta line:** "{n} steps · {m} min" (singular "1 step").
- **No kit line.** The 3 lines it used are not reserved.
- **Material pills:** `ingredient` = mint, `equipment` = blue, using the existing tokens. The legend shows these two kinds.
- `ageGroup` and `difficulty` are not shown on the card, as for case studies.
- Before writing a second card, extract the shared card shell (cover, pill, clamped text, pill rows) from `CaseStudyCard` if it keeps both components simpler.

### Search, filters and URL

Exactly as the [search and filters spec](case-study-search-filters.md), with:

| Case studies | Chemistry Lab |
| ------------ | ------------- |
| Device filter, `device=` | **Material** filter, `material=` (slugs, A–Z, with the kind colour dot) |
| Searches name, description, location, device names | Searches name, description, material names |
| `/case-studies?…` | `/chemistry-lab?q=vinegar&age=primary&difficulty=1&material=baking-soda&page=2` |

Param order in the URL: `q`, `age`, `difficulty`, `material`, `page`. Same debounce (300ms, Enter runs at once), history rules (filters push, typing replaces), bad-value cleanup, back-to-page-1 on change, and language rule (`lang` sent with every request, not in the URL; switching language re-runs the search).

### States

| State | Text |
| ----- | ---- |
| Loading | Skeletons on first load, faded cards afterwards. Screen readers: "Loading experiments" |
| Empty (none published) | "No experiments yet. Check back soon." |
| No matches | "No experiments match your search." with **Clear search and filters** |
| Page past the end | "This page doesn't exist." with a link to page 1 |
| Error | Warn callout "We couldn't load the experiments." with **Try again** |

### Client files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/LabPage.tsx` | Reads the URL, loads data, states, toolbar, grid, pagination |
| `client/src/components/lab/ExperimentCard.tsx`, `ExperimentCardSkeleton.tsx`, `MaterialLegend.tsx`, `LabToolbar.tsx` | List pieces |
| `client/src/components/lab/experimentQuery.ts` | URL parse/write, like `caseStudyQuery.ts` (share code where it is the same) |
| `client/src/api/experiments.ts` | `fetchExperiments({ query, lang, signal })`, `fetchMaterials({ lang, signal })`, with `AbortController` |
| `client/src/components/ui/` | `SearchField`, `FilterMenu`, `Pagination`, `Pill` reused unchanged |
| `client/src/App.tsx`, `navItems.ts`, `Icon.tsx` | Routes, nav item, `flask` icon |

- **i18n:** every new text in `messages.ts` with `en`, `fr`, `vi`: `nav.lab` (renamed), the page title and intro, the legend, `lab.searchLabel`/placeholder, the Material filter name, `topic.*`, `materialKind.*`, step count singular/plural, result count singular/plural, and all state texts.
- **Styling:** tokens only, BEM classes, no new dependencies.

## Acceptance criteria

### Database and API

1. `npm run db:migrate` and `npm run db:seed` create the 6 experiment tables and the mini volcano in EN, FR and VI. Running them again changes nothing and doesn't fail.
2. A bad `topic`, `kind`, `status`, `difficulty` 4, a `name` over 80 characters or a duplicate slug fails to insert.
3. After `npm run db:seed`, `GET /api/experiments` returns the published experiments in the shape above; an experiment set to draft never appears.
4. `?q=giam&lang=vi` and `?q=vinegar` both find the mini volcano; `?q=VINEGAR` gives the same as `?q=vinegar`; `?q=100%25` matches only the literal text.
5. `?material=vinegar,baking-soda` returns experiments using either; `?age=primary&difficulty=1` returns only those that are both; an unknown material returns `items: []`.
6. `lang=fr` and `lang=vi` return translated names, descriptions and material names, with English for any missing field.
7. `q` over 100 characters, `age=adult`, `difficulty=4`, `lang=de`, `page=0` and `pageSize=49` each return `400`.
8. Each request runs at most 3 SQL queries. `GET /api/materials` lists only materials of published experiments, A–Z.

### Frontend

9. The nav shows **Chemistry Lab** / **Labo de chimie** / **Lab hoá học**, links to `/chemistry-lab` and is active on `/chemistry-lab` and `/chemistry-lab/:slug`.
10. The mini volcano card shows the topic pill, "3 steps · 15 min", the name, the description, and 3 material pills plus "+2 more" with the full list in its tooltip.
11. Clicking the card opens `/chemistry-lab/mini-volcano` with "Coming soon"; Back returns to the same list page and filters.
12. Search, filters, chips, Clear all, result count, pagination, URL sharing, Back behaviour, bad-param cleanup and language switching behave as in the case study search spec acceptance criteria 12–22, on `/chemistry-lab`.
13. All states in "States" look right, and Try again repeats the request.
14. At 1440, 1024 and 375px: 3, 2 and 1 columns, the Filters panel on mobile, no sideways scrolling.
15. Keyboard only works throughout; both themes look right; all text appears in EN, FR and VI.
16. `npm test`, `npm run build` and `npm run lint` pass; no raw hex outside `tokens.css`.

## Testing

- **Server unit:** `experimentFilters` validation (AC 7).
- **Server integration:** AC 1–6 and 8, against the test database.
- **Client unit:** `experimentQuery` round trips, bad values, param order.
- **Client component:** `ExperimentCard` material overflow and step-count text (AC 10), rendered with `react-dom/server`.
- **By hand:** AC 9, 11–15.

## Decisions (2026-11-22)

1. **Name:** Chemistry Lab / Labo de chimie / Lab hoá học.
2. **Route:** `/chemistry-lab` and `/chemistry-lab/:slug`. The nav id stays `lab`.
3. **Safety:** no badge on the list card and no `needs_adult` column. Safety belongs to the detail page.
4. **Topics:** `acid_base`, `gases`, `colour_change`, `mixtures`, `crystals`, unchanged for now.
5. **Mini volcano:** `primary`, difficulty 1, 15 minutes, 3 steps. The foam rising is the result, so it lives in `phenomenon`, not in the steps.

## Implementation notes (2026-11-22)

- The two lists share code instead of copying it:
  - Server: `server/src/routes/shared/listFilters.ts` holds `parseListFilters(query, slugParam)` and `parseLang`. `caseStudyFilters.ts` and `experimentFilters.ts` are thin wrappers.
  - Client: `client/src/lib/listQuery.ts` holds the URL codec (`createListQueryCodec('device' | 'material')`). The slug filter is called `slugs` in `ListQuery`.
  - Client: `components/lists/usePagedList.ts` (URL sync, request cancelling, focus on page change), `ListResults.tsx` (states, grid, pagination) and `ListToolbar.tsx`. `CaseStudyToolbar` and `LabToolbar` only pass their texts and filter options.
- The skeleton card reuses `CaseStudyCardSkeleton`, and the card reuses the `case-card` styles, so there is no new CSS.
- The tables are documented in [docs/data-model/experiment.md](../data-model/experiment.md).
