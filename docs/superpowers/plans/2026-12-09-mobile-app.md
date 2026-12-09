# Mobile App (React Native) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A learner mobile app (iOS and Android) for Our Summer that covers everything the web app offers a signed-in student, with no admin features.

**Architecture:** A new `mobile/` Expo app (TypeScript, Expo Router) talks to the existing Express `/api`. It uses the same API and rule code as the web client. The pure TypeScript modules in `client/src` (API types, i18n messages, board/lab/AI rules, error parsing, sign-in form rules) are imported straight from `client/src` through a `@shared/*` alias and Metro `watchFolders`, so there is still one copy of each. A portability test keeps those modules free of DOM and three.js code. The server gets one change, a bearer-token session transport, because native apps can't rely on `HttpOnly` cookies. 3D scenes (lab bench, later the case simulation board) run in a `react-native-webview` that only draws the scene. The native side holds the state, the rules and the API calls, and talks to the WebView over a typed `postMessage` bridge.

**Tech Stack:** Expo (the current SDK, pinned when the app is scaffolded), React Native, Expo Router, TypeScript (`verbatimModuleSyntax`, strict), `expo-secure-store`, `@react-native-async-storage/async-storage`, `expo-localization`, `react-native-svg`, `react-native-webview`, Jest via `jest-expo` + `@testing-library/react-native`, Maestro for E2E, EAS Build.

**Spec:** `docs/specs/mobile-app.md`, written and approved in Task 1 (screen list, navigation, mobile UX states). This plan already fixes the architectural decisions below. Each screen task follows the web spec it names (for example `docs/specs/ai-basics.md`).

## Global Constraints

- No admin features on mobile: no `/api/admin` calls, no edit/new screens, no hub drafts, no `DesignPreview`, nothing read from `isAdmin`. If an admin signs in on mobile, they see the learner app.
- The server refuses admin routes for bearer sessions (Task 3), so a mobile token can never do admin work.
- One source of truth. API types, `messages` (EN/FR/VI), `simulation.ts`, `labBench.ts` and `aiRules.ts` are imported from `client/src` and never copied. Mobile-only interface text is added to `client/src/i18n/messages.ts` under a `mobile.` key prefix, with `fr` and `vi`.
- No hard-coded interface text in mobile components. Every string goes through `t()`.
- Colours and sizes only come from `mobile/src/theme/tokens.ts`, which is checked against `client/src/styles/tokens.css` (Task 5). No raw hex in components.
- Content images: the client renders only the URLs the API returns, resolved against `EXPO_PUBLIC_API_URL`. No images bundled in `mobile/assets/` except the app icon and splash.
- The session token lives only in `expo-secure-store` and is never logged or written to AsyncStorage.
- No filler, placeholder or fake content. Lists with no data (case studies today) show the real empty state.
- `npm test` at the root also runs `npm test --prefix mobile`.
- Children's data: the app stores nothing about the user on the device except the session token, the interface language and the onboarding/tour flags.
- Public store release is blocked until the parental-consent flow in `docs/specs/accounts-sign-in.md` ("Before a public launch") exists. Internal testing (TestFlight / Play internal track) doesn't need it.

## Review Focus

1. **Expired or revoked token:** the server answers 401 to any call. Expected: mobile clears the secure-store token, returns to sign-in with `next` set to the current route, and never loops. Test: `apiClient.test.ts` "clears the session and reports signed-out on 401" (Task 6).
2. **App killed in the middle of a lab bench or AI lesson:** expected: reopening resumes from the server session (`fetchLabSession`, AI practice state), the same as a page reload on web. Test: `LabPracticeScreen.test.tsx` "restores the bench from the server session on mount" (Task 15).
3. **No network or a server that can't be reached:** `fetch` throws, so there's no status code. Expected: a translated "can't reach Our Summer" state with a retry, and the session is not cleared. Test: `apiClient.test.ts` "network failure is an ApiNetworkError and keeps the token" (Task 6).
4. **Language switch while a screen is open:** expected: interface text changes at once and content refetches with the new `lang`, the same as on web. Test: `I18nProvider.test.tsx` "persists the language and notifies subscribers" (Task 7), plus one list screen test that the refetch uses the new `lang` (Task 9).
5. **WebView bridge gets a malformed or out-of-date message** (old embed build, double tap): expected: the native side ignores messages that fail `parseBridgeMessage` and logs them in dev only, and bench state stays as it was. Test: `bridge.test.ts` "rejects unknown types and stale protocol versions" (Task 14).

---

## Phase A: Spec and server foundation

### Task 1: Mobile spec

**Files:**
- Create: `docs/specs/mobile-app.md`

- [ ] **Step 1:** Run the `specify` skill for "mobile app (learners only)". The scope is the screens in Tasks 8–16, tab navigation (Learn, Practice, Achievements, Profile), deep links (`oursummer://` plus the same path shapes as `client/src/lib/paths.ts`), offline/error states and the decisions in this plan's header.
- [ ] **Step 2:** Get the user's approval and save it. Then link it from the Notion Product & Business page (`420a770c5ae681d18632e6bd09cf9dff`) as a link only, without copying the spec.
- [ ] **Step 3: Commit** `git commit -m "Add approved mobile app spec"`

### Task 2: Bearer session transport

**Files:**
- Modify: `server/src/auth/sessionMiddleware.ts` (`sessionToken`)
- Modify: `server/src/routes/auth.ts` (`respond`, sign-out)
- Modify: `server/src/types/user.ts`, `client/src/api/types.ts`, `client/src/api/types.contract.test.ts`
- Modify: `docs/specs/accounts-sign-in.md` (new "Mobile sessions" section)
- Test: `server/src/routes/auth.integration.test.ts`

**Interfaces:**
- Produces: request header `X-Session-Transport: bearer` on `POST /api/auth/sign-up|sign-in`. When it's present, no cookie is set and the body is `AuthResponse = { user: PublicUser; token: string }`. Without it, the body stays `{ user }`. Every `/api` request accepts `Authorization: Bearer <token>`, which is checked before the cookie. `sessionToken(req): string | undefined` keeps its signature. New exports: `SESSION_TRANSPORT_HEADER = 'x-session-transport'` and `authVia(res): 'cookie' | 'bearer' | null` from `sessionMiddleware.ts` (set in `loadUser` as `res.locals.authVia`).

- [ ] **Step 1: Write the failing tests** in `auth.integration.test.ts`:

```ts
it('returns a token and sets no cookie when the bearer transport is asked for', async () => {
  const res = await server.post('/api/auth/sign-up', minh, { headers: { 'x-session-transport': 'bearer', 'x-forwarded-for': '10.0.0.1' } })
  expect(res.status).toBe(201)
  expect(sessionCookie(res.setCookies)).toBeNull()
  expect((res.body as { token: string }).token).toMatch(/^[A-Za-z0-9_-]{43}$/)
})
it('authenticates /me with Authorization: Bearer', async () => { /* sign up as above, GET /api/auth/me with the header → user.email === minh.email */ })
it('sign-out with a bearer token ends that session', async () => { /* POST sign-out with the header → 204; the same token on /me → user null */ })
it('an unknown bearer token is signed out, not an error', async () => { /* GET /me with Bearer junk → 200, user null */ })
it('keeps the cookie flow unchanged without the header', async () => { /* sign-up → cookie set, body has no token */ })
```

- [ ] **Step 2: Run** `npm test --prefix server -- auth.integration`. Expected: the new tests FAIL (no token in the body).
- [ ] **Step 3: Implement.** `sessionToken` reads `Authorization` (case-insensitive `Bearer ` prefix, non-empty) before the cookie. `respond` takes `transport: 'cookie' | 'bearer'`, read from the header. With a bearer session, `loadUser` doesn't call `clearCookie`. Add `AuthResponse` to both types files and one line to the contract test.
- [ ] **Step 4: Run** the server tests and `npm test --prefix client` (contract). Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Accept bearer sessions for the mobile app"`

### Task 3: Admin stays web-only

**Files:**
- Modify: `server/src/auth/sessionMiddleware.ts` (`requireAdmin`)
- Test: `server/src/routes/admin.integration.test.ts`

**Interfaces:**
- Consumes: `authVia(res)` from Task 2.
- Produces: `requireAdmin` sends `403 'Admin tools are only on the web'` when `authVia(res) === 'bearer'`, even for an admin.

- [ ] **Step 1: Write the failing test:** `it('refuses admin routes for a bearer session, even for an admin')`. Sign in an admin with the bearer transport, call `GET /api/admin/case-studies` with the bearer header, and expect status 403 and `body.error.code === 'forbidden'` (the code `CODE_OF[403]` gives). Add a second test that the same admin with the cookie still gets 200.
- [ ] **Step 2: Run** `npm test --prefix server -- admin.integration`. Expected: FAIL (200).
- [ ] **Step 3: Implement** the check in `requireAdmin`, after the signed-in check. Add the line to `docs/specs/api-errors.md` if it lists 403 messages.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Keep admin routes off bearer sessions"`

---

## Phase B: Mobile foundation

### Task 4: Scaffold `mobile/` and share pure modules

**Files:**
- Create: `mobile/` (Expo Router TypeScript template), `mobile/metro.config.js`, `mobile/tsconfig.json`, `mobile/babel.config.js`, `mobile/.env.example` (`EXPO_PUBLIC_API_URL=http://localhost:3001`)
- Create: `mobile/src/shared/index.ts` (re-exports from `@shared/*`: the only door into `client/src`)
- Test: `mobile/src/shared/portability.test.ts`
- Modify: root `package.json` (`install:all`, `test`, `dev:mobile`), `docs/codebase-map.md` (add the `mobile/` table), `CLAUDE.md` (Commands and the mobile/shared rule)

**Interfaces:**
- Produces: the alias `@shared/*` → `../client/src/*` (tsconfig `paths` + `babel-plugin-module-resolver`, and Metro `watchFolders: [path.resolve(__dirname, '../client/src')]`). Mobile code imports shared code only through `mobile/src/shared/index.ts`. Allow-list: `api/types`, `api/errors`, `i18n/messages`, `i18n/languages`, `components/simulation/simulation`, `three/kitSlugs`, `components/lab/practice/labBench`, `components/aiBasics/aiRules`, `auth/signInForm`, `lib/pagination`, `lib/paths`, `lib/ageGroups`, `lib/homeSuggestion`.

- [ ] **Step 1: Write the failing test.** `portability.test.ts` walks the import graph from each allow-listed file (a regex on `import ... from '...'`, resolving relative paths). Two tests:
  - `'shared modules import only other shared modules'`: every reached file is in the allow-list.
  - `'shared modules use no DOM, React DOM or three.js'`: no reached file contains `from 'react-dom'`, `from 'three'`, `window.`, `document.`, `localStorage`.
- [ ] **Step 2: Run** `npm test --prefix mobile`. Expected: FAIL until the alias exists, then it shows any real leak. Fix a leak by moving the pure part into its own file in `client/src`, keeping the web imports working. `lib/paths.ts` imports `type AdminKind` from `api/admin`: move `AdminKind` into `api/types.ts`.
- [ ] **Step 3:** Fill in `mobile/src/shared/index.ts`. Add an `app/index.tsx` that renders `t('mobile.appName')` so the alias is used end to end.
- [ ] **Step 4: Run** `npm test` at the root and `npx expo start` with a smoke launch on the iOS simulator. Expected: all tests pass and the app shows the name.
- [ ] **Step 5: Commit** `git commit -m "Scaffold the mobile app and share pure client modules"`

### Task 5: Theme tokens

**Files:**
- Create: `mobile/src/theme/tokens.ts`, `mobile/src/theme/fonts.ts` (JetBrains Mono via `expo-font`, the same family as web)
- Test: `mobile/src/theme/tokens.contract.test.ts`

**Interfaces:**
- Produces: `export const tokens: { color: Record<string, string>; space: Record<string, number>; radius: Record<string, number>; font: Record<string, number> }`. The keys are the CSS custom property names without `--` and the group prefix, so `--color-surface` becomes `tokens.color.surface`. Pixel values become numbers.

- [ ] **Step 1: Write the failing test** `'every mobile token equals its tokens.css value'`. Parse `client/src/styles/tokens.css` (the `:root` block, `--name: value;`), then check every `tokens.color.x` against `--color-x` and every `space`/`radius`/`font` against `--space-x` etc. Compare `px` as numbers and colours lower-cased.
- [ ] **Step 2: Run.** Expected: FAIL (the module is missing).
- [ ] **Step 3: Implement** `tokens.ts` with only the tokens the mobile screens use (add more as screens need them). Leave out the `--color-3d-*` tokens: the WebView reads those from CSS.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add mobile theme tokens checked against tokens.css"`

### Task 6: API client and session

**Files:**
- Create: `mobile/src/api/client.ts`, `mobile/src/api/auth.ts`, `mobile/src/auth/tokenStore.ts`, `mobile/src/auth/SessionProvider.tsx`, `mobile/src/auth/useSession.ts`
- Create: `mobile/app/sign-in.tsx` (sign-in and create-account, the same fields and rules as web: `signInForm.ts`)
- Test: `mobile/src/api/client.test.ts`, `mobile/src/auth/SessionProvider.test.tsx`, `mobile/app/sign-in.test.tsx`

**Interfaces:**
- Consumes: `AuthResponse`, `PublicUser`, `readApiError` and `fieldOf` (shared), and the `X-Session-Transport` header from Task 2.
- Produces:
  - `apiFetch<T>(path: string, init?: { method?: 'GET'|'POST'|'PUT'|'PATCH'|'DELETE'; body?: unknown; signal?: AbortSignal }): Promise<T>`. It prefixes `EXPO_PUBLIC_API_URL`, adds `Authorization` when there's a token, sends JSON, returns `undefined` on 204, throws `ApiError` (`{ status, code, message, details }`) on non-2xx and `ApiNetworkError` when `fetch` rejects. On 401 it calls `onUnauthorized()`.
  - `assetUrl(apiPath: string): string`, which resolves an API-returned image URL.
  - `tokenStore: { get(): Promise<string|null>; set(t: string): Promise<void>; clear(): Promise<void> }`, backed by `expo-secure-store` with key `os_session`.
  - `useSession(): { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; user: PublicUser }` and `useAuth(): { signIn(input), signUp(input), signOut(), refresh() }`.

- [ ] **Step 1: Write the failing tests** (mock `fetch` and `expo-secure-store`):
  - `'adds the bearer header when a token is stored'`
  - `'clears the session and reports signed-out on 401'` (Review Focus 1)
  - `'network failure is an ApiNetworkError and keeps the token'` (Review Focus 3)
  - `'sign-in sends X-Session-Transport: bearer and stores the returned token'`
  - `'sign-out clears the token even when the request fails'`
  - `'assetUrl joins the base URL and an /api path once'`
  - sign-in screen: `'shows the field error under the field the API names'`
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Port the mobile `api/*` modules from `client/src/api/*` as thin calls to `apiFetch` with the same function names and return types, so screens read the same way as web. The provider loads the token, then calls `GET /api/auth/me`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add the mobile API client and bearer session"`

### Task 7: Mobile i18n

**Files:**
- Create: `mobile/src/i18n/I18nProvider.tsx`, `mobile/src/i18n/useI18n.ts`
- Modify: `client/src/i18n/messages.ts` (the `mobile.*` keys in en/fr/vi)
- Test: `mobile/src/i18n/I18nProvider.test.tsx`

**Interfaces:**
- Consumes: `messages` and the `languages` list (shared).
- Produces: `useI18n(): { lang: ContentLang; t(key: MessageKey, vars?: Record<string, string|number>): string; setLang(l: ContentLang): Promise<void> }`, the same shape as the web `useI18n`. The first language comes from the signed-in user's `preferredLang`, then AsyncStorage `os_lang`, then `expo-localization`, then `en`.

- [ ] **Step 1: Write the failing tests:** `'picks the device language when supported'`, `'falls back to en for unsupported device languages'` and `'persists the language and notifies subscribers'` (Review Focus 4).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** For the same placeholder syntax, reuse the interpolation the web `context.ts` uses. If it's pure, add it to the shared allow-list rather than rewriting it.
- [ ] **Step 4: Run** the mobile tests and `npm test --prefix client` (`messages.test.ts` checks the new keys). Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Add mobile i18n on the shared messages"`

---

## Phase C: Learner screens (no 3D)

Each screen task has the same shape: write the screen test with `@testing-library/react-native` and a mocked `apiFetch`, run it and see it fail, build the screen from `mobile/src/components/ui/` primitives (Button, Card, Pill, ListItem, EmptyState, ErrorState, Spinner, which Task 8 creates), run it and see it pass, then commit. Every list screen gets three tests: `'renders the API items'`, `'shows the empty state when the list is empty'` and `'shows the error state with retry when the request fails'`. Each one follows the web spec named.

### Task 8: App shell, Start and Home

**Files:** `mobile/app/_layout.tsx` (providers, fonts, splash), `mobile/app/(tabs)/_layout.tsx` (Learn, Practice, Achievements, Profile), `mobile/app/index.tsx` (Start, signed-out), `mobile/app/(tabs)/learn/index.tsx` (Home), `mobile/src/components/ui/*`, `mobile/src/auth/RequireSession.tsx`
**Specs:** `home-page.md`, `home-onboarding.md`, `product-tour.md` (the tour becomes a short native coach-mark sequence that stores `tourDoneAt` through the same profile call)
**Tests:** `'signed-out users see Start; signed-in users land on Learn'`, `'a protected route redirects to sign-in with next'`, `'Home shows the suggestion from /api/home'`

### Task 9: Life Science

**Files:** `mobile/src/app/(tabs)/(learn)/life-science/index.tsx`, `[slug].tsx`
**Specs:** `life-science-list.md`, `life-science-course-detail.md`
**Extra test:** `'refetches with the new lang after a language switch'` (Review Focus 4)

### Task 10: Chemistry lab list and experiment detail

**Files:** `mobile/src/app/(tabs)/(learn)/chemistry-lab/index.tsx`, `[slug]/index.tsx`, `mobile/src/components/lab/SafetyCallout.tsx`, `GuessCard.tsx`, `WhatIfResultCard.tsx`
**Specs:** `chemistry-lab-list.md`, `experiment-detail.md`, `lab-learning-loop.md` (predict, What if? and Remember it? work without the bench)
**Extra test:** `'the safety callout is shown before the practice button'`

### Task 11: AI Basics

**Files:** `mobile/src/app/(tabs)/(learn)/ai-basics/index.tsx`, `[slug]/index.tsx`, `[slug]/play.tsx`, `mobile/src/components/aiBasics/boards/{AiBoard,NextWordBoard,PixelsBoard,SequenceBoard,SortBoard,TrainBoard}.tsx`
**Spec:** `ai-basics.md`. Answers are checked with the shared `aiRules.ts`, the same as on web. Drag interactions use `react-native-gesture-handler`, and each board has a tap alternative for accessibility.
**Extra tests:** one test per board, `'<Board> reports done exactly when aiRules.isDone is true'`, using the seeded lesson data from `server/db/seeds/042_ai-basics.sql` (copied into a fixture by a script that reads the seed, not written by hand).

### Task 12: Practice list, Achievements, Profile

**Files:** `mobile/app/(tabs)/practice/index.tsx`, `mobile/app/(tabs)/achievements/index.tsx`, `mobile/app/(tabs)/profile/index.tsx`
**Specs:** `practice.md`, `achievements.md`, `profile.md` (edit nickname, language, password, sign out. No admin entry anywhere)
**Extra test:** `'profile never shows admin controls for an admin user'`

### Task 13: Case studies and Device Hub (read-only)

**Files:** `mobile/src/app/(tabs)/(learn)/case-studies/index.tsx`, `[slug].tsx`, `mobile/src/app/(tabs)/(learn)/device-hub/index.tsx`, `[slug].tsx`
**Specs:** `case-study-list.md`, `case-study-detail.md`, `case-study-search-filters.md`. The Device Hub shows only the published shelf, with no drafts. The 6 views come from the API's SVG URLs and are drawn with `SvgUri`.
**Note:** no case studies are seeded right now, so the list shows the real empty state. Don't add fixture cases. The tests mock the API with the empty list, and with a case read from `docs/cases/` only through the real seed path if the seeds bring cases back.

---

## Phase D: 3D through a WebView renderer

### Task 14: Embed renderer and bridge protocol

**Files:**
- Create: `client/src/embed/bridge.ts` (pure, so it's on the shared allow-list), `client/src/embed/labBenchEmbed.ts` (a Vite entry `embed.html` that mounts `three/lab/LabBench` full-screen and wires the bridge), `client/embed.html`
- Modify: `client/vite.config.ts` (second input), `server/src/routes/client.ts` (serve `/embed.html`)
- Test: `client/src/embed/bridge.test.ts`

**Interfaces:**
- Produces:
  - `BRIDGE_VERSION = 1`
  - `type ToScene = { v: 1; type: 'bench'; bench: BenchView } | { v: 1; type: 'camera'; view: CameraView } | { v: 1; type: 'effect'; reaction: string }`
  - `type FromScene = { v: 1; type: 'ready' } | { v: 1; type: 'pick'; ref: LabRef } | { v: 1; type: 'error'; message: string }`
  - `parseBridgeMessage(raw: string): FromScene | ToScene | null`
- The embed page needs no session and calls no API. It only draws. `BenchView`, `CameraView` and `LabRef` are the existing types.

- [ ] **Step 1: Write the failing tests:** `'round-trips every message type'`, `'rejects unknown types and stale protocol versions'` (Review Focus 5) and `'rejects non-JSON'`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** `bridge.ts` and the embed entry, which listens on `window` `message` and posts with `window.ReactNativeWebView.postMessage`. The web `LabPractice` stays unchanged.
- [ ] **Step 4: Run** the client tests and `npm run build --prefix client`. Expected: PASS, and `dist/embed.html` exists with the three.js chunk lazy as before.
- [ ] **Step 5: Commit** `git commit -m "Add a renderer-only 3D embed with a typed bridge"`

**Decision recorded:** the WebView renderer was chosen over `expo-gl` + three.js. The existing `LabBench`, `effects.ts` and `sounds.ts` use DOM canvas, pointer events and WebAudio, and porting them would leave two 3D codebases to keep in step. Revisit only if WebView frame rate on low-end Android is below the spec's floor (measure it in Task 15).

### Task 15: Mobile lab practice

**Files:** `mobile/src/app/(tabs)/(learn)/chemistry-lab/[slug]/practice.tsx`, `mobile/src/components/lab/SceneView.tsx` (the WebView plus bridge), `LabBar.tsx`, `FeedbackBox.tsx`, `ItemSheet.tsx` (a bottom sheet that replaces `LabActionMenu`/`ItemTooltip`), `mobile/src/components/coach/CoachChat.tsx` (Pin, 2D, the same `/api` coach calls)
**Spec:** `experiment-practice.md`, `practice-hands-on.md`, `practice-coach.md`
**Consumes:** `labBench.ts` (shared: `apply`, `isDone`, `menuOptions`, `benchErrors`…), the bridge from Task 14, and `fetchLabSession`/`saveBench`/`sendLabTick`/`restartLab` (mobile API port).
**Tests:**
- `'restores the bench from the server session on mount'` (Review Focus 2)
- `'a pick from the scene opens the item sheet with labBench.menuOptions'`
- `'applying an action sends the new bench to the scene and saves it'`
- `'shows a 2D bench list (BenchMirror) when the scene posts error'`
- `'ignores bridge messages that fail parseBridgeMessage'`
**Manual check:** frame rate on one low-end Android device, recorded in the spec.

### Task 16: Case practice board (deferred)

Build it when case studies are seeded again after the IoT lab rebuild. It uses the same bridge, extended with `SimulationBoard` messages, and the shared `simulation.ts` rules. Don't start this task before then: there's no content to test it with.

---

## Phase E: Release readiness

### Task 17: E2E, builds and store prep

**Files:** `mobile/.maestro/{sign-in,ai-lesson,lab-practice,language-switch}.yaml`, `mobile/eas.json` (development, preview, production), `mobile/app.config.ts` (bundle IDs, `oursummer` scheme, no tracking permissions), `docs/specs/mobile-app.md` (a release checklist section)
- [ ] **Step 1:** Write the four Maestro flows against a local server with the real seeds. Each flow signs up a fresh user, so they don't share state.
- [ ] **Step 2: Run** `maestro test mobile/.maestro`. Expected: all pass on the iOS simulator and an Android emulator.
- [ ] **Step 3:** Run an EAS `preview` build and hand it out to internal testers.
- [ ] **Step 4: Commit** `git commit -m "Add mobile E2E flows and build profiles"`
- **Blocker before a public store release:** the parental-consent flow (accounts spec) and store privacy labels ("data not linked to tracking": email, nickname). Track it on the Notion Product & Business roadmap.
