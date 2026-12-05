# Feature spec: Home page (age-based onboarding and first activity)

Status: **approved 2026-11-27**, built 2026-11-27. The calls made while writing are listed under "Calls made while writing (check these)".

Builds on:
- [Home page spec](home-page.md): the header, side bar and `MainNav`. (That spec's `HomePage.tsx` is today the case study list at `/case-studies`. The page in this spec is a new one.)
- [Accounts and sign-in spec](accounts-sign-in.md): `app_user`, `POST /api/auth/sign-up`, the create-account form, the "collect almost nothing" privacy approach.
- [Profile spec](profile.md): the profile fields table and `PATCH /api/profile`.
- [Practice spec](practice.md) and [Experiment practice spec](experiment-practice.md): `case_study_progress` and `experiment_progress`, where an activity counts as started.

## Goal

A new student lands on one page that:
1. **Knows their age range**, asked once when they create an account.
2. **Suggests the single easiest case study or lab for that range**, with one button to start it.

**Activation** means the student starts the suggested item: a `case_study_progress` or `experiment_progress` row exists for it.

## Anti-goals

- **A dashboard.** Home shows one suggestion, not a feed. Practice stays the full list of what a student has started.
- **Asking for more than a range.** No birth date, birth year or exact age.
- **Filler.** No content is added so that every age range has a match. A range with no content of its own uses the fallback (see "Picking the suggestion").
- **Gating.** The age range never hides content. Case Studies and the Chemistry Lab still list everything.

## Out of scope

- Tailoring other pages (lists, Device Hub, coach) by age range.
- Analytics or event tracking. Activation is measured with a SQL query on the progress tables (see "Measuring activation").
- Parental consent. It is still required before a public launch (see "Privacy").
- A "next suggestion" after the first one is finished. See "Later".

## Privacy

The accounts spec chose to store only a nickname, an email, a password hash and the interface language until a parent-consent flow exists. This spec adds one field, **age range**: `primary`, `secondary` or `high_school` (the existing `AgeGroup`).
- A range is much less precise than a birth date and identifies nobody on its own. It is still personal data about a child.
- The create-account notice ("what we store") must list it.
- "Before a public launch" in the accounts spec still applies, and the consent flow will also cover this field.

## Data model

Migration `server/db/migrations/024_user_age_group.sql`, safe to run twice:

```sql
alter table app_user add column if not exists age_group text;
alter table app_user drop constraint if exists app_user_age_group_check;
alter table app_user add constraint app_user_age_group_check
  check (age_group is null or age_group in ('primary', 'secondary', 'high_school'));
```

- Nullable: accounts created before this change have no range (see "Existing accounts").
- New sign-ups must send it (see "Sign-up").

## Types and API

- `PublicUser` (server `types/user.ts` and client `api/types.ts`) gets `ageGroup: AgeGroup | null`. `GET /api/auth/me` returns it. Add the shape check to `types.contract.test.ts`.
- `AuthErrorField` and `ProfileErrorField` get `'ageGroup'`.

### Sign-up: `POST /api/auth/sign-up`

- New required body field `ageGroup`. `parseSignUp` (`routes/authInput.ts`) checks it after the password. If it is missing or not one of the three values: `422` with the message `choose an age range` and the field `ageGroup` in `details`.
- Stored in `app_user.age_group`.

### Profile: `PATCH /api/profile`

- Accepts `ageGroup` like the other editable fields. It doesn't need the current password, the same as nickname and language.

### New: `GET /api/home?lang=`

Uses `requireUser`. Returns:

```ts
type HomeSuggestion = {
  kind: 'case-study' | 'experiment'
  slug: string
  title: string            // in `lang`, English fallback field by field
  coverImageUrl: string | null
  difficulty: 1 | 2 | 3
  estimatedMinutes: number
  needsAdult: boolean      // experiments only; false for case studies
  ageGroup: AgeGroup       // the item's range, so the page can say it's for younger students
  matchesAgeGroup: boolean
  status: 'not_started' | 'in_progress' | 'finished'
}

type HomeResponse = {
  ageGroup: AgeGroup | null
  suggestion: HomeSuggestion | null  // null only when ageGroup is null or nothing is published
}
```

- The route parses `lang` (`parseLang`) and calls a function in `server/src/home/suggest.ts`. The picking logic lives there, not in the route.
- Add `HomeSuggestion` and `HomeResponse` to both types files and the contract test.

## Picking the suggestion

`suggest(userId, ageGroup, lang)`:
1. **Candidates:** all published case studies and experiments.
2. **Matching first:** use the items whose `age_group` equals the student's. If there are none, use every published item and set `matchesAgeGroup: false`.
3. **Skip finished items:** leave out any item the student has finished. If every item is finished, keep them all, so there is always a suggestion.
4. **Easiest first:** `difficulty` ascending, then `estimated_minutes` ascending, then an experiment before a case study, then `slug`. The order is fixed so the same student always gets the same suggestion.
5. Return the first one.

An item the student has started but not finished stays a candidate, so Home shows **Continue** on it.

**With today's seeds** (no case studies; mini volcano, red cabbage, elephant toothpaste and rainbow milk, all `primary`):
- **Primary:** Rainbow milk (difficulty 1, 10 minutes).
- **Secondary and high school:** no item matches, so they get Rainbow milk with `matchesAgeGroup: false`.

This is the expected result. It is not a gap to fill with made-up content. As content tagged for older students is added, they get it with no code change.

## Routing and nav

| Route | Signed out | Signed in |
| ----- | ---------- | --------- |
| `/` | Home, welcome view | Home, suggestion view |

- `/` renders the new `StartPage` (`client/src/pages/StartPage.tsx`). `HomeRedirect` is removed. The `*` fallback route goes to `/`.
- `navItems.ts` gets a first item: `{ id: 'home', labelKey: 'nav.home', icon: 'home', to: '/' }`, above `cases`. Add `nav.home` in `en` ("Home"), `fr` ("Accueil") and `vi` ("Trang chủ"), and a `home` icon in `components/ui/Icon.tsx`.
- `Brand` already links to `/`.
- After sign-up, the default `next` becomes `/` (it was `/practice`), so the student sees their suggestion straight away. An explicit `?next=` still wins.
- `document.title`: "Our Summer" on Home.

## Page

### Signed-in: suggestion view (1440px)

```text
┌ header ─────────────────────────────────────────────────────── [(M) Minh ▾] ┐
├ nav ─────────┬──────────────────────────────────────────────────────────────┤
│ [⌂ Home]     │  Hi Minh!                                                    │
│  📖 Cases     │  Here's a good one to start with.                            │
│  ⚗ Lab        │                                                              │
│  ...          │  ┌───────────────────────────────────────────────────────┐   │
│              │  │ [cover image      ]  Chemistry Lab                     │   │
│              │  │ [                 ]  Rainbow milk                      │   │
│              │  │ [                 ]  ● Easy · 10 min                   │   │
│              │  │                      Made for younger students — a     │   │
│              │  │                      quick warm-up.  (only if no match)│   │
│              │  │                                  [ Start it → ]        │   │
│              │  └───────────────────────────────────────────────────────┘   │
│              │                                                              │
│              │  Or look around: Case Studies · Chemistry Lab                │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

- **Greeting:** "Hi {nickname}!" as the `h1`.
- **Suggestion card:** the existing `Card`, with the cover from `coverImageUrl` (no image if null), the kind label, the title, difficulty and minutes in the same style as the list cards, and "needs an adult" when `needsAdult` is true, as on the lab list.
- **Mismatch note:** shown only when `matchesAgeGroup` is false.
- **Button:** "Start it" for `not_started`, "Continue" for `in_progress`, "Do it again" for `finished`. It goes to the item's practice page (`/case-studies/:slug/practice` or `/chemistry-lab/:slug/practice`), which creates the progress row. That is the activation.
- **Secondary links:** plain links to the two lists.
- **No suggestion** (nothing published): the greeting, then "New missions are on their way", then the two links.

### Signed-in, no age range (existing accounts)

Above the card area, a small question replaces the suggestion:

```text
│  Hi Minh! How old are you? We'll pick a first mission that fits.       │
│  [ 6–10 ]  [ 11–15 ]  [ 16–18 ]                                        │
```

- One click saves it with `PATCH /api/profile { ageGroup }`, then the page reloads `GET /api/home`.
- The three buttons use the age labels from "Age range labels".

### Signed-out: welcome view

```text
│  Science you can touch, this summer.                                   │
│  Try real experiments and fix real-life tech problems.                 │
│  [ Create an account ]   I already have one → Sign in                  │
│                                                                        │
│  Or look around: Case Studies · Chemistry Lab                          │
```

- "Create an account" goes to `/sign-in?mode=sign-up&next=/` (the sign-in page already reads `mode`). "Sign in" goes to `/sign-in?next=/`.
- No suggestion, because the age range is only known after sign-up.

### Responsive

- 1024px: the same layout without the side bar (the drawer has Home first).
- 375px: one column. The card stacks with the cover on top and a full-width button.

### Styling

- BEM classes `start-page`, `start-page__greeting`, `start-suggestion`, `start-suggestion__cover`, `start-suggestion__meta`, `start-suggestion__note`, `start-age`, `start-welcome`. Tokens only, light and dark, `prefers-reduced-motion` respected.

## Sign-up form

- The create-account form gets an **Age** field after the nickname: three radio buttons styled as segmented buttons, using the age labels below. None is selected by default, and the form can't be sent until one is chosen. The error appears under the field when the server returns `field: 'ageGroup'`.
- The "what we store" notice adds "your age range (not your birthday)".

## Profile

- The profile "My info" card gets an **Age range** row between Nickname and Email, with **Edit** (the same three choices). A null value shows "Not set".
- Add the row to the profile spec's fields table: required no (null for old accounts), editable yes, visible only to the student.

## Age range labels

| `AgeGroup` | Button | Long label |
| ---------- | ------ | ---------- |
| `primary` | 6–10 | Primary school (6–10) |
| `secondary` | 11–15 | Secondary school (11–15) |
| `high_school` | 16–18 | High school (16–18) |

All interface text is in `messages.ts` with `fr` and `vi`. If the lists already have age-group labels, reuse those keys.

## Measuring activation

There is no analytics, so activation is read from the database: the share of students (admins excluded) who signed up in the last 30 days and started any case study or experiment within a day of signing up. It counts any started item, not only the suggested one; close enough while Home shows one suggestion. Run it by hand with psql; the app doesn't use it.

```sql
select count(*) filter (where started) * 1.0 / nullif(count(*), 0) as activation_rate
from (
  select u.id, exists (
    select 1 from experiment_progress p where p.user_id = u.id and p.started_at < u.created_at + interval '1 day'
    union all
    select 1 from case_study_progress p where p.user_id = u.id and p.started_at < u.created_at + interval '1 day'
  ) as started
  from app_user u
  where u.created_at > now() - interval '30 days'
    and not u.is_admin
) t;
```

## Tests

- `home/suggest.test.ts` or an integration test on the real seeds: primary gets rainbow milk with `matchesAgeGroup: true`. Secondary gets rainbow milk with `false`. A student who finished rainbow milk gets the next easiest (mini volcano: difficulty 1, 15 minutes). A student who finished all four gets rainbow milk again with `status: 'finished'`.
- `authInput.test.ts`: sign-up without `ageGroup` or with a bad one fails on `ageGroup`.
- `auth.integration.test.ts`: sign-up stores it and `/me` returns it.
- `profile.integration.test.ts`: `PATCH` sets and changes it.
- Client: `StartPage` renders each view (signed out, no range, suggestion, mismatch note, no suggestion). The sign-up form blocks sending without an age.

## Acceptance criteria

1. "Home" is the first item in the side bar and the drawer, above Case Studies, and is active on `/`.
2. Signed out, `/` shows the welcome view with Create an account and Sign in.
3. Creating an account needs an age range. Afterwards the student lands on `/` and sees one suggestion.
4. A primary student sees Rainbow milk with no note. A secondary student sees Rainbow milk with the "made for younger students" note.
5. Clicking Start it opens the practice page and creates the progress row. Back on Home, the button says Continue.
6. An account with no age range sees the three-button question. One click shows a suggestion.
7. The age range can be changed on the profile, and Home follows it.
8. All new text is in EN, FR and VI. `npm test`, `npm run build` and `npm run lint` pass.

## Later

- After the first item is finished, suggest a next step (the next easiest one, or "do it again faster" for stars).
- Tailor the lists by age range (sort matching items first). Never hide items.
- Parent consent before a public launch, which covers this field too.

## Calls made while writing (check these)

1. **Signed-out visitors get no suggestion.** You chose to ask the age at sign-up, so a visitor who hasn't signed up sees a welcome view with Create an account.
2. **Old accounts are asked on Home** with a one-click question, not sent to the profile.
3. **Age labels are 6–10 / 11–15 / 16–18.** The data only has primary, secondary and high school. The ages are my reading of those (11–15 matches the MVP target).
4. **No match falls back to the easiest item overall,** with a note. The other choice was to show nothing.
5. **Finished items are skipped,** and a started one shows Continue.
6. **After sign-up, the student goes to `/`** instead of `/practice`.
7. **The page is `StartPage`,** because `HomePage.tsx` is already the case study list. Renaming that file is left alone.
8. **Ties go to an experiment before a case study,** then slug.
