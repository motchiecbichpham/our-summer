# Feature spec: Experiment detail page

Status: **draft 2026-11-22**, waiting for review. Open choices are listed under "Decisions to take".

Builds on:
- [Chemistry Lab list spec](chemistry-lab-list.md): cards link to `/chemistry-lab/:slug`, which shows "Coming soon" today. The experiment tables (`experiment`, `material`, `experiment_material`, `experiment_step` and their translations) already exist.
- [Case study detail spec](case-study-detail.md): the page layout, the CTA side bar, the social proof lines, the sign-in gate and the states. This spec reuses them and only lists what is different.
- [Experiment data model](../data-model/experiment.md) and [translations](../data-model/translations.md): EN in the main tables, FR and VI in `*_translation` tables, fallback field by field.
- First content: [Experiment 1: Mini volcano](../experiments/001-mini-volcano.md).
- Next: [Experiment practice spec](experiment-practice.md), the virtual lab that the CTA opens.

## Goal

A student clicks an experiment card and lands on everything they need to understand and try it:
- what they will need (ingredients and equipment, with amounts)
- how to stay safe
- the steps, in order
- what happens and why

A side bar invites them to try it in the **virtual lab** first. Trying it needs an account, as for case studies.

## Out of scope

- **The virtual lab itself.** The CTA leads to `/chemistry-lab/:slug/practice`, specified in the [experiment practice spec](experiment-practice.md). Until that is built, the page is a "Coming soon" placeholder, as the case practice was.
- **3D on the detail page.** Case studies show their devices in 3D; experiments show their materials as a list with icons for now. 3D materials arrive with the practice (bench models), and a "Meet the materials" viewer can reuse them later.
- **Videos or photos of each step.** Only the cover image for now. Step photos can be added later with an optional `image_url` on `experiment_step`.
- **Printing** a sheet of the experiment.
- **Linking experiments to case studies.**
- **Admin screens.** Content is added with SQL seed files.

## Page layout

### Desktop (1024px and wider)

```text
┌ header (fixed) ──────────────────────────────────────────────────────────────┐
├──────────────────────────────────────────────────────────────────────────────┤
│ ← Back to the Chemistry Lab                                                  │
│ ┌ main column (max 760px) ──────────────────────┐ ┌ side bar (320px, sticky)┐ │
│ │ [cover image 16:9, topic pill]                │ │ TRY IT FIRST            │ │
│ │ 15 min · 3 steps · Primary · Beginner         │ │ Do the experiment in    │ │
│ │ Mini volcano                                  │ │ the virtual lab, then   │ │
│ │ Mix baking soda and vinegar in a bottle and   │ │ try it for real.        │ │
│ │ watch coloured foam "lava" pour out.          │ │                         │ │
│ │                                               │ │ ⏱ 15 min  ● 5 materials │ │
│ │ WHAT YOU NEED                                 │ │ ✦ Things from the house │ │
│ │ Ingredients              Equipment            │ │                         │ │
│ │ ● Baking soda  2–3 tbsp  ■ Bottle or cup      │ │ Be one of the first to  │ │
│ │ ● Food colouring  drops                       │ │ try this experiment.    │ │
│ │ ● Dish soap  a little                         │ │                         │ │
│ │ ● Vinegar                                     │ │ [ Try it in the lab → ] │ │
│ │                                               │ │ Free account · progress │ │
│ │ ⚠ STAY SAFE           (warn callout, list)    │ │ saved                   │ │
│ │                                               │ └─────────────────────────┘ │
│ │ STEPS                                         │                             │
│ │ ① Put 2–3 tablespoons of baking soda…        │                             │
│ │ ② Add a few drops of food colouring…         │                             │
│ │ ③ Slowly pour in the vinegar.                │                             │
│ │                                               │                             │
│ │ 💡 WHAT HAPPENS AND WHY  (insight callout)     │                             │
│ │   [ Show the answer ]  → phenomenon           │                             │
│ │                                               │                             │
│ │ TRY IT FIRST   short text + [Try it in the lab →]                           │
│ └───────────────────────────────────────────────┘                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Side bars:** the global nav side bar stays on the left, with **Chemistry Lab** active. The CTA side bar is on the right and stays in view while the main column scrolls, as on the case page.
- **Small screens (under 1024px):** as on the case page: the CTA card moves under the title, and a slim sticky bottom bar with "Try it in the lab →" appears once it scrolls out of view.

## Sections

| # | Section | Content | Notes |
| - | ------- | ------- | ----- |
| 1 | Back link | "← Back to the Chemistry Lab" (`lab.backToList`) | Returns to the list with the student's search, filters and page (router `state`, as today). Otherwise goes to `/chemistry-lab` |
| 2 | Header | Cover (16:9, letter fallback), topic pill (`topic.*`), then a meta line: minutes · steps · age group · difficulty. Then the name (`h1`) and `short_description` | Same header component as the case page, without the kit line |
| 3 | What you need | Materials in two columns: **Ingredients** and **Equipment**, each in `position` order. Each row: kind mark (● mint / ■ blue, as on the card), name, `amount` when set | One column under 640px (container query), ingredients first. A kind with no material is hidden |
| 4 | Stay safe | `experiment_safety` notes in a `warn` callout, as a bulleted list. When `needs_adult` is true, the first line reads "Ask an adult to help you." (see "Data model") | Hidden when the experiment has no safety note and doesn't need an adult |
| 5 | Steps | `experiment_step` in `position` order, as an ordered list (`<ol>`) with numbered circles | Each step's text is one paragraph |
| 6 | What happens and why | `phenomenon` in an `insight` callout, **hidden behind "Show the answer"** (see below) | |
| 7 | Try it first | One line, "See it happen in the virtual lab before you try it at home.", and the second CTA | |

The page title (`document.title`) becomes "<experiment name> · Our Summer".

### "Show the answer"

The phenomenon is the result of the experiment. Showing it straight away spoils the surprise of the virtual lab, so it starts folded:

- The callout shows its title, "What happens and why", the line "Guess first: what do you think will happen?" and a **Show the answer** button (`ghost`).
- Pressing it reveals `phenomenon` in place. The button has `aria-expanded`, and the text region is linked with `aria-controls`.
- Once the student has finished the experiment in the lab (`myStatus = 'finished'`), it starts open.
- The choice isn't saved: a reload folds it again (unless finished).

## Side bar: the CTA

Same structure and styles as the case page. Only the copy changes.

| Part | Copy (EN, translated in FR and VI) |
| ---- | ----------------------------------- |
| Eyebrow | TRY IT FIRST |
| Lead | "Do the experiment in the virtual lab, then try it for real." |
| Facts | "⏱ {n} min", "● {n} materials", "✦ Things from around the house" (primary only) |
| Social proof | As the case page's table, with "experiment" wording: "Be one of the first to try this experiment.", "{n} students have tried this experiment.", "{n}+ students have tried this experiment." |
| Button | **Try it in the lab →** (pop style, full width) |
| Reassurance | "Free account · your progress is saved" |

- `learnerCount` is the number of different students with an `experiment_progress` row (see the [practice spec](experiment-practice.md)). Until that table exists it is `0`.
- **Signed in**, the button follows the student's state, as for case studies: **Try it in the lab →** (no row), **Continue in the lab →** (`in_progress`), **Try it again** (`finished`, `ghost`).
- "Things from around the house" shows on primary experiments only: older students' experiments also use things like iodine, dilute acid or a multimeter.
- An experiment with no virtual lab (`hasLab: false`: it needs heat or wiring) shows no CTA, sticky bar or "Try it first" card.

## Sign-in gate

Exactly as the case page, with the experiment's URLs:

| Student | Clicks "Try it in the lab" | Result |
| ------- | -------------------------- | ------ |
| Signed in | → | Goes to `/chemistry-lab/:slug/practice` |
| Not signed in | → | The sign-in dialog: **"Sign in to try the experiment"**, "Your progress is saved to your account.", **Sign in** and **Not now** |
| Not signed in | Opens `/chemistry-lab/:slug/practice` directly | Redirected to `/sign-in?next=/chemistry-lab/:slug/practice` |

- `SignInGate` takes its title and body as props instead of reading the case texts, so both pages share it.
- `safeNext` is unchanged.
- **Sign-in page:** when `next` points to a lab practice page, the context line reads "Sign in to try the experiment." and the back link "← Back to the experiment".

## Data model

Migration `server/db/migrations/010_experiment_detail.sql`, safe to run twice. It adds what the detail page shows and the list didn't need: safety.

### New column on `experiment`

| Column | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `needs_adult` | `boolean` | `false` | The experiment needs an adult's help (heat, a sharp tool, something to keep from small children). Shown only on the detail page, never on the card (list spec decision 3 stays) |

### Table `experiment_safety`

One note per row, so notes can be translated and ordered like steps.

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `experiment_id` | → `experiment.id` | yes | Cascade delete |
| `position` | `smallint`, ≥ 1 | yes | Unique per experiment |
| `text` | `text`, 1–200 | yes | One short instruction, e.g. "Do it on a tray or in the sink." |

### Translations

| Table | Key | Text columns |
| ----- | --- | ------------ |
| `experiment_safety_translation` | `(safety_id, lang)` | `text` |

Same rules as [translations.md](../data-model/translations.md). Add both tables to [docs/data-model/experiment.md](../data-model/experiment.md).

### Seeds

- `server/db/seeds/010_mini-volcano-safety.sql`: the mini volcano's safety notes in EN, FR and VI, `needs_adult = false`. `on conflict do nothing`.
- Add a "Safety" section to [001-mini-volcano.md](../experiments/001-mini-volcano.md) with the same table. **Proposed text, to review** (the VI source didn't include safety):

| # | EN | FR | VI |
| - | -- | -- | -- |
| 1 | Do it on a tray or in the sink: the foam spills over. | Fais-le sur un plateau ou dans l'évier : la mousse déborde. | Làm trên khay hoặc trong bồn rửa: bọt sẽ trào ra ngoài. |
| 2 | Keep the vinegar away from your eyes. If it splashes, rinse with water. | Garde le vinaigre loin de tes yeux. S'il éclabousse, rince à l'eau. | Giữ giấm xa mắt. Nếu bị bắn vào, rửa ngay bằng nước. |
| 3 | Don't drink or taste the mixture. | Ne bois pas et ne goûte pas le mélange. | Không uống hay nếm hỗn hợp. |
| 4 | Food colouring can stain: wear old clothes. | Le colorant peut tacher : mets de vieux vêtements. | Phẩm màu có thể làm bẩn: mặc quần áo cũ. |

- The integration tests' drop list adds `experiment_safety_translation` and `experiment_safety`.

## API

### `GET /api/experiments/:slug?lang=en|fr|vi`

Everything the page needs, in `lang` with English as the fallback, field by field:

```json
{
  "id": 1,
  "slug": "mini-volcano",
  "name": "Mini volcano",
  "shortDescription": "Mix baking soda and vinegar in a bottle and watch coloured foam \"lava\" pour out.",
  "coverImage": { "url": "/api/experiments/mini-volcano/images/cover?v=ba4edff507d3", "alt": "A bottle overflowing with coloured foam on a tray" },
  "topic": "acid_base",
  "ageGroup": "primary",
  "difficulty": 1,
  "estimatedMinutes": 15,
  "phenomenon": "The foam \"lava\" rises and pours out. …",
  "needsAdult": false,
  "materials": [
    { "slug": "bottle-or-cup", "name": "Bottle or cup", "kind": "equipment", "amount": null },
    { "slug": "baking-soda", "name": "Baking soda", "kind": "ingredient", "amount": "2–3 tablespoons" }
  ],
  "steps": [ { "position": 1, "text": "Put 2–3 tablespoons of baking soda in the bottle." } ],
  "safety": [ { "position": 1, "text": "Do it on a tray or in the sink: the foam spills over." } ],
  "learnerCount": 0,
  "myStatus": null
}
```

**Rules**
- **Not found:** an unknown slug, a draft experiment or a malformed slug all return `404` with `{ "error": "Experiment not found" }`. Drafts never leak.
- **Validation:** `lang` with the shared `parseLang`; anything else returns `400`.
- **Ordering:** materials, steps and safety notes by `position`. `amount` may be `null`; `safety` may be `[]`.
- **`stepCount`** is not returned: the client counts `steps`.
- **`myStatus`:** the signed-in student's `experiment_progress` status, or `null` (signed out, or no row). Until the practice spec's table exists, always `null`. The route reads the session without requiring it, as the case detail route does.
- **At most 5 queries:** the experiment (with its translation), the materials (with both translations), the steps, the safety notes, and the progress (`learnerCount` and `myStatus` in one query).
- **Database failure:** `500` with `{ "error": "Could not load the experiment" }`, the real error only logged.

### Server files

| File | What it is |
| ---- | ---------- |
| `server/src/routes/experiments.ts` | Adds `GET /:slug` (slug validated with the same pattern as case studies) |
| `server/src/db/experiments.ts` | `getPublishedExperiment(slug, lang, userId)`, with the `coalesce` fallback as in the list |
| `server/src/types/experiment.ts`, `client/src/api/types.ts` | `ExperimentDetail`, `ExperimentDetailMaterial`, `ExperimentStep`, `ExperimentSafetyNote`, kept in sync |

## Frontend

### Client files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/ExperimentPage.tsx` | Replaces the placeholder: loads the experiment, renders the sections, states and title |
| `client/src/components/lab/detail/MaterialsList.tsx` | "What you need", two columns |
| `client/src/components/lab/detail/SafetyCallout.tsx` | "Stay safe" |
| `client/src/components/lab/detail/StepList.tsx` | Numbered steps |
| `client/src/components/lab/detail/AnswerReveal.tsx` | "What happens and why" with **Show the answer** |
| `client/src/components/caseStudies/detail/MissionCta.tsx`, `StickyCtaBar.tsx` | Reused: take their texts, facts, button label and target URL as props. Move them to `client/src/components/detail/` if that keeps the imports clearer |
| `client/src/components/auth/SignInGate.tsx` | Takes title and body as props |
| `client/src/pages/LabPracticePage.tsx` | "Coming soon" placeholder for `/chemistry-lab/:slug/practice` until the practice spec is built, behind `RequireSession` |
| `client/src/api/experiments.ts` | Adds `fetchExperiment(slug, lang, signal)` |
| `client/src/App.tsx` | Adds the `/chemistry-lab/:slug/practice` route |

- The header (cover, pill, meta, title) and the story-section heading style are shared with the case page. Extract a `DetailHeader` if the case page's header can't take a missing kit line cleanly.
- **i18n:** every new text in `messages.ts` with `en`, `fr`, `vi`: section titles, Ingredients/Equipment headings, "Ask an adult to help you.", "Guess first…", Show the answer, CTA eyebrow, lead, facts, button labels for the three states, social proof (three lines), reassurance, "Try it first" line, sign-in dialog title and body, sign-in context line and back link, and the states below.
- **Styling:** tokens only, with the existing `card`, `callout`, `pill` and `btn--pop` / `btn--ghost` styles. New BEM classes under `experiment` (`experiment__materials`, `experiment__steps`, `experiment__step-number`). No new dependencies.

### States

| State | Shows |
| ----- | ----- |
| Loading | A skeleton of the header and two text blocks (as the case page) |
| 404 | "We couldn't find this experiment." with a link to the Chemistry Lab |
| Error | `warn` callout "We couldn't load the experiment." with **Try again** |
| Language switch | Reloads the experiment in the new language; the answer folds again unless finished |

## Acceptance criteria

### Database and API

1. `npm run db:migrate` and `npm run db:seed` add `needs_adult`, `experiment_safety` and its translation, and the mini volcano's 4 safety notes in EN, FR and VI. Running them again changes nothing and doesn't fail. A note over 200 characters or a duplicate position fails to insert.
2. `GET /api/experiments/mini-volcano` returns every field above: 5 materials in order with their amounts (`null` for the bottle and the vinegar), 3 steps, 4 safety notes, the phenomenon, `needsAdult: false`, `learnerCount: 0`, `myStatus: null`.
3. `?lang=fr` and `?lang=vi` return the translated name, description, phenomenon, material names, amounts, steps and safety notes. A field without a translation comes back in English.
4. An experiment set to draft, an unknown slug and `../etc` each return `404`. `lang=de` returns `400`.
5. One request runs at most 5 SQL queries.

### Page

6. Clicking the mini volcano card, or pressing Enter on it, opens its detail page. "← Back to the Chemistry Lab" returns to the list with the same search, filters and page.
7. The page shows every section in the order of the table. Ingredients and equipment are in two columns at 1440px and one at 375px, with their amounts. An experiment without safety notes and without `needs_adult` shows no empty callout; one with `needs_adult` starts its callout with "Ask an adult to help you."
8. The phenomenon is hidden until **Show the answer** is pressed, by mouse or keyboard, and screen readers hear the change (`aria-expanded`).
9. At 1440px the CTA side bar stays visible while scrolling. At 375px it sits under the title, and the sticky bottom bar appears once it scrolls away. Nothing scrolls sideways.
10. Signed out, **Try it in the lab** opens the sign-in dialog with the experiment wording. **Sign in** goes to `/sign-in?next=%2Fchemistry-lab%2Fmini-volcano%2Fpractice`, whose page shows "Sign in to try the experiment." and "← Back to the experiment". Opening the practice URL directly while signed out redirects there too.
11. Signed in, the button goes to `/chemistry-lab/mini-volcano/practice` (the placeholder for now).
12. The case study detail page still works as before (shared CTA, bar and dialog).
13. Light and dark themes look right. Everything works in EN, FR and VI, and switching language reloads the content.
14. `npm test`, `npm run build` and `npm run lint` pass. No raw hex outside `tokens.css`.

## Testing

- **Server integration:** AC 1–5, against `TEST_DATABASE_URL`.
- **Client unit:** the experiment social proof wording (0, 9, 10, 99, 100, 250, 1,234), the CTA label per `myStatus`, and splitting materials into the two columns.
- **Client component:** `AnswerReveal` folded and open (`myStatus = 'finished'`), rendered with `react-dom/server`.
- **By hand in the browser:** AC 6–13, at 1440, 1024 and 375px.

## Decisions to take

1. **Hide the phenomenon behind "Show the answer"?** Proposed yes, so the virtual lab keeps its surprise. Alternative: show it openly at the end of the page.
2. **Safety as its own table** (proposed) vs. one free-text `safety` column on `experiment`. The table matches steps and translates line by line.
3. **`needs_adult` on the detail page only.** The list spec decided no badge on the card; this keeps that decision but still tells the student on the page.
4. **Safety text for the mini volcano:** the proposed EN, FR and VI lines above need review.
5. **CTA wording:** "Try it in the lab →" (proposed) vs. "Start the experiment →".
