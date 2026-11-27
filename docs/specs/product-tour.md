# Feature spec: Product tour and stars on Home

Status: **approved 2026-11-27**, built 2026-11-27. The calls made while writing are listed under "Calls made while writing (check these)".

Builds on:
- [Home onboarding spec](home-onboarding.md): `StartPage`, the suggestion card, `GET /api/home`, the "Or look around" links.
- [Achievements spec](achievements.md): Summer Stars, levels, the toy box, `STAR_VALUES` (`client/src/components/stars/starRules.ts`, mirrored by `server/src/stars/award.ts`), and its anti-goals (no comparing, no anxiety loops, no grinding).
- [Profile spec](profile.md) and [Accounts spec](accounts-sign-in.md): `app_user`, `PublicUser`, `/api/profile`, `ProfileMenu`.

## Goal

A new student learns, in under a minute, that **finishing a mission earns Summer Stars, stars add up to levels, and each level wakes a toy in their toy box**, and where to find it. Today they find out only after their first finish, or by clicking Achievements by chance.

Two parts:
1. **Stars on Home:** the suggestion card says what finishing it earns.
2. **Product tour:** a short spotlight tour on Home the first time a student sees a suggestion. It highlights the real page one thing at a time.

Success: more students start the suggestion (the activation in the onboarding spec) and open Achievements. There's no analytics. Both can be read from the database (`*_progress`, `app_user.tour_done_at`).

## Anti-goals

- **Hype or pressure.** The tour is calm: no countdowns, no "don't miss out", no streaks. It says stars are never lost.
- **A tour that blocks the app.** Skip is on every step, and Esc skips too. Skipping counts as done. It never comes back on its own.
- **A tour library.** It's small and built in-house with the existing tokens.
- **Hiding the toy box.** The Achievements page stays as it is today: locked toys show as silhouettes with their name and level. (Decided 2026-11-27: keep today's design.)

## Out of scope

- Tours on other pages (the lab bench, the case simulation, Device Hub).
- A tour for signed-out visitors. The welcome view already explains the product.
- Changes to the Achievements page or its access. It still needs a session, as today.
- Analytics events.

## Part 1: Stars on Home

On the suggestion card, under the meta line, one line:

| Suggestion | Line |
| ---------- | ---- |
| Experiment, `not_started` or `in_progress` | "Finish it to earn ★ 100 Summer Stars, +50 with no mistakes." |
| Case study, `not_started` or `in_progress` | The same with 150 |
| `finished` (any kind) | No line |

- The numbers come from `STAR_VALUES` (`firstExperiment`, `firstCase`, `clean`), never typed into the message.
- Class `start-suggestion__stars`, `data-tour="stars"` (see Part 2).
- The line is true for any item that isn't finished: `first` is paid once **per item**, when that item's `finished_at` is still null (`awardsFor` in `server/src/stars/award.ts`, called with `firstFinish: row.finished_at === null`), and `clean` needs a finished attempt, so an item that was never finished can't have it yet.
- A finished item shows no line, because the client doesn't know which awards are left (clean run done? faster used three times?). Promising stars that may not come would break trust.

## Part 2: The product tour

### When it runs

- **Automatically:** on `/`, signed in, when the suggestion view has loaded with a suggestion, and the user's `tourDoneAt` is null. That includes accounts made before this change. Accounts with no age range get it right after they answer the age question, once the suggestion appears.
- The automatic run, like the on-demand one, never starts on the age question, an error or the loading state.
- **On demand:** a **Take the tour** item in `ProfileMenu`, under the stars link, always shown. It goes to `/?tour=1`. `tour=1` stays in the URL while the request waits (loading, the age question), and `StartPage` removes it (`replace`) when the tour ends or loading fails. On-demand runs work even when `tourDoneAt` is set.
- **Views it runs on:** the suggestion view (all 4 steps), and the "New missions are on their way" view (steps 3 and 4 only, since there's no card). While the age question shows, a request waits and the tour starts once a range is picked. In the loading state it waits too. If loading fails, the request is dropped. Signed out, `tour=1` is ignored (the welcome view).
- In short, it shows when the view is ready and either `tour=1` is in the URL, or `tourDoneAt` is null and the automatic tour hasn't ended during this visit.
- Admins get it like everyone else.

### The steps

Each step targets one element marked `data-tour="…"`. A step whose target isn't on the page is skipped, and the count ("2 of 4") only counts the steps that run.

| # | `data-tour` target | Title | Text |
| - | ------------------ | ----- | ---- |
| 1 | `suggestion`: the whole suggestion card, Start button included | Your first mission | "We picked an easy one for your age. Start it whenever you're ready." |
| 2 | `stars`: the stars line (Part 1) | Summer Stars | "Finishing a mission earns stars. A run with no mistakes, or a faster replay, earns more. You never lose stars." |
| 3 | `achievements`: see below | Your toy box | "Stars add up to levels. Each level wakes a new toy in your toy box. Peek at what's next here." |
| 4 | `explore`: the "Or look around" links | Everything else | "All the case studies and labs are here, whenever you want more." |

- The last step's button says **Let's go** instead of Next, and ends the tour.
- **Step 3's target depends on the width:**
  - Above 1024px (side bar shown): the Achievements item in the side bar (`MainNav` with `className="nav--side"`).
  - At 1024px and below (side bar hidden, nav in the drawer): the profile menu button in the top bar. The menu holds the "Level · ★" link to Achievements. The text is the same, with "Peek at what's next in your menu." instead of "here".
  - Rule: the tour uses a visible element (non-zero size) matching `[data-tour="achievements"]`, preferring one without a variant. On wide screens both the side bar item and the menu button are visible, and the side bar item wins. The drawer's copy sits in a closed dialog, so it's never picked. The text variant comes from which element it is (`data-tour-variant="menu"` on the menu button).
- The drawer is never opened by the tour.

### What it looks like (1440px, step 2)

```text
┌ header (dimmed) ──────────────────────────────────────────── [(M) Minh ▾] ┐
├ nav (dimmed) ┬────────────────────────────────────────────────────────────┤
│              │  Hi Minh!                                     (dimmed)     │
│              │  ┌ card (dimmed) ──────────────────────────────────────┐   │
│              │  │ [cover]  Chemistry Lab · Rainbow milk               │   │
│              │  │          ● Beginner · 10 min                        │   │
│              │  │        ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │   │
│              │  │        ┃ Finish it to earn ★ 100 Summer Stars, +50┃  │   │
│              │  │        ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │   │
│              │  └──────────────────────│──────────────────────────────┘   │
│              │          ┌──────────────▼───────────────────┐              │
│              │          │ SUMMER STARS              2 of 4 │              │
│              │          │ Finishing a mission earns stars. │              │
│              │          │ A run with no mistakes, or a     │              │
│              │          │ faster replay, earns more. You   │              │
│              │          │ never lose stars.                │              │
│              │          │ [Skip]            [Back] [Next →]│              │
│              │          └──────────────────────────────────┘              │
└──────────────┴────────────────────────────────────────────────────────────┘
```

- **Spotlight:** a cut-out around the target (8px padding, `--radius`) over a dimmed page (`--backdrop`). The page under it can't be clicked during the tour. Clicking the dimmed area does nothing (no accidental skip).
- **Bubble:** it never covers its target (so on step 1 it never hides Start). Below the target if it fits in the viewport, else above, else centred at the bottom of the screen. It's horizontally clamped inside the viewport with 12px margins and max 340px wide (calc(100vw − 24px) at 375px), with an arrow pointing at the target when it's above or below.
- **Buttons:** **Skip** (ghost, left), **Back** (hidden on the first step), **Next** / **Let's go** (pop).
- **Scrolling:** before each step, the target is scrolled into view (`block: 'center'`; `behavior: 'auto'` under `prefers-reduced-motion`, else `'smooth'`). The spotlight and bubble follow on scroll and resize.
- Light and dark from tokens. The spotlight moves between steps with a short transition (200ms), none under reduced motion.

### Accessibility

- The bubble is `role="dialog"`, `aria-modal="true"`, `aria-labelledby` its title, `aria-describedby` its text. Focus moves to **Next** on each step and stays trapped in the bubble (Tab cycles its buttons).
- **Esc** = Skip. **→ / ←** = Next / Back.
- The step count ("2 of 4") is in the bubble's text, so screen readers hear it.
- When the tour ends, focus goes to the suggestion's Start button.

### Remembering it's done

Migration `server/db/migrations/025_user_tour_done.sql`, safe to run twice:

```sql
alter table app_user add column if not exists tour_done_at timestamptz;
```

- `PublicUser` (server and client) gets `tourDoneAt: string | null` (ISO). `/me` returns it. The contract test already compares `PublicUser`.
- **New route:** `POST /api/profile/tour`, JSON (empty body is fine), `requireUser`. It sets `tour_done_at = coalesce(tour_done_at, now())` (the first time is kept) and returns `{ profile }` like the other profile routes. It goes through the same 415 check as the other profile POSTs.
- The client calls it every time a tour ends with Skip, Esc or Let's go, on automatic and on-demand runs alike (on-demand calls are harmless, because the first time is kept). It sends `Content-Type: application/json` with `{}`, because the profile router answers 415 to a POST without JSON.
- **Leaving mid-tour isn't done:** if the student leaves Home, reloads, or signs out while the tour shows, nothing is sent. An automatic tour then shows again on the next visit to Home. Nothing is sent on unmount. It then updates the session with `setUser`. If the call fails, the tour still closes, and the next visit to Home shows it again. That's acceptable.
- Privacy: it's a timestamp about using the app, not personal data about the child. The "what we store" notice doesn't change.

## Files

Server:
- `server/db/migrations/025_user_tour_done.sql`
- `server/src/types/user.ts`, `server/src/db/users.ts` (`PUBLIC_COLUMNS`, `toPublicUser`, a `markTourDone(id)`), `server/src/db/sessions.ts` (the column list in `findUserBySessionHash`)
- `server/src/auth/profile.ts`, `server/src/routes/profile.ts`: the route
- `server/src/db/migration.integration.test.ts`: account rows gain `tour_done_at: null`

Client:
- `client/src/api/types.ts`, `client/src/api/profile.ts` (`markTourDone()`)
- `client/src/components/tour/`: `ProductTour.tsx` (overlay, spotlight, bubble), `tourSteps.ts` (the steps table), `placement.ts` (pure function: target rect + bubble size + viewport → bubble position and side; unit tested)
- `client/src/pages/StartPage.tsx`: the stars line, `data-tour` attributes, starting the tour, `?tour=1`
- `client/src/components/layout/MainNav.tsx` / `navItems.ts`: `data-tour="achievements"` on the Achievements item; `ProfileMenu.tsx`: the attribute with `data-tour-variant="menu"` on the button, and the **Take the tour** item
- `client/src/styles/tour.css` (BEM: `tour`, `tour__spotlight`, `tour__bubble`, `tour__arrow`, `tour__count`, `tour__actions`), imported in `index.css`
- `client/src/i18n/messages.ts`: every text above in EN, FR and VI

## Tests

- Server: `profile.integration.test.ts`: a new account has `tourDoneAt: null`. `POST /api/profile/tour` sets it, `/me` returns it, and a second call keeps the first time. It's 401 signed out and 415 without JSON.
- Client:
  - `placement.test.ts`: below when it fits, above when it doesn't, bottom-centred when neither fits, clamped at 375px.
  - `tourSteps`: steps without a target are skipped and the count follows. Step 3 picks the visible element and its variant.
  - `StartPage`: the stars line for an experiment (100/+50) and a case (150/+50), and none when finished. The numbers come from `STAR_VALUES`.
  - `ProductTour` render: title, "2 of 4", no Back on step 1, Let's go on the last step.

## Acceptance criteria

1. A new student who signs up lands on Home and the tour starts on the suggestion card. It has 4 steps, in the order above.
2. Skip, Esc or Let's go ends it. Reloading Home or signing in on another browser doesn't show it again.
3. **Take the tour** in the profile menu shows it again on Home, at any time.
4. At 1024px and below, step 3 highlights the profile menu button and says "in your menu". At 375px the bubble fits on the screen.
5. Keyboard only: focus is in the bubble. Tab, Enter, Esc and the arrows work, and focus lands on Start when it ends.
6. The suggestion card shows the stars line, with the numbers from `STAR_VALUES`. There's no line for a finished item.
7. An existing account with no age range gets the tour right after picking an age.
8. All new text is in EN, FR and VI. `npm test`, `npm run build` and `npm run lint` pass.

## Calls made while writing (check these)

1. **Step 3 on small screens points at the profile menu,** not the drawer. The menu button is always visible and already links to Achievements, and opening the drawer mid-tour would be fragile.
2. **No stars line on finished items,** because the client can't know which awards are left.
3. **Skip counts as done,** and the tour never comes back on its own. It can be replayed from the profile menu.
4. **Existing accounts get the tour too** (`tour_done_at` is null for them).
5. **Done is stored on the account,** not in the browser, so it doesn't repeat on a new device.
6. **The page under the spotlight can't be clicked** during the tour. The last step's Let's go ends it, and the student then clicks Start themselves.
7. **Admins get the tour** like students.
8. **Step 1's spotlight is the whole card,** Start included, and the bubble never covers it.
9. **Take the tour is always in the menu.** With no suggestion it runs the last two steps. While the age question shows, it waits for an answer.
10. **Leaving Home mid-tour doesn't count as done,** so the automatic tour shows again next time.
