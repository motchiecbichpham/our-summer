# Feature spec: Profile page

Status: **draft 2026-11-22**, waiting for review. The calls made while writing are listed under "Calls made while writing (check these)".

Builds on:
- [Accounts and sign-in spec](accounts-sign-in.md): `app_user`, `user_session`, password rules and hashing, the rate limiter, `requireUser`, `useSession()` and `ProfileMenu`. That spec listed "editing the profile, changing the password, deleting the account" as out of scope. This spec adds them.
- [Practice tab spec](practice.md): progress states, `GET /api/practice`, the relative-time wording and `practiceDisplay.ts`.
- [Experiment practice spec](experiment-practice.md) (draft): adds experiments to `GET /api/practice`. Until it is built, the profile lists case studies only (see "In-progress list").

## Goal

A signed-in student opens **My profile** from the header menu and can:
1. See and change their account info: nickname, email, password and interface language.
2. See the missions and labs they have in progress, and jump back into one in one click.
3. Delete their account.

The page is for 11–15 year olds. It stays short and calm: two cards and a small "danger zone". It is not a dashboard. Practice remains the full view of their missions.

## Out of scope

- **Age, birth date, school, real name, photo.** The accounts spec chose to "collect almost nothing" until a parent-consent flow exists. Age comes with that flow (see "Later").
- **Per-field visibility settings.** Nobody but the student can see a profile today: there are no classmates, teachers or public profiles. Every field is private, and the page says so once. Visibility settings come when a second audience appears (see "Later").
- **Email verification and password reset.** Both need email sending.
- **Avatars.** The avatar stays the nickname's initial, as in `ProfileMenu`.
- **Stats, badges, streaks.** Not in this version.

## Fields

| Field | Required | Editable | Rules | Who sees it |
| ----- | -------- | -------- | ----- | ----------- |
| Nickname | yes | yes | Same as sign-up: trimmed, 1–40 characters, no control characters | Only the student |
| Age range | no (null for accounts made before [home onboarding](home-onboarding.md)) | yes, without the current password | `primary`, `secondary` or `high_school` (`app_user.age_group`), shown as "Primary (6–10)" etc.; "Not set" when null | Only the student |
| Email | yes | yes, needs the current password | Same as sign-up: trimmed, lower-cased, ≤ 254, `^[^\s@]+@[^\s@]+\.[^\s@]+$`, unique | Only the student |
| Password | yes | yes, needs the current password | Same as sign-up: 8–128 characters, not trimmed. Shown only as "••••••••" | Nobody, stored as a hash |
| Interface language | yes | yes | `en`, `fr` or `vi` (`app_user.preferred_lang`) | Only the student |
| Member since | – | no | `app_user.created_at`, as a date in the interface language | Only the student |

- **Why the current password for email and password changes:** a student who leaves a session open on a shared school computer should not lose their account to the next person.
- **Saving the language** also switches the interface to it, as the header's language menu does. The header's language menu doesn't change `preferred_lang`. Only the profile does. `preferred_lang` is the language set at sign-up, and later the language for emails.

## Routing

| Route | Signed out | Signed in |
| ----- | ---------- | --------- |
| `/profile` | Redirects to `/sign-in?next=/profile` (`RequireSession`) | Profile page |

- **Header:** `ProfileMenu` gets a **My profile** item above **Sign out**, linking to `/profile`. The nav sidebar doesn't change.
- `document.title`: "My profile · Our Summer".
- Signing out on `/profile` stays on the page, so the `RequireSession` redirect takes over (as on Practice).

## Page

### Layout (1440px)

```text
┌ header ──────────────────────────────────────────────────────── [(M) Minh ▾] ┐
├ nav ─────────┬───────────────────────────────────────────────────────────────┤
│              │  (M)  Minh                                                    │
│              │       Member since 21 Nov 2026                                │
│              │                                                               │
│              │ ┌ My info ─────────────────────────┐ ┌ In progress ─────────┐ │
│              │ │ 🔒 Only you can see this.         │ │ ● Fresh air for a…   │ │
│              │ │                                  │ │   Case · 2 h ago     │ │
│              │ │ Nickname   Minh          [Edit]  │ │          [Continue →]│ │
│              │ │ Email      minh@ex.com   [Edit]  │ │ ● Mini volcano       │ │
│              │ │ Password   ••••••••    [Change]  │ │   Lab · 3 d ago      │ │
│              │ │ Language   English       [Edit]  │ │          [Continue →]│ │
│              │ └──────────────────────────────────┘ │ 2 in progress ·      │ │
│              │                                      │ 1 finished           │ │
│              │ Delete my account                    │ See all in Practice →│ │
│              │                                      └──────────────────────┘ │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

- **1440px and 1024px:** two columns. Info on the left (about 3/5), in-progress on the right (about 2/5).
- **375px:** one column. Order: header block, **In progress** first (what a student most often comes for), then **My info**, then **Delete my account**.
- Cards use the existing `Card` component. Tokens only, BEM classes `profile-page`, `profile-page__head`, `profile-info`, `profile-info__row`, `profile-progress`, `profile-progress__item`, `profile-danger`.

### Header block

- The initial in a circle (same style as `profile-menu__avatar`, larger), the nickname as the `h1`, and "Member since {date}" (`Intl.DateTimeFormat`, `<time datetime>`).

### My info card

- Title "My info". Under it, one line with a lock icon: "Only you can see this." This replaces per-field visibility labels.
- One row per field: label, value, action button (`ghost`, small). Email is shown in full. Long values wrap and never scroll sideways.
- **Edit in place, one row at a time.** Pressing **Edit** turns that row into a small form. Opening another row closes the first one without saving.

| Row | Edit form | On save |
| --- | --------- | ------- |
| Nickname | Text field (pre-filled), **Save**, **Cancel** | `PATCH /api/profile`. The header updates at once |
| Age range | Three radio buttons (6–10, 11–15, 16–18 with the school name), **Save**, **Cancel** | `PATCH /api/profile { ageGroup }`. Home follows the new range |
| Email | New email, current password, **Save**, **Cancel** | `POST /api/profile/email` |
| Password | Current password, new password (with show/hide, as on sign-in), **Save**, **Cancel** | `POST /api/profile/password`. Message: "Password changed. You've been signed out on your other devices." |
| Language | Three radio buttons (English, Français, Tiếng Việt, each in its own language), **Save**, **Cancel** | `PATCH /api/profile`, then the interface switches |

- **Esc** or **Cancel** closes the form, drops the changes, and moves focus back to the row's button.
- **Errors** show under the field (`aria-describedby`, `aria-invalid`), using the same client checks as sign-in (`client/src/auth/signInForm.ts`) before sending. Server errors use the `field` of the response.
- **Success:** the row closes and a short `role="status"` message "Saved" appears in the row for a few seconds.
- **While saving:** the Save button is disabled and shows the existing loading style. A second click does nothing.

### In-progress card

- Title "In progress". It lists **only `in_progress` items**, newest `lastOpenedAt` first, **at most 3**.
- Each item is one compact row, without the cover image, the pills, devices or duration of the Practice card:
  - the title (links to the detail page: `/case-studies/:slug` or `/chemistry-lab/:slug`)
  - a small type label, "Case study" or "Lab", and "Opened {relative time}" (the Practice wording, from `practiceDisplay.ts`)
  - **Continue →** (`pop`, small), to `/case-studies/:slug/practice` or `/chemistry-lab/:slug/practice`
- Under the list: "{n} in progress · {m} finished" (counts from the same response), then **See all in Practice →** to `/practice`.
- **Labs:** shown as soon as `GET /api/practice` returns experiment items (`type: "experiment"`, from the experiment practice spec). Until then, items have no `type` and are treated as case studies. Write the row component for both from the start, so nothing changes on the profile when labs ship.

| State | Shows |
| ----- | ----- |
| Loading | Three grey row skeletons |
| Nothing in progress, some finished | "Nothing in progress right now." and **See all in Practice →** |
| Nothing started at all | "No missions yet." with **Browse case studies →** and **Open the Chemistry Lab →** |
| Error | `warn` callout "We couldn't load your missions." with **Try again**. The info card still works |

### Delete my account

- A plain text button "Delete my account" under the info card (`ghost`, `danger` text colour token). Not inside the card, so nobody presses it by accident while editing.
- It opens a dialog (the existing dialog pattern of `CompletionDialog`, `role="dialog"`, focus trapped, Esc closes):
  - Title "Delete your account?"
  - Text "This deletes your nickname, email and all your progress. It can't be undone."
  - Password field, **Delete my account** (danger), **Cancel** (focused first).
- On success, the student is signed out on every device and lands on `/case-studies` with a `role="status"` message "Your account has been deleted."

### Page states

| State | Shows |
| ----- | ----- |
| Session loading | Blank body, header drawn (as Practice) |
| Profile loading | Header block and info rows as skeletons |
| Profile load error | `warn` callout "We couldn't load your profile." with **Try again** |
| `401` from any call | Session refreshed → signed out → redirect to `/sign-in?next=/profile`. An open edit form's values are not kept |

## Database

**No new table and no migration.** Everything uses `app_user` and `user_session` from `005_accounts.sql` and the progress tables.

- Deleting a user already cascades to `user_session` and `case_study_progress` (checked: both `on delete cascade`). Simulation state is stored in columns of `case_study_progress` (`007`), and the coach setting is a column of `app_user` (`008`), so both go with them. `experiment_progress`, once the experiment practice spec builds it, must also be `on delete cascade`.
- The coach on/off setting (`app_user.coach_enabled`) stays in the mission bar, where it already is. It is not repeated on the profile.

## API

All routes are in `server/src/routes/profile.ts`, mounted at `/api/profile`, behind `requireUser`, with `Cache-Control: no-store`. Writes need `Content-Type: application/json` (`415` otherwise), like `/api/auth/*`. Error body: the shared `{ "error": { "code", "message", "details" } }` (see [API errors](api-errors.md)); a field error names `nickname`, `email`, `password`, `currentPassword`, `lang` or `ageGroup` in `details`. Business logic goes in `server/src/auth/profile.ts`, queries in `server/src/db/users.ts`, input parsing in `server/src/routes/profileInput.ts`, reusing the rules in `authInput.ts`.

Shared type (`server/src/types/user.ts`, mirrored in `client/src/api/types.ts`):

```ts
export type Profile = PublicUser & { createdAt: string }
```

### `GET /api/profile`

`200` `{ "profile": Profile }`. One query.

### `PATCH /api/profile`

Body: any of `{ "nickname": string, "lang": "en" | "fr" | "vi" }`. At least one is required.

| Case | Response |
| ---- | -------- |
| Valid | `200` `{ "profile": Profile }` |
| Invalid field, unknown `lang`, or empty body | `422`, with the field in `details` (none for an empty body). Unlike sign-up, an unknown `lang` here is an error, because the student chose it on purpose |

### `POST /api/profile/email`

Body: `{ "email": string, "currentPassword": string }`

| Case | Response |
| ---- | -------- |
| Valid | `200` `{ "profile": Profile }` |
| Invalid email | `422`, field `email` |
| Wrong current password | `403` `{ "error": "Current password is wrong", "field": "currentPassword" }` |
| Email used by another account | `409` `{ "error": "Email already registered", "field": "email" }` (catch `23505` too) |
| Same email as now | `200`, nothing changes |
| Rate limited | `429` |

### `POST /api/profile/password`

Body: `{ "currentPassword": string, "newPassword": string }`

| Case | Response |
| ---- | -------- |
| Valid | `200` `{ "profile": Profile }`. Stores the new hash and **deletes every other session of this user**. The current session stays |
| New password invalid | `422`, field `password` |
| Wrong current password | `403` `field: "currentPassword"` |
| Rate limited | `429` |

- The new password may equal the old one. Not worth an error for students.

### `POST /api/profile/delete`

Body: `{ "password": string }`

| Case | Response |
| ---- | -------- |
| Correct password | `204`. Deletes the `app_user` row (cascades do the rest) and clears the cookie |
| Wrong password | `403` `field: "password"` |
| Rate limited | `429` |

- `POST`, not `DELETE`, so it goes through the same JSON-only CSRF rule as the other writes.

### Security

- **Password checks** use the existing `verifyPassword` (async scrypt, `timingSafeEqual`).
- **Rate limit:** a wrong current password counts as a failed sign-in for **that user's email** in the existing limiter (5 per 15 minutes). The limit is checked before hashing. A correct password clears the count, as on sign-in.
- Every write uses `res.locals.user.id`. No route takes a user id from the request.
- `password_hash` is never returned. Logs never contain passwords.
- Changing the email updates the rate-limit key from then on. Old failures stay under the old email until they expire. That's acceptable.

### In-progress data

**No new route.** The page calls the existing `GET /api/practice?lang=…` and filters `status === 'in_progress'` on the client, keeping the first 3. The list is capped at 100 and a student has a handful of items, so a dedicated endpoint isn't worth it yet.

## Files

### Server

| File | What it is |
| ---- | ---------- |
| `server/src/routes/profile.ts` | The routes above |
| `server/src/routes/profileInput.ts` (+ test) | Body parsing, reusing `authInput.ts` rules |
| `server/src/auth/profile.ts` | `getProfile`, `updateProfile`, `changeEmail`, `changePassword`, `deleteAccount` |
| `server/src/db/users.ts` | `findProfile`, `updateNickname`/`updateLang`, `updateEmail`, `updatePasswordHash`, `findPasswordHash(userId)`, `deleteUser` |
| `server/src/db/sessions.ts` | `deleteOtherSessions(userId, keepTokenHash)` |
| `server/src/types/user.ts` | `Profile` |
| `server/src/routes/profile.integration.test.ts` | API tests |

### Client

| File | What it is |
| ---- | ---------- |
| `client/src/pages/ProfilePage.tsx` | The page, inside `RequireSession`, route `/profile` in `App.tsx` |
| `client/src/components/profile/ProfileInfoCard.tsx` | Info rows and in-place edit forms |
| `client/src/components/profile/ProfileProgressCard.tsx` | Compact in-progress list |
| `client/src/components/profile/DeleteAccountDialog.tsx` | The delete dialog |
| `client/src/components/profile/profileDisplay.ts` (+ test) | Picking the 3 in-progress items, item links per type |
| `client/src/components/layout/ProfileMenu.tsx` | Adds **My profile** |
| `client/src/api/` | `getProfile`, `updateProfile`, `changeEmail`, `changePassword`, `deleteAccount` |
| `client/src/auth/` | After a nickname/lang change, update the session's user without a refetch. After delete, set the session to `signed-out` |
| `client/src/styles/` | `profile.css`, tokens only |

### i18n

All text above goes into `client/src/i18n/messages.ts` under `profile.*` (EN, FR, VI). Existing keys `profile.menu`, `profile.signedInAs` and `profile.signOut` stay. Language names are shown in their own language and aren't translated.

## Acceptance criteria

### API

1. Every `/api/profile` route returns `401` without a session and `415` for writes without JSON.
2. `GET` returns nickname, email, language and `createdAt`, never `password_hash`.
3. `PATCH` changes nickname and/or language and rejects an empty body, a bad nickname and an unknown `lang` with `422` and the right field.
4. Email change: wrong current password → `403`. Taken email → `409`. Success stores it lower-cased, and signing in works with the new email and not the old one.
5. Password change: wrong current password → `403`. Success: the old password stops working, the new one works, the current session still works, and another session of the same user gets `{ user: null }` from `/api/auth/me`.
6. Delete: wrong password → `403`. Success → `204`, the cookie is cleared, the user, their sessions and their progress rows are gone.
7. Six wrong current passwords within 15 minutes → `429` with `Retry-After`.

### Page

8. Signed out, `/profile` redirects to sign-in and comes back after signing in. **My profile** in the header menu opens it.
9. Each row edits in place. Esc and Cancel restore it. Save shows "Saved". A nickname change shows in the header at once. A language change switches the interface.
10. Client-side checks match the server's, and server errors appear under the right field.
11. The in-progress card shows at most 3 in-progress items, newest first, with **Continue →** going to the right practice page, plus the counts and **See all in Practice →**. Empty and error states as specified.
12. Delete asks for the password in a dialog with Cancel focused. Success lands on `/case-studies` signed out with the message.
13. Keyboard only: every action reachable, focus visible, focus returns to the row button after closing a form or the dialog.
14. All text in EN, FR and VI. Light and dark themes look right. At 375px nothing scrolls sideways and the in-progress card comes first.

## Testing

- **Server integration** (`profile.integration.test.ts`, real seeds, skipped without `TEST_DATABASE_URL`): criteria 1–7. Students are created through `POST /api/auth/sign-up`, and progress through `POST /api/practice/hanoi…/start` with the real Hanoi case.
- **Server unit:** `profileInput` parsing.
- **Client unit:** `profileDisplay` (filtering, limit 3, order, links for case and experiment items, items without `type`).
- **Client component:** an info row in view and edit modes, rendered with `react-dom/server`.

## Later

- **Age (birth year) and parental consent**, together, before a public launch, as the accounts spec describes. The birth year would be required for new accounts at that point, never shown to anyone else, and read-only on the profile.
- **Visibility settings**, once there are teachers or classes: per field, "Only me" / "My teacher". Nickname would be the only field a teacher sees by default.
- **Email verification** when changing email, once email sending exists.

## Calls made while writing (check these)

1. **No age field now.** It reopens the accounts spec's privacy decision (under-15 consent). It moves to "Later" with the consent flow.
2. **No per-field visibility.** Nobody else can see a profile yet, so the page says "Only you can see this." once, and settings come with teachers.
3. **Deleting the account is included.** Small to build and the right thing for children's data. It also lets testers delete accounts by hand instead of through SQL.
4. **Email and password changes need the current password.** Shared school computers.
5. **A password change signs out other devices.** That's the point of changing it after a leak.
6. **The in-progress list reuses `GET /api/practice`**, with no new endpoint, and shows at most 3 items. Practice remains the full list.
7. **Labs appear automatically** once the experiment practice spec is built. Until then only case studies show.
8. **The profile sets `preferred_lang`, the header menu doesn't.**
9. **On small screens the in-progress card comes first.**
