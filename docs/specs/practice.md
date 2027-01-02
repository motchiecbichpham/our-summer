# Feature spec: Practice tab

> **2027-01-02: the web page `/practice` is removed.** Leaving or finishing an activity goes back to its own list: `/chemistry-lab`, `/ai-basics` (at the lesson's level) or `/case-studies`; a Life Science exercise answered right links to `/life-science/exercises`. The old address falls back to Home. What is in progress shows on the profile. The mobile app keeps its My labs tab, and `GET /api/practice` serves both.

Status: **built 2026-11-21**

Builds on:
- [Accounts and sign-in spec](accounts-sign-in.md): `app_user`, the session cookie, `GET /api/auth/me`, `requireUser`, `SessionProvider` / `useSession()` and the header's profile menu. **Practice is built after it.**
- [Home page spec](home-page.md): the nav item **Practice** (R3).
- [Case study list spec](case-study-list.md): the case card and the list page.
- [Case study detail spec](case-study-detail.md): the sign-in gate, `learnerCount` and the practice placeholder.
- [Translations](../data-model/translations.md): case content comes back in the student's language, with English as the fallback.

## Goal

A signed-in student opens **Practice** and sees every case study they have started, split into **In progress** and **Finished**, so they can pick up a mission where they left off.

- Practice needs an account. Signed-out students are sent to the sign-in page.
- Once signed in, Practice is the student's home: `/` takes them to `/practice`.

## Out of scope

- **Accounts themselves:** sign-up, sign-in, sign-out and the profile menu all come from the accounts spec.
- **The practice itself** (wiring the devices, running the simulation). `/case-studies/:slug/practice` stays a placeholder. It records that the student started, nothing more.
- **Measuring progress inside a case** (steps done, percentage). The practice spec adds that. A case is only `in_progress` or `finished` here.
- **Suggesting a next case** to students with nothing in progress. Later.
- **Teacher or parent views** of a student's progress.

## Progress states

| State | Meaning | Set when |
| ----- | ------- | -------- |
| *(no row)* | The student never started the case | The case does not appear in Practice |
| `in_progress` | Started, not finished | The student opens `/case-studies/:slug/practice` for the first time |
| `finished` | The mission is done | The practice calls `POST …/finish`. Until the practice exists, nothing in the UI does |

- A case is never "un-started". Finishing again, or reopening a finished case, keeps it `finished`.
- Opening the practice of a case updates `last_opened_at`, whatever its state. Practice sorts by it.

## Routing

| Route | Signed out | Signed in |
| ----- | ---------- | --------- |
| `/` | Redirects to `/case-studies` | Redirects to `/practice` |
| `/case-studies` | Case study list (moved from `/`) | Case study list |
| `/practice` | Redirects to `/sign-in?next=/practice` | Practice page |
| `/case-studies/:slug/practice` | Redirects to `/sign-in?next=…` (unchanged) | Placeholder, and records the start |
| unknown paths | `/case-studies` | `/case-studies` |

- **Redirects wait for the session.** While the session is `loading`, `/` and `/practice` show a blank body (header still drawn), so the student never sees a flash of the wrong page.
- Redirects use `replace`, so Back doesn't bounce the student into a redirect loop.
- After sign-in, the accounts spec sends the student to `safeNext(next, '/')`, so with no `next` they land on Practice through `/`.
- Links that point to `/` today:
  - the **brand** keeps going to `/`, so it lands on Practice or the list depending on the session
  - "**← All case studies**" and the 404 link go to `/case-studies`, keeping the search, filters and page in router `state` as today
- Search, filter and page query parameters move with the list: `/case-studies?q=…&page=2`.

## Header changes

- **Nav:** **Practice** becomes a real link to `/practice`. It is active on `/practice` and loses its "Coming soon" tooltip. **Case Studies** links to `/case-studies` and is active on the list and detail pages. Device Lab and Guides stay "Coming soon".
  - Signed out, clicking Practice goes to `/practice`, which redirects to sign-in with `next=/practice`.
- The profile menu and Sign in button are unchanged from the accounts spec. Signing out on `/practice` stays on the page, so its own redirect sends the student to sign-in.

## Practice page

### Layout

```text
┌ header (fixed) ──────────────────────────────────────────────────────────────┐
├ nav ─────────┬───────────────────────────────────────────────────────────────┤
│ Case Studies │ Welcome back, Minh                                            │
│ ▶ Practice   │ Pick up a mission or start a new one.                         │
│ Device Lab   │                                                               │
│ Guides       │ [ All 3 ] [ In progress 2 ] [ Finished 1 ]        (tabs)       │
│              │                                                               │
│              │ ┌ card ──────────┐ ┌ card ──────────┐ ┌ card ──────────┐       │
│              │ │ [cover]  ●In pr│ │ [cover]  ●In pr│ │ [cover]  ✓Done │       │
│              │ │ Fresh air for… │ │ Keep warm in…  │ │ Water the Tet… │       │
│              │ │ Hanoi · 45 min │ │ Oymyakon · 30m │ │ Red River · 40m│       │
│              │ │ Opened 2 h ago │ │ Opened 3 d ago │ │ Finished 12 Nov│       │
│              │ │ [ Continue → ] │ │ [ Continue → ] │ │ [Practice again]│      │
│              │ └────────────────┘ └────────────────┘ └────────────────┘       │
│              │                                                               │
│              │ Looking for a new mission?  [ Browse case studies → ]         │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

### Parts

| Part | Content (EN, translated in FR and VI) | Notes |
| ---- | ------------------------------------- | ----- |
| Title (`h1`) | "Welcome back, {nickname}" | |
| Subtitle | "Pick up a mission or start a new one." | |
| Tabs | **All**, **In progress**, **Finished**, each with its count | A tab list (`role="tablist"`). The choice is kept in the URL: `/practice`, `?status=in_progress`, `?status=finished`. An unknown value falls back to All |
| Cards | The existing case card, plus a **status pill**, a **time line** and an **action button** | Same grid as the list: 3 across at 1440px, 2 at 1024px, 1 at 375px |
| Status pill | "In progress" (`accent` pill) or "Finished" (`ok` pill, with a check) | Top right of the cover |
| Time line | In progress: "Opened {relative time}". Finished: "Finished {date}" | Relative time and date use `Intl.RelativeTimeFormat` and `Intl.DateTimeFormat` in the interface language. `<time datetime>` holds the ISO value |
| Action | In progress: **Continue →** (`pop`). Finished: **Practice again** (`ghost`) | Both go to `/case-studies/:slug/practice`. The card itself still links to the detail page |
| Footer | "Looking for a new mission?" and **Browse case studies →** | Links to `/case-studies` |

- **Order:** by `last_opened_at`, newest first, in every tab.
- **No pagination.** A student has a handful of cases. The API returns at most 100, which is far beyond what the catalogue holds.
- `document.title` is "Practice · Our Summer".

### States

| State | Shows |
| ----- | ----- |
| Loading | Three card skeletons under the tabs (the existing `CaseStudyCardSkeleton`) |
| No cases at all | The title, then an empty card: "No missions yet", "Pick a case study and press Start the mission. It will show up here.", **Browse case studies →**. Tabs are hidden |
| Empty tab | "Nothing in progress right now." or "No finished missions yet. Keep going!" |
| Error | `warn` callout "We couldn't load your missions." with **Try again** |
| Session expired (`401`) | The session is refreshed, which turns it `signed-out`, and the page redirects to `/sign-in?next=/practice` |

- A case that became a draft after the student started it is **hidden** from Practice. Drafts never leak.
- Switching language reloads the list in the new language.

## Changes to other pages

- **Case study detail:**
  - `learnerCount` becomes real: the number of different students with a progress row for the case. The social proof lines don't change.
  - Signed in, the CTA reflects the student's state: **Start the mission →** (no row), **Continue the mission →** (`in_progress`), **Practice again** (`finished`). The detail response gains `myStatus: 'in_progress' | 'finished' | null` (`null` when signed out).
- **Practice placeholder** (`/case-studies/:slug/practice`): once signed in, it calls `POST /api/practice/:slug/start`, then shows "Coming soon" as today, plus a link "← Back to Practice". An unknown or draft slug shows a "We couldn't find this case study." message with a link to the list.

## Database

Migration `server/db/migrations/006_practice_progress.sql`, safe to run twice (`create table if not exists`, `create index if not exists`).

### Table `case_study_progress`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `user_id` | `integer` → `app_user.id` | yes | Deleting a student deletes their progress |
| `case_study_id` | `integer` → `case_study.id` | yes | Deleting a case deletes its progress |
| `status` | `text`, enum | yes | `in_progress` or `finished` (check constraint) |
| `started_at` | `timestamptz`, default now | yes | |
| `last_opened_at` | `timestamptz`, default now | yes | |
| `finished_at` | `timestamptz` | no | Check: `finished_at is not null` exactly when `status = 'finished'` |

Primary key `(user_id, case_study_id)`. Index on `(user_id, last_opened_at desc)` for the Practice list, and on `case_study_id` for `learnerCount`.

### Seeds

None. The accounts spec has no user seeds, so there is nothing to attach progress to. To check the Finished tab by hand before the practice exists:

```sql
update case_study_progress set status = 'finished', finished_at = now()
where user_id = (select id from app_user where email = lower('<email>'));
```

The integration tests' `drop table if exists … cascade` list adds `case_study_progress`.

## API

All routes are in `server/src/routes/practice.ts`, mounted at `/api/practice`, behind `requireUser` (`401` `{ "error": "Sign in required" }` when signed out). Responses have `Cache-Control: no-store`.

### `GET /api/practice?lang=en`

Returns the student's cases with progress, newest `last_opened_at` first, published cases only, at most 100.

```json
{
  "items": [
    {
      "caseStudy": { "...": "the same CaseStudySummary as the list, in the requested language" },
      "status": "in_progress",
      "startedAt": "2026-11-20T09:12:00Z",
      "lastOpenedAt": "2026-11-21T07:40:00Z",
      "finishedAt": null
    }
  ],
  "counts": { "all": 3, "inProgress": 2, "finished": 1 }
}
```

- Filtering by tab is done on the client from this one response, so the counts and tabs stay in step without extra requests.
- `lang` is validated with `parseLang`. Anything else returns `400`.
- Reuses the list's summary building (translations and devices) for the case fields.
- Database failure: `500` `{ "error": "Could not load practice" }`.

### `POST /api/practice/:slug/start`

Creates the progress row as `in_progress` if there is none, otherwise only updates `last_opened_at`. Returns `200` with `{ "status", "startedAt", "lastOpenedAt", "finishedAt" }`. Unknown, malformed or draft slug: `404` `{ "error": "Case study not found" }`. One upsert (`insert … on conflict do update`).

### `POST /api/practice/:slug/finish`

Sets `status = 'finished'` and `finished_at` (kept if already finished), creating the row if needed. Same response and errors as `start`. No UI calls it yet: the practice spec will.

Both `POST` routes require `Content-Type: application/json` (`415` otherwise), like the auth routes, so another site can't start cases for a student.

### Detail response

`GET /api/case-studies/:slug` gains `myStatus` (the signed-in student's status or `null`) and a real `learnerCount`.

### Files

| File | What it is |
| ---- | ---------- |
| `server/db/migrations/006_practice_progress.sql` | `case_study_progress` |
| `server/src/routes/practice.ts` | The three routes |
| `server/src/db/progress.ts` | `listProgress(userId, lang)`, `startCase`, `finishCase`, `countLearners(caseStudyId)`, `progressStatus(userId, caseStudyId)` |
| `server/src/types/practice.ts` and `client/src/api/types.ts` | `ProgressStatus`, `ProgressInfo`, `PracticeItem`, `PracticeList`; `myStatus` on `CaseStudyDetail` |

Route handlers only validate input and call the `db` functions, as elsewhere.

## Frontend files

| File | What it is |
| ---- | ---------- |
| `client/src/components/practice/practiceDisplay.ts` | Pure helpers: tab parsing and filtering, relative time and date text |
| `client/src/auth/RequireSession.tsx` | Route wrapper: blank while loading, redirect to `/sign-in?next=…` when signed out |
| `client/src/api/practice.ts` | `fetchPractice(lang, signal)`, `startPractice(slug)` |
| `client/src/App.tsx` | New routes and redirects (see "Routing") |
| `client/src/pages/PracticePage.tsx` | The per-case placeholder: calls `startPractice`, adds "← Back to Practice" |

- **i18n:** every new label goes into `messages.ts` with `en`, `fr` and `vi`: page copy, tabs, pills, time lines, actions, empty and error states and the new CTA labels.
- **Styling:** tokens only, with the existing `card`, `pill`, `callout`, `btn--pop` and `btn--ghost` styles. New classes follow BEM (`practice__tabs`, `practice-card__status`).

## Acceptance criteria

### API

1. `GET /api/practice` without a session returns `401`. With a student who started two cases, it returns 2 items in `last_opened_at` order with the right counts, in EN, FR and VI. A case switched to `draft` disappears from the list and the counts.
2. `start` creates an `in_progress` row once; calling it again only moves `last_opened_at`. `start` on a finished case keeps it `finished`. `finish` sets `finished_at` once. Both return `404` for an unknown or draft slug, `401` without a session and `415` without JSON.
3. `learnerCount` on the detail response equals the number of students with a row for that case, and `myStatus` matches the signed-in student's row (`null` when signed out).
4. Deleting an `app_user` deletes their progress. Running `npm run db:migrate` twice succeeds.

### Pages

5. Signed out: `/` lands on `/case-studies`, and `/practice` redirects to `/sign-in?next=%2Fpractice`. After signing in, the student lands on `/practice`.
6. Signed in: `/` lands on `/practice`. No page flashes before the redirect, and Back doesn't loop.
7. The nav's Practice item is active on `/practice` and Case Studies on the list and detail pages. "← All case studies" goes to `/case-studies` and keeps its search, filters and page.
8. A new student sees the "No missions yet" empty state. After pressing **Start the mission** on a case and opening its placeholder, that case appears in Practice with "In progress", "Opened …" and **Continue →**.
9. After the SQL above, the case shows "Finished", its date and **Practice again**. The tabs show the counts, filter the cards and update `?status=`. Reloading keeps the tab.
10. On the detail page, the signed-in CTA reads Start / Continue / Practice again according to the student's state.
11. Signing out on `/practice` redirects to sign-in.
12. At 1440, 1024 and 375px the grid has 3, 2 and 1 columns, and nothing scrolls sideways. Light and dark themes both look right.
13. Everything works in EN, FR and VI, including relative times and dates.
14. `npm test`, `npm run build` and `npm run lint` pass. No raw hex values outside `tokens.css`.

## Testing

- **Server integration:** AC 1–4, against `TEST_DATABASE_URL`.
- **Client unit:** `practiceDisplay` (tab parsing, filtering, relative time in all three languages) and the CTA label per state (AC 10).
- **By hand in the browser:** AC 5–13.

## Decisions (2026-11-21)

1. **Auth:** Practice builds on the real accounts from the accounts spec. (A fake sign-in was planned first, then dropped when the accounts work started.)
2. **States:** two states, `in_progress` and `finished`. Cases the student never started don't appear in Practice.
3. **Default page:** signed in, `/` redirects to `/practice`. The case list moves to `/case-studies`.
4. **Signed-out `/`:** redirects to `/case-studies`, so each page has one URL.
5. **Next-case suggestions:** not now.

## As built

- **Card:** `CaseStudyCard` takes optional `badge` and `footer` props. With a badge, the status pill sits top right and the domain pill moves to the top left. The action button sits above the card's stretched link.
- **Back link from Practice cards:** the card only passes the list's search in router `state` when it's on `/case-studies`, so "← All case studies" from a Practice card goes to the plain list.
- **Session refresh:** the accounts `SessionProvider` gained `refresh()`. Practice calls it on a `401`, which turns the session signed out and lets `RequireSession` redirect.
- **Placeholder links:** "← Back to Practice · ← Back to the case study".
- **Queries:** `GET /api/practice` runs 3 queries (progress rows, case summaries, devices). The list and Practice share `getPublishedSummaries` / `SUMMARY_COLUMNS` in `server/src/db/caseStudies.ts`.
