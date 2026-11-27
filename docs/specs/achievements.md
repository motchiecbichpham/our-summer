# Feature spec: Summer Stars, levels and the Achievements page

Status: **approved 2026-11-27**, not built. The calls made while writing are listed under "Calls made while writing (check these)".

Builds on:
- [Accounts and sign-in spec](accounts-sign-in.md): `app_user`, `requireUser`, `useSession()`, `ProfileMenu`.
- [Practice simulation spec](practice-simulation.md) and [Experiment practice spec](experiment-practice.md): the attempt, `mistakes`, `active_seconds`, `best_seconds`, `attempt_finished_at`, `saveBoard` / `saveBench` and the completion dialogs (`CompletionDialog`, `LabCompletionDialog`).
- [Profile spec](profile.md): it listed "Stats, badges, streaks" as out of scope. This spec adds stars, levels and level badges, and keeps everything else the profile decided (private, calm, no audience).
- Device Hub (`hub_device`, `hub_category.shelf`, `server/src/hub/render.ts`): the badge art.

## Goal

Students aged 11–15 get a reason to finish what they start and to replay a lab to do it better.

1. Finishing a case study or a lab earns **Summer Stars**, and the completion dialog **celebrates**: the stars count up, the level bar fills, and a level-up wakes a new toy.
2. Stars add up to **levels**. Each level has a **badge**: an original toy from the Our Summer toy box.
3. The **Achievements page** shows the toy box. Each badge the student hasn't earned yet has its own **progress bar**.

The psychology, in short: feedback straight after the effort (the dialog), a visible next goal that's close (progress bars, the endowed-progress effect of starting at level 1), rewards for **getting better**, not for grinding (replays pay only when you improve), and **mistakes don't cost anything** (no stars are ever taken away).

## Anti-goals

These would make the feature a failure even if it works:
- **Comparing students.** No leaderboards, no public profiles, no "top 10%". Stars are private, like the rest of the profile.
- **Anxiety loops.** No daily streaks, no "you'll lose your progress", no timers counting down, no losing stars.
- **Grinding.** Replaying the same lab without improving must not earn stars.
- **Filler.** No extra content made up to make levels reachable. With today's 4 labs and no cases, the top reachable level is 6 (see "Levels"). That's fine.
- **Using someone else's characters.** The toys are our own designs. "Toys that come alive" is the feel, not any film's characters, names or look.

## Out of scope

- Skill badges (first clean run, bounced back after a fail, hidden badges). See "Later".
- Streaks of any kind.
- Sound.
- Teacher or parent views.
- Stars for anything other than finishing an attempt (reading a case, opening the Guide, hints).

## Stars

### What earns stars

Stars are awarded **only on the server**, in the same transaction that marks an attempt as finished. That happens in `saveBoard` (`server/src/db/simulation.ts`) and `saveBench` (`server/src/db/labPractice.ts`) when `done` turns true. The client never says how many stars to give.

| Award | Key | Stars | When |
| ----- | --- | ----- | ---- |
| First finish, lab | `first` | 100 | The first attempt of this lab that the student finishes |
| First finish, case | `first` | 150 | The same, for a case study. Cases are longer than labs |
| Clean run | `clean` | 50 | A finished attempt with `mistakes = 0`. Once per lab or case, on whichever attempt it happens |
| Faster | `faster-1`, `faster-2`, `faster-3` | 25 each | A finished attempt whose `active_seconds` is at most 90% of the **previous** `best_seconds`. Up to 3 times per lab or case |

- One finished attempt can earn several awards. A first attempt with no mistakes earns `first` + `clean` (150 for a lab). It never earns `faster`, because there is no previous best.
- "Previous best" is `best_seconds` **before** this attempt's update. An attempt that ties or beats it by less than 10% earns nothing new. It still updates `best_seconds` as today.
- **Hints change nothing.** This keeps the coach spec's rule ("Hints change nothing in the time, mistakes or best time").
- **Maximum per lab:** 100 + 50 + 75 = **225**. **Per case:** 150 + 50 + 75 = **275**. Stars are finite for each piece of content, so the only way to more levels is new content or getting better.
- The `POST …/finish` routes (`finishCase`, `finishExperiment`) don't award stars. They only set the status, and nothing in the UI that matters for stars goes through them.

### Storage: `star_award`

New migration `023_star_awards.sql`:

```sql
create table if not exists star_award (
  user_id integer not null references app_user (id) on delete cascade,
  content_kind text not null check (content_kind in ('case', 'experiment')),
  content_slug text not null check (content_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  award text not null check (award in ('first', 'clean', 'faster-1', 'faster-2', 'faster-3')),
  stars integer not null check (stars > 0),
  awarded_at timestamptz not null default now(),
  backfilled boolean not null default false,
  primary key (user_id, content_kind, content_slug, award)
);
create index if not exists star_award_user_time_idx on star_award (user_id, awarded_at desc);
```

- **The primary key is the guard against double awards.** Inserts use `on conflict do nothing … returning *`, so two tabs or a retried request can't award twice. `StarResult.awards` is built from the rows actually returned, never from what the rules proposed.
- **No foreign key to the content, on purpose.** When an admin deletes a lab, the student keeps the stars they earned. The recent-stars list then shows "A lab that was removed" (see the page).
- `faster-n`: the next free `n` is found in the same transaction (`select count(*) … where award like 'faster-%'`, under the progress row lock `withProgress` already takes). When `n` would be 4, nothing is inserted.
- The total is `sum(stars)`. It is never stored, so it can't drift.
- Deleting the account removes the awards (cascade). The profile spec's delete criterion now covers `star_award` too.

### Backfill

The same migration gives existing students what they've already earned, and is safe to run twice:
- `first` for every `case_study_progress` and `experiment_progress` row with `finished_at` set, `awarded_at = finished_at`, `backfilled = true`.
- `clean` where the current attempt is finished (`attempt_finished_at is not null`) with `mistakes = 0`.
- No `faster`: the history isn't there.
- Every insert is `on conflict do nothing`.

Backfilled awards never trigger a celebration. They are only part of the total and of the recent list, labelled as usual.

## Levels

8 levels. Level 1 is given at sign-up, so nobody starts from nothing.

| Level | Toy (badge) | Hub slug | Stars needed | Line under the name |
| ----- | ----------- | -------- | ------------ | ------------------- |
| 1 | Wind-up Mouse | `toy-wind-up-mouse` | 0 | "Just wound up and ready to go." |
| 2 | Spinning Top | `toy-spinning-top` | 100 | "Your first finished mission got things spinning." |
| 3 | Rubber Duck Captain | `toy-rubber-duck-captain` | 250 | "Steady through the bubbles." |
| 4 | Paper Plane Pilot | `toy-paper-plane-pilot` | 400 | "Folding ideas into flight." |
| 5 | Tin Robot | `toy-tin-robot` | 600 | "Gears turning, circuits humming." |
| 6 | Jack-in-the-box | `toy-jack-in-the-box` | 850 | "Full of surprises." |
| 7 | Kite Dragon | `toy-kite-dragon` | 1200 | "Riding the summer wind." |
| 8 | Rocket Astronaut | `toy-rocket-astronaut` | 1600 | "The whole toy box looks up to you." |

- **Reachable today:** 4 labs × 225 = 900, so level 6. Levels 7 and 8 open as cases come back (each case adds up to 275). The page never says a level is "impossible". It just shows the bar.
- The gaps grow gently (100, 150, 150, 200, 250, 350, 400), so the first level-up comes from one finished mission.
- After level 8 there is no level 9. The page says "The whole toy box is awake!" and keeps counting stars.

### Where levels live

A small seeded table, so names and lines are translated like other content (`translations` map, see `docs/data-model/translations.md`):

```sql
create table if not exists star_level (
  level smallint primary key check (level between 1 and 8),
  min_stars integer not null unique check (min_stars >= 0),
  hub_device_id integer not null references hub_device (id) on delete restrict,
  tagline text not null check (char_length(tagline) between 1 and 80),
  translations jsonb not null default '{}' check (
    jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb
  )
);
```

- The toy's **name** is `hub_device.name` (and its translations). The table holds the threshold and the line.
- Seed `server/db/seeds/0xx_star-levels.sql`, upsert on `level`, safe to run twice. It must run after the toy seeds.
- `server/src/content/validate.ts` adds: levels 1–8 all present, level 1 at 0 stars, `min_stars` strictly increasing with `level`, each `hub_device` on the `toy` shelf, FR and VI taglines within 80 characters. `content.integration.test.ts` runs it on the seeds.

## Badge art: the toy box

### The style

The toys are **original**. They are designed in the existing Our Summer 3D style (the Butter Bot look: chunky primitives, soft rounded boxes, token colours, a little wear), because they sit next to Pin and the Device Hub objects. The theme is "the toy box wakes up": each toy looks handmade and a little worn, with one detail showing it's alive (eyes open, a key turning, a propeller tilted).

| Toy | What it looks like |
| --- | ------------------ |
| Wind-up Mouse | Small tin mouse on wheels, big round ears, a brass wind-up key on its back |
| Spinning Top | Striped wooden top with a handle, tilted mid-spin, two dot eyes on the widest band |
| Rubber Duck Captain | Yellow duck in a paper sailor's hat, one wing in a salute |
| Paper Plane Pilot | A folded paper plane with a cork pilot in goggles in the fold |
| Tin Robot | Boxy tin robot with a dial chest and spring antennas, a cousin of Pin, clearly not Pin |
| Jack-in-the-box | A cube box with a crank. The jack pops out on a spring, with a bow tie |
| Kite Dragon | A diamond kite whose frame forms a dragon's head, with a ribbon tail |
| Rocket Astronaut | A tin rocket with a round window. A small astronaut waves from it |

- Each toy is designed with the `figma-3d-object` skill (the `3d-object` agent): spec, local 6-view preview, **approval in chat**, then a seed. That's the same flow as every Device Hub object, including the 360° check. No toy is seeded until it's approved.
- **A new shelf, `toy`.** `015_hub_shelf.sql`'s check becomes `shelf in ('iot', 'lab', 'toy')` (in migration 023). One category `toy-box` on it. `HUB_SHELVES` gains `toy`. The Device Hub page doesn't show a tab for it, and `GET /api/device-hub?shelf=toy` works, but the page doesn't use it. Toys are not lab items or case devices: `validate.ts` rejects a `material.lab.hub_device` or case device that points at a toy.
- **Images:** the existing route `GET /api/device-hub/:slug/images/:view` serves the views. Badges use the `front-right` view (the renderer has no straight-on front view, and the face reads well at three-quarters). No new image route, and nothing in `client/public/`.
- **Locked badges** are the same SVG drawn as a silhouette on the client: CSS `filter` built from tokens (`--badge-locked-*` in `tokens.css`, light and dark). A grey shape that's still recognisable keeps the curiosity.

## API

All under `/api/stars`, behind `requireUser`, `Cache-Control: no-store`. Routes in `server/src/routes/stars.ts`, queries in `server/src/db/stars.ts`, the award rules in `server/src/stars/award.ts` (pure function, unit-tested), types in `server/src/types/stars.ts` mirrored in `client/src/api/types.ts` with a line each in `types.contract.test.ts`.

```ts
export type StarLevel = {
  level: number
  minStars: number
  name: string          // hub_device name, in lang
  tagline: string       // in lang
  imageUrl: string      // /api/device-hub/:slug/images/front-right
}

export type StarAwardKind = 'first' | 'clean' | 'faster'

export type StarAward = {
  kind: StarAwardKind
  stars: number
  contentKind: 'case' | 'experiment'
  contentSlug: string
  contentTitle: string | null   // null when the content was removed
  awardedAt: string
}

export type StarSummary = {
  total: number
  level: number                 // current level, 1–8
  levels: StarLevel[]           // all 8, in order
  recent: StarAward[]           // newest first, at most 10
}

/** Returned with a finished attempt. */
export type StarResult = {
  awards: StarAward[]           // this attempt's new awards, may be empty
  totalBefore: number
  totalAfter: number
  levelBefore: number
  levelAfter: number
}
```

### `GET /api/stars?lang=en|fr|vi`

`200` `StarSummary`. Two queries: the awards (sum and the latest 10, with titles joined by slug in `lang`, falling back to English), and the levels. `400` for a bad `lang` (`parseLang`).

### Finishing an attempt

The two save routes add `stars` to their response **only when `done` is true for this save** (the save that finished the attempt):

- `POST /api/practice/:slug/session/board` → `{ progress, done, stars?: StarResult }`
- `POST /api/lab-practice/:slug/session/bench` → `{ progress, done, stars?: StarResult }`

A save that arrives after the attempt is already finished (the `row.attempt_finished_at` early return) has no `stars`, so a reload or a second tab doesn't celebrate twice. Titles in `StarResult.awards` use the request's `lang` (`?lang=`, optional, English by default). This is the only change to those routes.

The award logic, given the row before the update and the new values:

```ts
awardsFor({ kind, firstFinish, mistakes, seconds, previousBest, fasterCount }) → { award, stars }[]
```

- `firstFinish`: `finished_at` was null before this save.
- `clean`: `mistakes === 0` (inserted with `on conflict do nothing`, so a second clean run adds nothing).
- `faster`: `previousBest !== null && seconds <= Math.floor(previousBest * 0.9) && fasterCount < 3`.

### Where the level is shown elsewhere

`GET /api/auth/me` and the session don't change. The header doesn't show the level (see the calls at the end).

## Celebration in the completion dialog

Both `CompletionDialog` (cases) and `LabCompletionDialog` (labs) get the same new block, `StarsCelebration` (`client/src/components/stars/`), placed under the time and mistakes lines and above the buttons. It's drawn from the `stars` of the save response.

```text
┌ Experiment done! ──────────────────────────────┐
│  You did it in 6:40.   No mistakes!            │
│                                                │
│  ★ +150 Summer Stars                           │
│    First finish ............... +100           │
│    No mistakes ................ +50            │
│                                                │
│  [toy]  Level 2 · Spinning Top                 │
│         ███████████░░░░░░░  250 / 400          │
│                                                │
│  Now try it for real.  (safety notes)          │
│  [Back to Practice]  [Try it again]            │
└────────────────────────────────────────────────┘
```

### The sequence (about 2.5 s, any click skips it to the end)

1. **Stars count up** from 0 to the attempt's stars (about 800 ms). Each award line appears as the count passes it.
2. **The level bar fills** from `totalBefore` to `totalAfter` (about 700 ms).
3. **Level-up** (`levelAfter > levelBefore`): the bar reaches the end, the old toy's card flips, and the new toy **pops out of a box** (scale and a small bounce), with a short burst of confetti in token colours. Text: "Level 3! Rubber Duck Captain woke up." with the toy's line under it. The bar then restarts at the new level's range. A double level-up (possible with a case, e.g. 90 → 365 stars) shows only the highest new level, and the text names that toy.
4. **No new stars** (a replay that didn't improve): the stars block is a single calm line, "No new stars this time. Beat your best by 10% to earn more ★", plus the level bar, with no animation. Never "You failed".
5. **Level 8 already reached:** the bar is replaced by "The whole toy box is awake!" and the count still runs.

### Rules

- **Reduced motion** (`prefers-reduced-motion: reduce`): no count-up, no bounce, no confetti. Final numbers, the full bar and the new toy appear with a 200 ms fade.
- **Accessibility:** the block is inside the dialog. One `role="status"` sentence is announced at the end: "You earned 150 Summer Stars. Level 3, Rubber Duck Captain." Animations never move focus. The first button keeps focus as today.
- **Reloading a finished attempt** shows the dialog as today, **without** the stars block (the save response had them, the session doesn't). The page link below covers it.
- **Under the bar:** a link "See your toy box →" to `/achievements`.
- **If the save fails** or `stars` is missing, the dialog is exactly as today.
- Confetti and the pop are plain CSS and DOM (no three.js, no canvas), in `client/src/styles/stars.css`, tokens only.

## Achievements page

### Routing

| Route | Signed out | Signed in |
| ----- | ---------- | --------- |
| `/achievements` | Redirects to `/sign-in?next=/achievements` (`RequireSession`) | The page |

- **Nav:** a new item "Achievements" (icon `star`, add it to the icon set if missing) after Practice in `mainNavItems`.
- **Profile menu:** a line under the nickname, "Level 3 · 430 ★", linking to `/achievements`. It loads `GET /api/stars` when the menu opens, not on every page.
- `document.title`: "Achievements · Our Summer".

### Layout (1440px)

```text
┌ header ─────────────────────────────────────────────────────────── [(M) Minh ▾] ┐
├ nav ─────────┬──────────────────────────────────────────────────────────────────┤
│              │  Achievements                                                    │
│              │ ┌ current ───────────────────────────────────────────────────┐   │
│              │ │ [ big toy ]  Level 4 · Paper Plane Pilot                   │   │
│              │ │              Folding ideas into flight.                     │   │
│              │ │              ★ 430 Summer Stars                            │   │
│              │ │              ████░░░░░░░░░░░  30 / 200 to Tin Robot        │   │
│              │ │              170 stars to go                               │   │
│              │ └────────────────────────────────────────────────────────────┘   │
│              │  Your toy box                                                    │
│              │ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐          │
│              │ │toy1│ │toy2│ │toy3│ │toy4│ │ ▓▓ │ │ ▓▓ │ │ ▓▓ │ │ ▓▓ │          │
│              │ │ ✓  │ │ ✓  │ │ ✓  │ │ ✓  │ │▓▓▓░│ │▓▓░░│ │▓░░░│ │▓░░░│          │
│              │ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘          │
│              │ ┌ How to earn stars ──────────┐ ┌ Recent stars ─────────────────┐ │
│              │ │ ★100 Finish a lab           │ │ +50  No mistakes · Mini volc… │ │
│              │ │ ★150 Finish a case study    │ │ +100 First finish · Mini vol… │ │
│              │ │ ★50  No mistakes (once each)│ │ +25  Faster · Rainbow milk    │ │
│              │ │ ★25  Beat your best by 10%  │ │ …                             │ │
│              │ │      (3 times each)         │ │                               │ │
│              │ │ Hints never cost stars.     │ │                               │ │
│              │ └─────────────────────────────┘ └───────────────────────────────┘ │
└──────────────┴──────────────────────────────────────────────────────────────────┘
```

- **1024px:** the shelf goes to 4 × 2. **375px:** one column, the shelf 2 × 4, then "How to earn" and "Recent".
- BEM blocks: `achievements-page`, `star-current`, `toy-shelf`, `toy-shelf__badge` (`is-earned`, `is-next`, `is-locked`), `star-rules`, `star-recent`. Tokens only.

### The current card

The current toy's `front-right` image (large), "Level {n} · {name}", the line, the total, and the bar **within the current level**: `(total − min) / (nextMin − min)`, labelled "{done} / {range} to {next name}" and "{n} stars to go". At level 8, "The whole toy box is awake!" and no bar.

### The toy shelf (progress bars on badges not earned yet)

All 8 toys, in level order. Each badge:

| State | Shows |
| ----- | ----- |
| Earned (`level ≤ current`) | The toy in colour, its name, "Level {n}", a small ✓ |
| Next (`level = current + 1`) | The silhouette with a soft glow, its name, a progress bar `(total − currentMin) / (nextMin − currentMin)` and "{n} stars to go" |
| Further | The silhouette, its name, "Level {n}", and a bar of **overall** progress, `total / min_stars` (e.g. 430 / 1200), so even far badges move a little after every mission |

- **Names are shown even when locked.** Knowing what's next creates curiosity. A hidden "???" gives nothing to aim for.
- **Admins see every toy in colour** (badges and popovers), to check the art. Only the picture changes: the admin's level, bars, "to go" and the next badge's glow still come from their own stars. Students always see locked toys as silhouettes.
- Each badge is a `button`. Pressing it opens a small popover with the bigger image (silhouette if locked), the line and the stars needed. Esc closes it and focus returns to the badge.
- The bars use `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and an `aria-label` such as "Tin Robot: 430 of 600 stars".

### How to earn stars

A static card from the rules table above, with the numbers read from one shared constant (`client/src/components/stars/starRules.ts`, mirroring `server/src/stars/award.ts`; a contract test checks they agree, as for the board and lab rules).

### Recent stars

The last 10 awards, newest first: "+{stars}", the award ("First finish", "No mistakes", "Faster"), the title linking to the detail page, and the relative time (`practiceDisplay.ts` wording). A removed piece of content shows "A lab that was removed" or "A case that was removed" with no link.

### States

| State | Shows |
| ----- | ----- |
| Loading | Skeletons for the current card and 8 badge squares |
| No stars yet | Level 1 (Wind-up Mouse, earned), the others as above with 0 progress, and in Recent: "Finish your first lab to wake the Spinning Top." with **Open the Chemistry Lab →** |
| Error | `warn` callout "We couldn't load your toy box." with **Try again** |
| `401` | Session refreshed, redirect to sign-in |
| A toy image fails to load | The badge keeps its frame, name and bar, with an empty image area. No made-up placeholder art |

## Files

### Server

| File | What it is |
| ---- | ---------- |
| `server/db/migrations/023_star_awards.sql` | `star_award`, `star_level`, the `toy` shelf, the backfill |
| `server/db/seeds/0xx_hub-toy-*.sql` | The 8 toys, generated by `hub-seed.mjs` after approval |
| `server/db/seeds/0xx_star-levels.sql` | The 8 levels |
| `server/src/stars/award.ts` (+ test) | `awardsFor`, `levelFor(total, levels)`, the star values |
| `server/src/db/stars.ts` | `insertAwards(db, …)` (inside the save transaction), `getSummary`, `totalFor` |
| `server/src/db/simulation.ts`, `server/src/db/labPractice.ts` | Call the award step when `done` turns true, return `stars` |
| `server/src/routes/stars.ts` | `GET /api/stars` |
| `server/src/routes/practice.ts`, `labPractice.ts` | Pass `stars` through, read the optional `lang` |
| `server/src/types/stars.ts` | The types above |
| `server/src/content/validate.ts` | The level and toy rules |
| `server/src/routes/stars.integration.test.ts` | API tests |

### Client

| File | What it is |
| ---- | ---------- |
| `client/src/pages/AchievementsPage.tsx` | The page, in `RequireSession`, route in `App.tsx` |
| `client/src/components/stars/StarsCelebration.tsx` | The dialog block |
| `client/src/components/stars/ToyShelf.tsx`, `ToyBadge.tsx`, `StarCurrent.tsx`, `StarRulesCard.tsx` (not `StarRules.tsx`: it would clash with `starRules.ts` on a case-insensitive disk), `StarRecent.tsx` | Page parts |
| `client/src/components/stars/starDisplay.ts` (+ test) | Badge state, bar values, "to go", the celebration steps |
| `client/src/components/stars/starRules.ts` + `starRules.contract.test.ts` | Shared star values |
| `client/src/components/simulation/CompletionDialog.tsx`, `lab/practice/LabCompletionDialog.tsx` | Show `StarsCelebration` |
| `client/src/components/layout/navItems.ts`, `ProfileMenu.tsx` | Nav item, level line |
| `client/src/api/stars.ts` | `getStars(lang)` |
| `client/src/styles/stars.css`, `tokens.css` | Styles, `--badge-locked-*`, confetti colours as token references |

### i18n

Every string above goes into `messages.ts` under `stars.*` and `achievements.*`, in EN, FR and VI. The star name stays "Summer Stars" in EN. FR "Étoiles d'été", VI "Sao mùa hè" (calls to check). Toy names and lines come from the database with their translations.

## Acceptance criteria

### API and rules

1. A first finished lab attempt with 2 mistakes returns `stars` with one `first` award of 100. With 0 mistakes, `first` 100 + `clean` 50. A case gives 150 instead of 100.
2. After Start again, an attempt with 0 mistakes earns `clean` only if it was never earned for that content.
3. A replay at ≤ 90% of the previous best earns `faster` 25, up to three times. The fourth gives nothing. A replay at 95% gives nothing and still updates `best_seconds`.
4. Saving again after the attempt is finished, or from a second tab, returns no `stars` and inserts nothing.
5. `GET /api/stars` returns the total, the right level for the thresholds 0/100/250/400/600/850/1200/1600 (checked at each boundary, e.g. 99 → 1, 100 → 2), all 8 levels in `lang` with English fallback, and the latest 10 awards.
6. Deleting a lab keeps its awards, and `contentTitle` is `null`. Deleting the account removes them.
7. The migration and seeds run twice without error or duplicates. The backfill gives `first` to every finished row and `clean` where the current attempt finished with no mistakes.
8. `/api/stars` returns `401` signed out. The validator fails on a missing level, non-increasing thresholds or a toy not on the `toy` shelf.

### Dialog

9. Finishing shows the stars counting up, the award lines, the bar filling and, on a level-up, the new toy popping out with its name. Clicking skips to the end.
10. With reduced motion, everything appears in a short fade, with no motion.
11. A replay with no new stars shows the calm line, no animation.
12. Reloading a finished attempt shows the dialog without the stars block.

### Page

13. Signed out, `/achievements` redirects to sign-in and back. The nav item and the profile menu line open it.
14. Earned, next and further badges look as described. The next badge's bar and "to go" match the stars. Further badges show overall progress. The bars are readable by a screen reader.
15. Keyboard: every badge opens its popover, Esc closes it, focus returns.
16. All text in EN, FR and VI. Light and dark themes look right. 375px doesn't scroll sideways.

## Testing

- **Server unit:** `award.ts`, covering every rule and boundary (90% exactly, `fasterCount` 3, no previous best, first + clean together), plus `levelFor`.
- **Server integration** (`stars.integration.test.ts`, real seeds): criteria 1–8, using the mini volcano lab through the real bench save route. There are no seeded cases right now, so the case tests (150 stars) are written against the case routes and **skipped while no case is seeded** (`it.skipIf`, checking for a published case in the test database). No fake case is created for the test. Note: `practice.integration.test.ts` still points at `hanoi-study-room`, which isn't seeded today. That's a separate problem, not fixed here.
- **Contract:** `starRules.contract.test.ts`, plus the new types in `types.contract.test.ts`.
- **Client unit:** `starDisplay.ts`, covering badge states, bar maths at each boundary, level 8, the celebration steps for no stars / stars / level-up / double level-up.
- **Client component:** `StarsCelebration` in its final state (as reduced motion renders it), and `ToyBadge` in its three states, with `react-dom/server`.

## Build order

1. Design the 8 toys with the `3d-object` agent, one at a time, each approved in chat.
2. Migration 023, the toy seeds, the level seed, the validator rules.
3. Award logic and the save routes.
4. `GET /api/stars`, then the page, then the dialog block, then the nav and profile menu.

Steps 2 and later wait for step 1. Nothing ships with a missing toy.

## Later

- **Skill badges** next to the toy shelf: "Bounced back" (finish after a Start again), "Clean sweep" (a clean run in every lab), hidden ones for surprise. They can reuse `star_award` with new `award` values.
- **Weekly rhythm**, not streaks: "You practised 3 weeks this summer", never a loss.
- **Teacher view** of levels, once classes exist (the profile spec's "Later").

## Calls made while writing (check these)

1. **Original toys, not Toy Story characters.** Using them isn't allowed. The theme "the toy box wakes up" keeps the feel.
2. **Stars are awarded on the server in the save transaction.** They are never sent by the client and never stored as a total.
3. **Replays pay only for improving** (clean once, faster ×3 at 10%). That makes the stars finite for each piece of content, and no grinding is possible.
4. **Cases give 150, labs 100.** Cases take longer.
5. **Thresholds 0/100/250/400/600/850/1200/1600.** Level 6 is the top with today's content. Levels 7–8 wait for cases.
6. **Awards survive content deletion** (no foreign key to the content). They are removed with the account.
7. **Backfill** gives `first` and current-attempt `clean` to existing students, without celebrating.
8. **Toys are Device Hub objects on a hidden `toy` shelf.** This reuses the 3D pipeline, approval and image route. Locked badges are a CSS silhouette.
9. **Locked badges show their names** and an overall progress bar, so far badges still move.
10. **Admins see all toys in colour** on the page; everything else on it stays their own progress.
11. **No level in the header**, only in the profile menu and on the page. It keeps the header calm, as the profile spec asked.
12. **The celebration appears only right after finishing**, not on reload.
13. **A new nav item "Achievements"** after Practice.
14. **The FR and VI names for "Summer Stars"** need checking by a speaker.
