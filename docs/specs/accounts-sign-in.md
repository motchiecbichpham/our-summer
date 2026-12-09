# Feature spec: Accounts and sign-in

Status: **built 2026-11-21**

Builds on:
- [Brainstorming](../brainstorming.md): MVP target is **secondary students** (about 11–15), who sign up on their own.
- [Case study detail spec](case-study-detail.md): the sign-in gate, the `/sign-in` design (design only so far), `safeNext`, and `useSession()`, which always returns signed out today.

## Goal

A student can create an account, sign in, stay signed in on their device and sign out. Once signed in:
- "Start the mission" goes straight to the practice page.
- `/case-studies/:slug/practice` opens instead of redirecting.
- The header shows who is signed in, with a way to sign out.

Accounts exist so practice progress can be saved later. This spec only builds the accounts, not the progress.

## Who it's for, and the privacy approach

Students sign up themselves. Many secondary students are under 15, and French law (and Vietnamese data protection rules) asks for a parent's consent before an online service processes a child's personal data. Getting that consent needs a parent-email step, so it needs email sending, which the project doesn't have yet.

**Chosen for this version (option 2, "collect almost nothing"):**
- We store only a **nickname**, the **email**, a **password hash** and the **interface language**. No real name, birth date, school, photo or location.
- The create-account form tells students and parents in plain words what is stored.
- **This is enough for testing with a small, known group. It is not enough for a public launch.** A public launch needs the consent flow (see "Before a public launch").

### Approaches considered

| Approach | Trade-off | Decision |
| -------- | --------- | -------- |
| 1. Birth year at sign-up; under 15 needs a parent's email confirmation | Legally safest, but needs email sending and a "pending" account state | Later, before a public launch |
| **2. Minimal data, clear notice, no consent step** | Quick, no email needed; doesn't collect consent | **Chosen for now** |
| 3. Teacher-created class accounts | School handles consent; needs a teacher role the MVP doesn't have | Not now |

How sign-in works was decided with it:

| Option | Why |
| ------ | --- |
| **Server sessions in Postgres + `HttpOnly` cookie** | **Chosen.** Signing out ends the session at once; the token is never readable by JavaScript; no outside service holds children's data |
| JWT in a cookie or local storage | Hard to revoke, and nothing here needs stateless tokens |
| Hosted auth (Auth0, Supabase, Firebase) | Children's data leaves the project; more consent paperwork |

## Out of scope

- **Parental consent, birth year and age checks** (see "Before a public launch").
- **Password reset.** It needs email. "Forgot it?" stays a placeholder with the "coming soon" tooltip.
- **Email verification**, also because it needs email.
- **Sign-in providers** (Google, school accounts). The design keeps the space above the email field.
- **Editing the profile, changing the password, deleting the account from the app.** During testing, an account is deleted by hand (see "Deleting an account").
- **Saving practice progress.** It will reference `app_user.id`.
- **Teacher and parent roles.**

## Data model

Migration `server/db/migrations/005_accounts.sql`. Like every migration, it must be safe to run twice (`create table if not exists`, `create index if not exists`, `drop trigger if exists` before `create trigger`). It reuses the `set_updated_at()` function from `001_case_studies.sql`.

### `app_user`

`user` is a reserved word in Postgres, so the table is `app_user`.

| Column | Type | Rules |
| ------ | ---- | ----- |
| `id` | `integer generated always as identity primary key` | |
| `email` | `text not null` | Stored trimmed and lower-cased. `check (email = lower(email) and char_length(email) between 3 and 254)` |
| `nickname` | `text not null` | `check (char_length(nickname) between 1 and 40)`. Stored trimmed |
| `password_hash` | `text not null` | Format below. Never returned by any query used by a route except sign-in |
| `preferred_lang` | `text not null default 'en'` | `check (preferred_lang in ('en', 'fr', 'vi'))`. The interface language at sign-up |
| `last_sign_in_at` | `timestamptz` | Set on sign-up and each sign-in |
| `created_at` | `timestamptz not null default now()` | |
| `updated_at` | `timestamptz not null default now()` | Trigger `app_user_set_updated_at` |

- `create unique index if not exists app_user_email_key on app_user (email)`. Emails are lower-cased before insert and lookup, so `Minh@Example.com` and `minh@example.com` are the same account.

### `user_session`

| Column | Type | Rules |
| ------ | ---- | ----- |
| `token_hash` | `bytea primary key` | SHA-256 of the session token. The raw token is only in the cookie |
| `user_id` | `integer not null references app_user (id) on delete cascade` | |
| `created_at` | `timestamptz not null default now()` | |
| `expires_at` | `timestamptz not null` | `created_at + 30 days` |

- `create index if not exists user_session_user_idx on user_session (user_id)`
- `create index if not exists user_session_expires_idx on user_session (expires_at)`

Storing only the hash means a leaked database copy can't be used to take over sessions.

### Seeds

No user seeds. Developers create an account through the form.

### Tests

The integration test `beforeAll` that drops tables adds `user_session, app_user` to its `drop table if exists … cascade` list.

## Security rules

### Passwords

- **Length:** 8 to 128 characters. No other composition rules (no "one capital, one symbol"). They frustrate students and don't help much. Spaces are allowed and the password is **not** trimmed.
- **Hashing:** `scrypt` from `node:crypto` (no new dependency), with a random 16-byte salt per password.
  - Parameters: `N = 2^15`, `r = 8`, `p = 1`, key length 64, `maxmem = 64 MiB`.
  - Stored as `scrypt$15$8$1$<salt base64url>$<hash base64url>`, so the parameters can be raised later and old hashes still verify.
  - Compare with `crypto.timingSafeEqual`.
  - Use the async `crypto.scrypt` (promisified), never `scryptSync`, so a sign-in doesn't block other requests.
- **Unknown email on sign-in:** still verify the password against a fixed dummy hash, so the response time doesn't reveal whether the email exists.

### Session cookie

- **Token:** 32 random bytes (`crypto.randomBytes`), base64url. The database stores `sha256(token)`.
- **Cookie:** name `os_session`, set with `res.cookie` (built into Express):
  - `httpOnly: true`
  - `sameSite: 'lax'`
  - `secure: true` when `NODE_ENV === 'production'`, off in development (Vite serves plain `http://localhost`)
  - `path: '/'`
  - `maxAge`: 30 days
- **Reading cookies:** add the `cookie-parser` dependency and `app.use(cookieParser())`. Express 5 doesn't parse the `Cookie` header itself.
- **Lifetime:** 30 days from sign-in, not extended on use. Signing in again creates a new session.
- **Several devices:** each sign-in creates its own session row. Signing out ends only the current device's session.
- **Cleanup:** each sign-up and sign-in also runs `delete from user_session where expires_at < now()`. The index makes this cheap.

### Mobile sessions

The React Native app (`docs/specs/mobile-app.md`) has no cookie jar it can rely on, so it carries the same session as a bearer token. The web flow is unchanged.

- **Getting a token:** `POST /api/auth/sign-up` and `POST /api/auth/sign-in` with the header `X-Session-Transport: bearer` set no cookie and answer `{ "user": PublicUser, "token": string }` (`AuthResponse`). Without the header the body stays `{ "user" }` and the cookie is set.
- **Using it:** every `/api` request accepts `Authorization: Bearer <token>`. The scheme is case-insensitive and the token must be non-empty. A malformed header counts as no bearer token, and the request falls back to the cookie. A well-formed bearer token is used instead of the cookie, even if it is unknown; there is no fallback.
- **Admin stays on the web:** a session that signed in with a bearer token gets `403` (`Admin tools are only on the web`) on `/api/admin`, even for an admin. The same admin with the cookie gets `200`.
- **Same session:** the token is the same random value the cookie holds, stored hashed in `user_session` with the same 30-day lifetime. Sign-out with the token deletes that row; `/api/profile` (change password, sign out everywhere, delete) reads it through `sessionToken(req)`, so it works with either transport.
- **Unknown token:** `/me` answers `200` with `{ "user": null }`. Nothing is cleared, since there is no cookie to clear.
- **CSRF:** a bearer token is never sent by the browser by itself, so cross-site requests can't use it. The JSON content-type check stays.
- **Code:** `sessionToken`, `loadUser`, `SESSION_TRANSPORT_HEADER` and `authVia(res): 'cookie' | 'bearer' | null` (which transport authenticated the request) are in `server/src/auth/sessionMiddleware.ts`.

### Cross-site requests (CSRF)

- `SameSite=Lax` stops other sites from sending the cookie with POST requests.
- Every `POST /api/auth/*` also requires `Content-Type: application/json`. Otherwise it returns `415` with `{ "error": "Expected application/json" }`. A plain HTML form on another site can't send JSON without a browser preflight, so this closes the "sign in as the attacker" trick.

### Rate limiting

An in-memory limiter, `server/src/auth/rateLimit.ts`, with no dependency (fixed windows in a `Map`, old entries swept on each call). It is enough for one server process. If the app later runs on several instances, it moves to Postgres or Redis.

| Action | Key | Limit | On exceeding |
| ------ | --- | ----- | ------------ |
| Failed sign-in | email | 5 failures per 15 minutes | `429` |
| Failed sign-in | IP | 30 failures per 15 minutes | `429` |
| Sign-up | IP | 10 per hour | `429` |

- `429` responses include a `Retry-After` header in seconds and `{ "error": "Too many attempts. Try again later." }`.
- A successful sign-in clears that email's failure count.
- The IP is `req.ip`. Behind a proxy in production, `app.set('trust proxy', …)` must be set from an env var `TRUST_PROXY` (unset in development). Add it, commented out, to `server/.env.example`.
- Tests need to reset the limiter: export a `resetRateLimits()` for tests only.

### What responses reveal

- **Sign-in failure** is always the same: `401` `{ "error": "Email or password is wrong" }`, whether the email exists or not.
- **Sign-up with an email that already exists** returns `409` `{ "error": "Email already registered", "field": "email" }`. This does reveal that an account exists. Without email sending we can't use the "check your inbox" pattern, and a clear message helps students. The sign-up rate limit keeps this from being used to list accounts. Revisit when email exists.
- **No route ever returns `password_hash`**, and the logs never contain passwords or tokens. Route errors log the error but not the request body.

## API

All routes live in `server/src/routes/auth.ts`, mounted at `/api/auth`. They return JSON, and every error body is the shared `{ "error": { "code", "message", "details" } }` (see [API errors](api-errors.md)); a field error names `nickname`, `email`, `password` or `ageGroup` in `details`.

Shared type (in `server/src/types/user.ts` and mirrored in `client/src/api/types.ts`):

```ts
export type LangCode = 'en' | 'fr' | 'vi'
export type PublicUser = { id: number; nickname: string; email: string; preferredLang: LangCode }
```

### `POST /api/auth/sign-up`

Body: `{ "nickname": string, "email": string, "password": string, "lang": "en" | "fr" | "vi" }`

| Case | Response |
| ---- | -------- |
| Valid, new email | `201` `{ "user": PublicUser }`, plus the `Set-Cookie` header. The student is signed in |
| Invalid input | `422` with the first invalid field in `details`, checked in the order nickname, email, password. A missing or unknown `lang` is treated as `en`, not as an error |
| Email already registered | `409` `{ "error": "Email already registered", "field": "email" }` |
| Rate limited | `429` |
| Database failure | `500` `{ "error": "Could not create the account" }` |

- Two sign-ups with the same email at the same moment: the unique index rejects the second one. Catch Postgres error `23505` and return `409`, not `500`.

### `POST /api/auth/sign-in`

Body: `{ "email": string, "password": string }`

| Case | Response |
| ---- | -------- |
| Correct | `200` `{ "user": PublicUser }`, plus `Set-Cookie`. Updates `last_sign_in_at` |
| Wrong email or password, or a missing or malformed field | `401` `{ "error": "Email or password is wrong" }` |
| Rate limited | `429` (checked before the password, so a locked email costs no hashing) |
| Database failure | `500` `{ "error": "Could not sign in" }` |

- If the request already carries a valid session cookie, that old session row is deleted before the new one is created.

### `POST /api/auth/sign-out`

No body needed, but `Content-Type: application/json` is still required (send `{}`).

- Deletes the current session row, if any, and clears the cookie (`res.clearCookie` with the same options).
- Always `204`, even when nobody was signed in, so it is safe to call twice.

### `GET /api/auth/me`

| Case | Response |
| ---- | -------- |
| Valid, unexpired session | `200` `{ "user": PublicUser }` |
| No cookie, unknown token or expired session | `200` `{ "user": null }`. An expired or unknown cookie is also cleared |

`200` with `null`, rather than `401`, because "signed out" is a normal state, and it keeps the browser console free of errors on every page load.

- Response header `Cache-Control: no-store` on all `/api/auth/*` routes.

### Input validation (route boundary)

`server/src/routes/authInput.ts` parses the body and returns typed values or a field error. It uses the same rules as the client (`client/src/auth/signInForm.ts`), and both sides have unit tests for them.

| Field | Rule |
| ----- | ---- |
| `nickname` | string, trimmed, 1–40 characters, no control characters (`/[\p{Cc}]/u`) |
| `email` | string, trimmed, lower-cased, at most 254 characters, matches `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| `password` | string, 8–128 characters, not trimmed |
| `lang` | `en`, `fr` or `vi`, otherwise `en` |

A body that isn't an object, or a field that isn't a string, is treated as that field being invalid.

### Session middleware

- `server/src/auth/sessionMiddleware.ts` exports `loadUser`, applied to the whole `/api` app after `cookieParser()`. It reads `os_session`, looks up the session joined to the user (`expires_at > now()`), and sets `res.locals.user: PublicUser | null`. One query per request that carries the cookie, none when it doesn't.
- It also exports `requireUser`, which returns `401` `{ "error": "Sign in required" }` when `res.locals.user` is null. Nothing uses it yet; the practice API will. A test route in the integration tests proves it works.
- Type `res.locals` with a small helper (`getUser(res): PublicUser | null`) rather than `any`.

## Server files

Following CLAUDE.md: routes validate and respond; logic lives in `server/src/auth/`; SQL lives in `server/src/db/`.

| File | What it is |
| ---- | ---------- |
| `server/db/migrations/005_accounts.sql` | `app_user` and `user_session` |
| `server/src/types/user.ts` | `PublicUser`, `LangCode` (reuse the existing lang type if one exists in `server/src/types/`) |
| `server/src/db/users.ts` | `insertUser`, `findUserForSignIn(email)` (the only query returning `password_hash`), `touchLastSignIn(id)` |
| `server/src/db/sessions.ts` | `insertSession`, `findUserBySessionHash`, `deleteSession`, `deleteExpiredSessions` |
| `server/src/auth/passwords.ts` | `hashPassword`, `verifyPassword` (scrypt, format above) |
| `server/src/auth/sessionTokens.ts` | `newToken()`, `hashToken(token)`, cookie name and options |
| `server/src/auth/accounts.ts` | `signUp`, `signIn`, `signOut`: the flow, rate limiting and duplicate handling, using the db and helper modules |
| `server/src/auth/rateLimit.ts` | In-memory limiter and `resetRateLimits()` |
| `server/src/auth/sessionMiddleware.ts` | `loadUser`, `requireUser`, `getUser` |
| `server/src/routes/authInput.ts` | Body parsing and validation |
| `server/src/routes/auth.ts` | The four routes, plus the JSON content-type check |
| `server/src/app.ts` | `cookieParser()`, `loadUser`, `/api/auth` router, `trust proxy` from env |
| `server/src/test/http.ts` | Extend the test helper with `post(path, body, { cookie })` and access to response headers (`set-cookie`) |
| `server/.env.example` | Comment for `TRUST_PROXY`; note that `NODE_ENV=production` turns on secure cookies |

New dependencies: `cookie-parser` and `@types/cookie-parser` (dev). Nothing else.

## Frontend

### Session state

`client/src/auth/useSession.ts` becomes a context fed by a provider.

```ts
export type Session =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: PublicUser }
```

- `client/src/auth/SessionProvider.tsx` wraps the app in `App.tsx`. On mount it calls `GET /api/auth/me` once.
- `useSession()` returns the `Session`. `useAuth()` returns `{ signUp, signIn, signOut }`, which call the API and update the session.
- If `/me` fails (network or `500`), the session becomes `signed-out`. Browsing still works, and the next sign-in attempt shows its own error.
- Update the current users of `session.signedIn`:
  - `CaseStudyPage`: `status === 'signed-in'` goes to the practice; otherwise it opens the gate. While `loading`, a click waits for the result instead of opening the gate by mistake (simplest: treat the click as pending, then act once the status is known).
  - `PracticePage`: while `loading`, show the page's loading state (no redirect). `signed-out` redirects to `/sign-in?next=…` as today.

### API client

`client/src/api/auth.ts`: `fetchMe(signal)`, `postSignUp(values)`, `postSignIn(values)`, `postSignOut()`. They use relative `/api/auth/...` URLs (same origin through the Vite proxy, so cookies just work), send `Content-Type: application/json`, and turn error responses into a typed `AuthError` `{ status, field?, message }`.

### Sign-in page changes

The layout and tabs stay as in the [case study detail spec](case-study-detail.md#sign-in-page-design-only). What changes:

- **Name becomes Nickname.** Label "Nickname", `autocomplete="nickname"`, hint "This is what others see. Don't use your full name." Max 40 characters (`signin.errNameLong` becomes "Use 40 characters or fewer."). The form value can stay `name` internally or be renamed `nickname`; the API field is `nickname`.
- **Password:** add the 128 maximum to `validateSignIn` with its own message ("Use 128 characters or fewer.").
- **Privacy notice** under the Create account button, in small text: "We only keep your nickname, your email, your age range (not your birthday) and your password, scrambled so no one can read it. If you're under 15, ask a parent before creating an account."
- **Submitting:**
  - The button is disabled and reads "Signing in…" / "Creating your account…" while waiting. A second Enter does nothing.
  - **Success:** the session updates, then `navigate(safeNext(next, '/'), { replace: true })`.
  - **`422` with a field:** show the message under that field and focus it (same look as client-side errors).
  - **`401`:** a `warn` callout above the button: "That email and password don't match. Check them and try again." Clear the password field and focus it.
  - **`409`:** under Email: "There's already an account with this email. Try signing in instead." with a link that switches to the Sign in tab and keeps the email.
  - **`429`:** `warn` callout: "Too many tries. Wait a few minutes and try again."
  - **Network or `500`:** `warn` callout: "Something went wrong on our side. Try again in a moment."
  - Callouts sit in the existing `aria-live="polite"` region.
- **Remove** the "Accounts are coming soon" callout and its message keys.
- **Already signed in:** opening `/sign-in` redirects at once to `safeNext(next, '/')`.
- The interface language is sent as `lang` on sign-up. Signing in doesn't change the interface language.

### Header

`SignInButton` stays for signed-out students. While `loading`, the header shows the same button, disabled, so the layout doesn't jump.

Signed in, it is replaced by `client/src/components/layout/ProfileMenu.tsx`:

```text
 [ (M) Minh ▾ ]            ← button: initial in a circle + nickname (nickname hidden on small screens, like the Sign in label)
 ┌──────────────────────┐
 │ Signed in as Minh    │
 │ minh@example.com     │
 │──────────────────────│
 │ Sign out             │
 └──────────────────────┘
```

- A button with `aria-haspopup="menu"` and `aria-expanded`. The menu closes on Esc (focus back to the button), on a click outside, and after choosing an item.
- **Sign out:** calls the API, sets the session to `signed-out` and stays on the page. If the page needs an account (practice), its own redirect takes over.
- Styles in the existing layout CSS, tokens only, BEM classes (`profile-menu`, `profile-menu__panel`, `profile-menu__item`).

### i18n

Every new or changed string goes into `en`, `fr` and `vi` in `client/src/i18n/messages.ts`: the nickname label and hint, the password-too-long message, the privacy notice, the pending button labels, the five error messages, "Signed in as {nickname}" and "Sign out". Server error strings are for developers and logs; the client shows its own translated message chosen by status and `field`, never the server's text.

### Frontend files

| File | What it is |
| ---- | ---------- |
| `client/src/api/types.ts` | `PublicUser`, `LangCode` if not already there |
| `client/src/api/auth.ts` | API calls and `AuthError` |
| `client/src/auth/SessionProvider.tsx` | Context, `/me` on load, `signUp`/`signIn`/`signOut` |
| `client/src/auth/useSession.ts` | `useSession()` and `useAuth()` reading the context |
| `client/src/auth/signInForm.ts` | Nickname rules, password max |
| `client/src/auth/authErrors.ts` | Maps an `AuthError` to `{ field?: …, message: MessageKey }`, unit tested |
| `client/src/pages/SignInPage.tsx` | Real submit, pending state, errors, redirect when signed in |
| `client/src/components/layout/ProfileMenu.tsx` | Signed-in header menu |
| `client/src/components/layout/Topbar.tsx` | Chooses `SignInButton` or `ProfileMenu` |
| `client/src/pages/CaseStudyPage.tsx`, `PracticePage.tsx` | New `Session` shape and `loading` handling |
| `client/src/App.tsx` | Wrap in `SessionProvider` |

Also update the case study detail spec's "Until accounts exist" notes to point here.

## Deleting an account

There is no button yet. During testing, if a student or parent asks for an account to be deleted, run:

```sql
delete from app_user where email = lower('<email>');
```

Sessions are removed with it (`on delete cascade`). Record this in the README or ops notes.

## Before a public launch

These must be specced and built before the app is open to the public:
1. **Parental consent** for under-15s (option 1: birth year, parent email, pending account until a parent confirms), which needs **email sending**.
2. **Password reset** by email.
3. **A privacy page** linked from the create-account form, in EN, FR and VI.
4. **Deleting your account** from the app.
5. Rate limiting that works across several server instances, if the app runs on more than one.

## Acceptance criteria

### API

1. `POST /api/auth/sign-up` with a valid body returns `201` with `user` (no `passwordHash` anywhere in the body) and an `os_session` cookie that is `HttpOnly` and `SameSite=Lax` (and `Secure` when `NODE_ENV=production`). The `app_user` row has a `scrypt$…` hash, not the password.
2. Signing up again with `MINH@example.com ` (other case, trailing space) returns `409` with `field: "email"`. Two sign-ups with the same email at the same time give one `201` and one `409`, never a `500`.
3. Invalid nickname (empty, 41 characters), email or password (7 or 129 characters) returns `422` with the right field in `details`. A missing `lang` stores `en`.
4. `POST /api/auth/sign-in` with the right password returns `200` and a new cookie. A wrong password, an unknown email and a missing field all return the same `401` body.
5. `GET /api/auth/me` returns the user with a valid cookie, and `{ "user": null }` with no cookie, a made-up token, or a session whose `expires_at` is in the past (and that cookie is cleared).
6. After `POST /api/auth/sign-out`, the same cookie gets `{ "user": null }` from `/me`, and the session row is gone. Signing out twice returns `204` both times. Signing out on one device leaves another device's session working.
7. A `POST` to any auth route with `Content-Type: text/plain` or a form encoding returns `415`.
8. The 6th failed sign-in for one email within 15 minutes returns `429` with `Retry-After`, even with the right password. The 11th sign-up from one IP in an hour returns `429`.
9. `requireUser` returns `401` without a session and lets the request through with one.
10. Deleting an `app_user` row deletes its sessions.
11. Running `npm run db:migrate` twice succeeds.

### Page

12. Creating an account from the case page's gate (`/sign-in?next=/case-studies/hanoi-study-room/practice&mode=sign-up`) signs the student in and lands on the practice page. Reloading the page keeps them signed in.
13. Signed in, "Start the mission" goes straight to the practice; the gate doesn't open. Signed out, behaviour is unchanged from the case study detail spec.
14. Opening the practice URL directly while signed in shows the practice page with no flash of the sign-in page. While signed out, it redirects as before.
15. A wrong password shows the mismatch callout, clears and focuses the password field. An existing email on Create account shows the message under Email, and its link switches to Sign in with the email kept. `429` and server errors show their callouts.
16. While a request is pending, the button is disabled with its pending label, and pressing Enter again sends nothing.
17. Signed in, the header shows the profile menu with the nickname; it opens and closes with the mouse and the keyboard (Enter, Esc). Sign out returns the header to "Sign in", and on the practice page it redirects to sign-in.
18. Opening `/sign-in` while signed in redirects to `next` (if safe) or `/`. `next=//evil.com` still goes to `/`.
19. Create account shows the nickname hint and the privacy notice. Nothing in the form asks for a real name.
20. All new text appears in EN, FR and VI. Light and dark themes look right. At 375px nothing scrolls sideways and the profile menu fits on screen.
21. `npm test`, `npm run build` and `npm run lint` pass. No raw hex in components.

## Testing

- **Server unit tests:**
  - `authInput` rules (AC 3)
  - `hashPassword` / `verifyPassword`: round trip, wrong password, a tampered hash string
  - the rate limiter windows, with fake timers
- **Server integration tests** (need `TEST_DATABASE_URL`): AC 1–11, through the extended test HTTP helper. Call `resetRateLimits()` in `beforeEach`.
- **Client unit tests:**
  - `validateSignIn` with the nickname and password limits
  - `authErrors` mapping for 422 (each field), 401, 409, 429, 500 and network errors
- **By hand in the browser:** AC 12–20, at 1440 and 375px, in Chrome and Safari (Safari is strict about cookies on `localhost`).

## Decisions (2026-11-21)

1. **Privacy approach:** option 2, minimal data and a clear notice, for testing with a small known group. Consent comes before a public launch. *(Chosen by the product owner.)*
2. **Sessions in Postgres with an `HttpOnly` cookie**, not JWT or hosted auth. *(Proposed; no objection.)*

## Calls made while writing (check these)

- Table name `app_user`; nickname max **40** (the design said a 60-character name).
- 30-day sessions, not extended on use.
- scrypt from Node instead of a bcrypt or argon2 library: no new dependency.
- `cookie-parser` as the one new dependency.
- Duplicate email on sign-up says so (`409`) instead of hiding it.
- `/me` returns `200 { user: null }` when signed out, not `401`.
- No password composition rules, only a length of 8 to 128.
- `preferred_lang` is stored at sign-up but nothing uses it yet. It's there for future emails.
- No seeded test users.

## As built

- **Types:** the language type is the existing `ContentLang` (`en | fr | vi`), not a new `LangCode`. Auth error bodies are typed as `AuthErrorBody` on both sides.
- **Input types** (`SignUpInput`, `SignInInput`) live in `server/src/auth/accounts.ts`, so `auth/` doesn't import from `routes/`.
- **Malformed JSON** on any route returns `400 { "error": "Invalid JSON" }` instead of Express's HTML error page (`server/src/app.ts`).
- **Database failure while loading a session** counts as signed out (logged), so public pages keep working.
- **Sign-up rate limit** counts only requests that pass validation; a `422` doesn't use up an attempt.
- **`SessionProvider`** wraps the app in `client/src/main.tsx` (next to `I18nProvider`), not in `App.tsx`. The context lives in `client/src/auth/sessionContext.ts`.
- **Errors in the form:** server field errors stay under their field until that field is edited. Callouts use the title "Couldn't sign you in" / "Couldn't create your account" with the message as the body. The callouts sit above the submit button; the privacy notice sits below it.
- **Start the mission while the session loads:** the click is remembered and acted on once `/me` answers.
- **Practice page while loading:** shows "Checking your account…" instead of redirecting.
- **Header while loading:** the Sign in button shows, disabled.
- **Tests:** `server/src/routes/auth.integration.test.ts` (AC 1–11), `server/src/auth/passwords.test.ts`, `server/src/auth/rateLimit.test.ts`, `server/src/routes/authInput.test.ts`, `client/src/auth/signInForm.test.ts`, `client/src/auth/authErrors.test.ts`.
