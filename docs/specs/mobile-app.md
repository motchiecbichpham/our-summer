# Feature spec: Mobile app (learners only)

Status: **Draft — awaiting approval**

Builds on: the web specs named in the screen table, [Accounts and sign-in](accounts-sign-in.md), [API errors](api-errors.md). Plan: `docs/superpowers/plans/2026-12-09-mobile-app.md`.

## 1. Problem

Students use Our Summer on phones, but the web app is built for a browser: cookie sessions, hover menus, a desktop 3D canvas. A native app (iOS and Android) gives a signed-in learner the same learning experience, with touch-first controls and a session that survives in the app. Admin tools are not part of it.

## 2. Scope

**In scope**
- A new `mobile/` Expo app (TypeScript, Expo Router) for signed-in learners, using the existing `/api`.
- Screens: Start, sign-in and create account, Home, Life Science, Chemistry lab (list, detail, predict / What if? / Remember it?, practice with the 3D bench and coach), AI Basics (list, lesson, play), Practice list, Achievements, Profile, Case studies and Device Hub (read-only).
- Tab navigation, deep links, language switch (EN, FR, VI), offline and error states.
- One server change: a bearer-token session transport, and admin routes refused for it.

**Out of scope**
- Admin features of any kind: no `/api/admin` calls, no edit or new screens, no hub drafts, no `DesignPreview`, nothing read from `isAdmin`.
- Case practice (simulation board): deferred until case studies are seeded again (plan Task 16).
- Push notifications, offline lessons, in-app purchases, tablet layouts, parental-consent flow (see Open questions).
- Any new content. No case studies are seeded today, so that list shows its real empty state. No fake cases, experiments, devices or materials.

## 3. Stories and flows

Stories (all for a signed-in student):
1. I create an account or sign in on my phone and stay signed in after closing the app.
2. I open a link such as `oursummer://chemistry-lab/<slug>` and land on that screen, or on sign-in first and then on it.
3. I follow a chemistry experiment: read the safety note, guess, practise on the 3D bench with the coach, see What if? and Remember it?.
4. I play an AI Basics lesson with taps (drag has a tap alternative).
5. I see my progress, achievements and profile, change nickname, language and password, and sign out.
6. I switch language and see the interface and content change at once.
7. With no network I see a clear message and can retry, without being signed out.

Main flows:
- **Launch:** splash, read token from secure store, `GET /api/auth/me`. Signed out: Start. Signed in: Learn tab (or the deep-link target).
- **Sign-in:** form (same fields and rules as web) sends `X-Session-Transport: bearer`, stores the returned token, goes to `next` or Learn.
- **Expired session:** any 401 clears the token and returns to sign-in with `next` set to the current route. No retry loop.
- **Lab practice:** Experiment detail, safety callout, Practice, the phone turns to landscape (`mobile-lab-landscape.md`), scene in a WebView, hold and drag an item as on the web (from the shelf or the bench, a liquid held over a container pours; design: `docs/superpowers/specs/2026-12-15-mobile-lab-drag-design.md`), actions saved to the server session, resume on reopen.

## 4. UX/UI design and states

Screens follow the web specs; this spec only records what differs on a phone. Design tokens come from `mobile/src/theme/tokens.ts`, checked against `client/src/styles/tokens.css`.

**Tabs:** Learn, Practice, Achievements, Profile. Detail screens push onto the tab's stack. Start and sign-in sit outside the tabs.

| Screen | Tab and route | Follows web spec | Mobile difference |
| ------ | ------------- | ---------------- | ----------------- |
| Start | `/` (signed out) | `home-onboarding.md` | Native sign-in and create-account buttons |
| Sign-in | `/sign-in?next=` | `accounts-sign-in.md` | Bearer transport; field errors under the field the API names |
| Home | Learn `/` | `home-page.md`, `product-tour.md` | Tour becomes short native coach marks; `tourDoneAt` saved through the profile call |
| Life Science | Learn `/life-science`, `/:slug` | `life-science-list.md`, `life-science-course-detail.md` | Stacked cards |
| Chemistry lab | Learn `/chemistry-lab`, `/:slug` | `chemistry-lab-list.md`, `experiment-detail.md`, `lab-learning-loop.md` | On the detail page, the practice button is right after the cover, at the right of the topic tag's row (yellow for "Try it again"); the safety callout is below it, and the lab's intro shows the notes again |
| Lab practice | `/chemistry-lab/:slug/practice` | `experiment-practice.md`, `practice-hands-on.md`, `practice-coach.md` | One landscape screen, items in a side panel (`mobile-lab-landscape.md`); 3D in a WebView; hold-to-drag with the web's drop rules (`labDrag.ts`); the item sheet, by tap, only with a screen reader or without 3D; 2D bench list fallback |
| AI Basics | Learn `/ai-basics`, `/:slug`, `/:slug/play` | `ai-basics.md` | Gesture drag with a tap alternative on every board |
| Practice | Practice `/practice` | `practice.md` | Only the filter (All, In progress, Finished) and the started items, in 1 column; no greeting or footer. A card has the cover with a progress icon at its top right (green check: done; amber hourglass: doing), the type, title and description; tapping an experiment or an AI lesson always opens its detail page first, whose button opens the lab or the activity. No buttons, dates or "Remember it?" tag |
| Achievements | `/achievements` | `mobile-achievements.md` | The week's progress: study time, stars, missions, badges |
| Badges | `/badges` | `achievements.md` | Behind "See all" on Achievements. Same rules, same data |
| Profile | `/profile` | `profile.md` | Nickname, language, password, sign out; never an admin entry |
| Case studies | Learn `/case-studies`, `/:slug` | `case-study-list.md`, `case-study-detail.md`, `case-study-search-filters.md` | Read-only; no practice button while Task 16 is deferred |
| Device Hub | Learn `/device-hub`, `/:slug` | (hub pages) | Published shelf only; 6 views from API SVG URLs |

**Header:** every signed-in page but Home starts with the shared `ScreenHeader`: the title in the centre, a back button on the left. Back is always the previous screen, the same as Android back and the iOS swipe: each of the Learn, Practice and Achievements tabs has its own stack of the shared pages, so a page opens over the screen it was opened from. Only with nothing behind it does the button open a fixed page. The tabs' own pages (Practice, Achievements, Profile) have no back button. A running lab keeps its own landscape header (`mobile-lab-landscape.md`).

**States every screen has**

| State | Behaviour |
| ----- | --------- |
| Loading | Spinner or skeleton; never a blank screen |
| Empty | The real empty state from the web spec (case studies today) |
| Error from the API | Translated message from `{ error: { message } }`, with a retry |
| No network (`fetch` rejects) | "Can't reach Our Summer" with a retry; token kept |
| 401 | Clear token, go to sign-in with `next` |
| Offline after load | Already loaded content stays on screen; writes fail with the no-network state |

**Accessibility:** every drag has a tap alternative; touch targets follow the tokens' minimum size; the 3D scene has a 2D list fallback.

**Interface text:** all through `t()`. Mobile-only text lives in `client/src/i18n/messages.ts` under `mobile.*`, with `fr` and `vi`.

## 5. Requirements

Functional
- F1. Sign-up, sign-in, sign-out and `me` work with a bearer token stored only in `expo-secure-store`.
- F2. All learner screens in section 4 work against the existing endpoints; no endpoint is added for them.
- F3. Deep links: scheme `oursummer://` plus the same path shapes as `client/src/lib/paths.ts` (for example `/chemistry-lab/:slug`, `/chemistry-lab/:slug/practice`, `/ai-basics/:slug/play`, `/life-science/:slug`, `/achievements`, `/profile`). A protected target while signed out goes to `/sign-in?next=<path>` and returns after. Unknown paths open Learn.
- F4. Language: first from the user's `preferredLang`, then stored `os_lang`, then the device language, then `en`. A switch changes interface text at once and refetches content with the new `lang`.
- F5. Lab bench and AI answers are checked with the shared rules (`labBench.ts`, `aiRules.ts`), the same as web.
- F6. Reopening mid-lab or mid-lesson restores from the server session.
- F7. Admin: a mobile token can never reach `/api/admin`; an admin who signs in sees the learner app.

Non-functional
- N1. Shared pure modules (`api/types`, `api/errors`, `i18n/messages`, `i18n/languages`, board, lab and AI rules, `signInForm`, `pagination`, `paths`, `ageGroups`, `homeSuggestion`, `three/kitSlugs`) are imported from `client/src` through `@shared/*`, never copied. A portability test keeps them free of DOM and three.js.
- N2. No raw hex or hard-coded text in components; content images come only from API URLs.
- N3. The device stores only the session token, interface language and onboarding/tour flags. The token is never logged or written to AsyncStorage.
- N4. Lab scene on a low-end Android device: frame rate measured and recorded here (floor to be set, see Open questions). **Not measured yet:** the Task 15 build has no device run (open item, see Open questions 2).
- N5. Public store release is blocked until the parental-consent flow in `accounts-sign-in.md` ("Before a public launch") exists. Internal testing (TestFlight, Play internal track) is allowed.

## 6. API contracts

No new endpoints. The server change is the session transport (plan Task 2), recorded in `accounts-sign-in.md` under "Mobile sessions".

- Request header `X-Session-Transport: bearer` on `POST /api/auth/sign-up` and `POST /api/auth/sign-in`. With it, no cookie is set and the body is `AuthResponse = { user: PublicUser; token: string }`. Without it, the body stays `{ user }` and the cookie flow is unchanged.
- Every `/api` request accepts `Authorization: Bearer <token>`, checked before the cookie. An unknown token is treated as signed out (`GET /api/auth/me` answers 200 with `user: null`).
- `POST /api/auth/sign-out` with a bearer token ends that session (204).
- `sessionToken(req): string | undefined` keeps its signature. New exports in `sessionMiddleware.ts`: `SESSION_TRANSPORT_HEADER = 'x-session-transport'` and `authVia(res): 'cookie' | 'bearer' | null` (set in `loadUser` as `res.locals.authVia`).
- `requireAdmin` answers `403` ("Admin tools are only on the web", code `forbidden`) when `authVia(res) === 'bearer'`, even for an admin (plan Task 3).
- Errors keep `{ error: { code, message, details } }` (see `api-errors.md`). Mobile `apiFetch` throws `ApiError { status, code, message, details }`, or `ApiNetworkError` when `fetch` rejects.
- WebView bridge (not an HTTP API): `BRIDGE_VERSION = 1`; to the scene `setup`, `bench`, `camera`, `effect`, `flash`, `stir`, `clear`, `look`, `probe` (what is under a point, while dragging); from the scene `ready`, `pick`, `pick-spot`, `error`, `probe-result` (the key under that point, answering the latest probe only) (`client/src/embed/bridge.ts`). The embed page needs no session and calls no API.
  - The app loads `<API origin>/embed.html?theme=light` (the app is light-only). `originWhitelist` is that origin only, `onShouldStartLoadWithRequest` allows only that page, and a message is read only when `event.nativeEvent.url` is that page and it parses as a `FromScene` message (`mobile/src/components/lab/practice/sceneGuard.ts`). Note: react-native-webview hands a URL outside `originWhitelist` to the system browser rather than loading it; the embed page has no links.
  - Layout: the bench sticks to the top while the screen scrolls; opening an item scrolls to it, with the item sheet right below, and a card over the bench scrolls back to the top (`useBenchInView.ts`). Shelf tiles show each item's Device Hub front-right view. In local development `npm run dev:server:mobile` serves the embed page.
  - `setup` (the Device Hub models, roles and reduced motion) goes once per page load; it mounts the bench, and the embed remounts from it by itself after a lost WebGL context. On every `ready` the app sends the bench, the camera and the reactions already shown (`effect` with `instant: true`).
  - `error` is final for the screen: the 2D bench list replaces the scene and later messages are ignored. A WebView load or HTTP error, or Android's render process going away, counts as `error`; iOS's content process ending reloads the page.

## 7. Edge cases

| Case | Expected |
| ---- | -------- |
| Expired or revoked token (401) | Clear token, go to sign-in with `next`; no loop |
| No network or server unreachable | "Can't reach Our Summer" with retry; token and screen state kept |
| App killed mid-lab or mid-lesson | Reopen restores from the server session |
| Language switch with a screen open | Text changes at once; content refetches with the new `lang` |
| Malformed or old WebView message, double tap | Ignored (logged in dev only); bench state unchanged |
| WebView fails to load or posts `error` | Show the 2D bench list so the learner can still finish |
| Admin signs in on mobile | Sees the learner app; admin routes answer 403 |
| Deep link to a protected screen while signed out | Sign-in, then the target |
| Deep link with unknown slug | The screen's real not-found state |
| No case studies | Real empty state, no fixtures |
| Token missing from secure store at launch | Signed-out Start |
| Sign-in field error from API | Shown under the named field |

## 8. Acceptance criteria

1. A new learner can create an account on iOS and Android, close the app, reopen it and still be signed in.
2. Sign-out ends the session on the server; the same token then reads as signed out.
3. Every screen in section 4 shows loading, empty, error-with-retry and no-network states.
4. A mobile token gets 403 on every `/api/admin` route, even for an admin; the web cookie flow is unchanged.
5. `oursummer://` links open the same screens as the web paths; a signed-out learner goes through sign-in and lands on the target.
6. Switching language changes interface text and refetches content in EN, FR and VI.
7. A lab experiment can be completed on the 3D bench, closed mid-way and resumed; the 2D fallback also completes it.
8. Each AI Basics board is completable by tap, and "done" matches `aiRules.isDone`.
9. The profile never shows admin controls, for any user.
10. `npm test` at the root runs the mobile tests and passes; the portability and tokens contract tests pass.

## 9. Test plan

| Level | What | Where |
| ----- | ---- | ----- |
| Server integration | Bearer sign-up has a token and no cookie; `/me` with Bearer; bearer sign-out; unknown token is signed out; cookie flow unchanged; admin routes 403 for bearer, 200 for cookie | `auth.integration.test.ts`, `admin.integration.test.ts` |
| Contract | `AuthResponse` shape in both types files; mobile tokens equal `tokens.css`; shared modules import only shared modules and no DOM or three.js | `types.contract.test.ts`, `tokens.contract.test.ts`, `portability.test.ts` |
| Unit and component (jest-expo, Testing Library) | `apiFetch` bearer header, 401 clears the session, network failure keeps the token, `assetUrl`; i18n picking, fallback and persistence; each list screen renders items, empty and error states; each AI board matches `aiRules.isDone`; lab screen restores from the session, item sheet uses `menuOptions`, ignores bad bridge messages; profile has no admin controls | `mobile/**/*.test.ts(x)`, `client/src/embed/bridge.test.ts` |
| E2E (Maestro, local server, real seeds) | sign-in, AI lesson, lab practice, language switch; each flow signs up a fresh user | `mobile/.maestro/` |
| Manual | Frame rate on one low-end Android device; screen reader pass; a TestFlight and a Play internal build | recorded in this spec's release checklist (Task 17) |

Coverage target: 80% on mobile logic (client, session, i18n, rules wiring).

## Decisions

| Decision | Choice | Why |
| -------- | ------ | --- |
| Session transport | Bearer token in `expo-secure-store`, opt-in by `X-Session-Transport: bearer`; cookie flow unchanged | Native apps can't rely on `HttpOnly` cookies; keeps server sessions revocable and web untouched |
| Admin | Web-only; the server refuses admin routes for bearer sessions | A leaked mobile token can never do admin work; no admin UI to build or test on mobile |
| Shared code | Pure modules imported from `client/src` via `@shared/*` (Metro `watchFolders`), allow-listed and guarded by a portability test | One copy of types, messages and rules; the contract tests keep web and server in step |
| 3D | `react-native-webview` renderer drawing the existing three.js scene, with a typed `postMessage` bridge; native side owns state, rules and API calls | `LabBench`, effects and sounds use DOM canvas and WebAudio; porting to `expo-gl` would mean two 3D codebases. Revisit if low-end Android frame rate is below the floor |
| Case practice | Deferred (plan Task 16) | No case studies are seeded; nothing to test with |
| Framework | Expo + Expo Router, TypeScript | Fast iOS and Android builds with EAS; file-based routes match web paths |
| Content on device | Token, language and tour flags only | Children's data: store as little as possible |

## Open questions for approval

1. **Parental consent timing.** Recommended: internal testing only until the consent flow exists; build the flow as a separate spec before any public store release. Alternative: build it before the first store submission as part of this work.
2. **Low-end Android frame-rate floor for the 3D bench.** Recommended: 30 fps on a recent low-end device, measured in Task 15; below it, ship with the 2D bench as default on that device class. Alternative: 60 fps target, which likely forces `expo-gl`. **Open item (Task 15):** the screen is built and unit-tested, but the frame rate has not been measured: no device was available. Still to check on hardware: the frame rate on one low-end Android phone (record it here), WebGL in iOS WKWebView and Android WebView, taps reaching the canvas, `postMessage` delivery on Android (`document`), and the bench coming back after backgrounding the app on iOS (lost WebGL context).
3. **Deep link scheme and web links.** Recommended: `oursummer://` only now; add https universal links when a public domain exists. Alternative: set up universal links now.
4. **Case studies on mobile now.** Recommended: ship the read-only list and detail (empty today) so they appear when the seeds return. Alternative: hide the case studies entry until content exists.
5. **Platforms for first internal build.** Recommended: iOS and Android together. Alternative: iOS first, Android after the WebView frame-rate check.

## Release checklist

Written at the end of the build (plan Task 17). Nothing below has been run: the Maestro and EAS CLIs were not used, no build exists and no device was tested. Source: the build ledger (`.superpowers/sdd/2026-12-09-mobile-app/progress.md`).

### Blockers

- [ ] **Spec approval.** This spec is still Draft, awaiting approval.
- [ ] **Parental consent flow** (accounts spec, "Before a public launch"). Until it exists, internal testing only. Track it on the Notion Product & Business roadmap.
- [ ] **Store privacy labels.** Email and nickname, collected for the account, not linked to tracking. `app.config.ts` has no `NSUserTrackingUsageDescription` and blocks `com.google.android.gms.permission.AD_ID`.
- [ ] **Real art.** Replace the template icon, splash and adaptive icons in `mobile/assets/images/`; the splash colour `#208AEF` is not a token and goes with it.
- [ ] **Bundle id.** `com.oursummer.app` (iOS `bundleIdentifier`, Android `package`) is provisional; it cannot change after the first store upload.
- [ ] **API host.** Replace `https://REPLACE-WITH-API-HOST` in `mobile/eas.json` (all three profiles).
- [ ] **Export compliance.** `ITSAppUsesNonExemptEncryption` is not set; answer it in App Store Connect (HTTPS only) or set it once confirmed.
- [ ] **fr and vi review.** A person reviews every `mobile.*` key in `client/src/i18n/messages.ts`.

### Decisions for the product owner

- [ ] **Dark mode.** The web has a dark theme (`tokens.css` `data-theme=dark` and `prefers-color-scheme`); mobile v1 is light only (`userInterfaceStyle: 'light'`). Cost if wrong: dark-mode users see a light app.
- [ ] **Admin token replayed as a cookie.** `requireAdmin` refuses bearer requests per request, so a mobile token sent as an `os_session` cookie would still pass. Enforcing it per session needs a transport column on `user_session` (a migration). Cost if wrong: an admin's stolen phone token could do admin work; risk is low (admin accounts only, token in secure store).
- [ ] **Profile gap.** Mobile Profile omits age range, email change and the In progress card: add them to the Profile row of this spec, or build them.
- [ ] **3D frame-rate floor** (open question 2): record the measured fps; below 30 fps, default to the 2D bench on that device class.

### Device checks

- [ ] Low-end Android phone: 3D bench frame rate (floor 30 fps); record it here.
- [x] iOS simulator (iPhone 16, iOS 18.4, Expo Go, 2026-12-13): WebGL in WKWebView, the bridge both ways, picking an item with a scripted click on the canvas, resume, and the reactions of all four labs.
- [ ] A finger tap on the canvas on a real iPhone; WebGL, taps and `postMessage` delivery in Android WebView.
- [ ] Lab drag on a real iPhone and an Android phone: hold-drag a shelf tile onto the bench, pour a liquid, drag a bench item back to the shelf; a swipe on the shelf still scrolls, a quick tap opens nothing.
- [ ] Lab in landscape (`mobile-lab-landscape.md`, T-7 and T-8) on a real iPhone, an Android phone and a 667 x 375 pt simulator, in EN, FR and VI. Needs a new app build: `expo-screen-orientation` is native.
- [ ] iOS: the bench coming back after backgrounding (lost WebGL context, remount).
- [ ] AI Basics Sort: hold-drag to a bin, swipe on a card still scrolls, the 250 ms hold feels right, the dragged card draws above the bins.
- [ ] AI Basics Pixels: the grid's edges are reachable by touch.
- [ ] Achievements: toy SVGs, the locked-toy tint, the failed-image empty frame.
- [ ] Relative times in EN, FR and VI with Hermes `Intl.RelativeTimeFormat` and the polyfill.
- [ ] Screen reader pass (VoiceOver, TalkBack); a TestFlight and a Play internal build.

### Known follow-ups

- [ ] **No 3D timeout (worth fixing).** If the scene never posts `ready` or `error`, a sighted user without a screen reader stays on "Loading 3D" with no 2D bench.
- [ ] **Sign-out robustness.** If `tokenStore.clear()` throws, `signOut` and `markSignedOut` skip `setSession(SIGNED_OUT)`; use `try/finally`.
- [ ] **Flaky server tests.** The `aiBasics` and `hubDrafts` integration tests flake in parallel root runs (they share one test database); both pass on rerun. Pre-existing.
- [ ] **Maestro polish.** Escape the `+` in the "2 + 2" selector; the README should say a development build is needed for a local http server; `userInterfaceStyle: 'light'` on Android needs `expo-system-ui`; `js-yaml` is not a declared devDependency.
- [ ] **Case studies.** Case device front views use doc slugs (404, empty frame) until cases return with hub slugs; case practice (Task 16) is deferred.
- [ ] **Small items.** English flash before the stored language resolves; dead keys `mobile.comingSoon.title/body`; Delete account lacks danger styling; sign-in shows no offline notice; the lab list's search resets on back.

### Commands

```
# Server with the real seeds, then the flows on a simulator or emulator with the app installed (mobile/.maestro/README.md)
npm run db:migrate && npm run db:seed && npm run dev
maestro test mobile/.maestro

# Internal build for testers (`eas login` once; `eas.json` needs the API host first)
cd mobile && eas build --profile preview --platform all
```

The Maestro flows (`mobile/.maestro/`) are written but not yet run against a device; expect to adjust a selector on the first run.
