# Feature spec: Case study detail page

Status: **built 2026-11-21**

Builds on:
- [Case study list spec](case-study-list.md): cards link to `/case-studies/:slug`, which shows "Coming soon" today.
- [Case study data model](../data-model/case-study.md): the "Story order on the case page".
- [Translations](../data-model/translations.md): every text comes back in the student's language, with English as the fallback.
- 3D reference: the "Butter Bot 3D" artifact (<https://claude.ai/artifact/6dEK4kuG5ojAifUNShoZsH>).

## Goal

A student clicks a case card and lands on the full story of the case:
- the place, the people, the problem, why it matters and the real-world fact
- the mission
- the devices they will use, shown as 3D models they can turn around and inspect

A side bar invites them to start the practice. Starting needs an account.

## Out of scope

- **The practice itself** (wiring the devices, running the simulation). The CTA leads to `/case-studies/:slug/practice`, which is a placeholder for now.
- **Real accounts.** Authentication gets its own spec later. This spec only covers how the page asks students to sign in ("Sign-in gate") and the **design** of the sign-in page, which doesn't sign anyone in yet.
- **Any 3D interaction beyond looking.** Dragging, dropping, plugging and matching devices all belong to the practice, and get their own spec. The detail page only shows the 3D viewer.
- **Real 3D model files** (`device.model_url`, `.glb`). Models are built in code for now, like the reference.
- **Cover photos.** The letter fallback stays until images are provided.

## Page layout

### Desktop (1024px and wider)

```text
┌ header (fixed) ──────────────────────────────────────────────────────────────┐
├──────────────────────────────────────────────────────────────────────────────┤
│ ← All case studies                                                           │
│ ┌ main column (max 760px) ──────────────────────┐ ┌ side bar (320px, sticky)┐ │
│ │ [cover image 16:9, domain pill]               │ │ YOUR MISSION            │ │
│ │ Hanoi, Vietnam · 45 min · Secondary · Beginner│ │ Make the robot glow and │ │
│ │ Fresh air for exam summer                     │ │ speak when the air…     │ │
│ │ Kit: CircuitMess Butter Bot                   │ │                         │ │
│ │                                               │ │ ⏱ 45 min  ◆ 7 devices   │ │
│ │ THE PLACE      story_setting                  │ │ ✦ No code needed        │ │
│ │ THE PEOPLE     [Minh] [Mrs. Lan] [Bơ]         │ │                         │ │
│ │ THE PROBLEM    story_problem                  │ │ Be one of the first to  │ │
│ │ ⚠ WHY IT MATTERS  story_stakes   (callout)    │ │ fix Minh's room.        │ │
│ │ 💡 REAL WORLD     real_world_note (callout)    │ │                         │ │
│ │                                               │ │ [ Start the mission → ] │ │
│ │ MEET THE DEVICES                              │ │ Free account · progress │ │
│ │ ┌ 3D stage ─────────────────────────────────┐ │ │ saved                   │ │
│ │ │  Butter Bot kit, spinning; view buttons    │ │ └─────────────────────────┘ │
│ │ └───────────────────────────────────────────┘ │                             │
│ │ [device][device][device][device] list         │                             │
│ │                                               │                             │
│ │ YOUR MISSION   mission + [Start the mission →]│                             │
│ └───────────────────────────────────────────────┘                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Side bar:** the global nav side bar stays on the left, as on the list page. The CTA side bar is on the right and stays in view while the main column scrolls.
- **Order:** the sections follow the data model's story order. The mission comes last, with a second CTA.
- **Small screens (under 1024px):**
  - The CTA side bar moves under the title as a full-width card.
  - Once that card scrolls out of view, a slim **sticky bottom bar** appears with "Start the mission →".

## Sections

| # | Section | Content | Notes |
| - | ------- | ------- | ----- |
| 1 | Back link | "← All case studies" | Returns to the list with the student's search, filters and page, if they came from it (passed in the link's router `state`). Otherwise it goes to `/` |
| 2 | Header | Cover (16:9, letter fallback), domain pill, then a meta line: location · minutes · age group · difficulty. Then the name (`h1`) and the kit line | Age group and difficulty use the existing `ageGroup.*` and `difficulty.*` labels |
| 3 | The place | `story_setting` | Paragraphs split on blank lines, one `<p>` each |
| 4 | The people | One card per character: initial avatar (or `avatar_url`), name, role, description | 3 across on desktop, stacked on mobile |
| 5 | The problem | `story_problem` | |
| 6 | Why it matters | `story_stakes` in a `warn` callout | |
| 7 | Real world | `real_world_note` in an `insight` callout | Hidden when empty |
| 8 | Meet the devices | 3D stage and device list (see "3D devices") | |
| 9 | Your mission | `mission` with the second CTA | |

The page title (`document.title`) becomes "<case name> · Our Summer".

## Side bar: the CTA

The aim is to make starting feel exciting and low-risk, using only true numbers.

| Part | Copy (EN, translated in FR and VI) |
| ---- | ----------------------------------- |
| Eyebrow | YOUR MISSION |
| Mission | `mission`, clamped to 4 lines |
| Facts | "⏱ {n} min", "◆ {n} devices", "✦ No code needed" |
| Social proof | Depends on `learnerCount`, see the next table |
| Button | **Start the mission →** (pop style, full width) |
| Reassurance | "Free account · your progress is saved" |

**Social proof lines:** real counts only, never made up.

| `learnerCount` | Line |
| -------------- | ---- |
| 0–9 | "Be one of the first to take on this mission." |
| 10–99 | "{n} students have taken on this mission." |
| 100 or more | "{n}+ students have taken on this mission." `n` is rounded down: 100+, 200+ … 1,000+ |

`learnerCount` is the number of different students who started the practice. It is counted from `case_study_progress` since the [practice spec](practice.md).

## Sign-in gate

| Student | Clicks "Start the mission" | Result |
| ------- | -------------------------- | ------ |
| Signed in | → | Goes to `/case-studies/:slug/practice` |
| Not signed in | → | A dialog opens: **"Sign in to start the mission"**, "Your progress and devices are saved to your account.", with **Sign in** and **Not now** |
| Not signed in | Opens `/case-studies/:slug/practice` directly | Redirected to `/sign-in?next=/case-studies/:slug/practice` |

- **Sign in** goes to `/sign-in?next=<practice URL>`.
- **`next` safety:** it must be a path inside the app, starting with `/` and not `//`, so the link can't send students to another site.
- **Accounts** are built since 2026-11-21: see the [accounts and sign-in spec](accounts-sign-in.md). `/case-studies/:slug/practice` is still a "Coming soon" placeholder.

## Sign-in page (design only)

`/sign-in` gets its real design now. The form validates, but it **doesn't sign anyone in** until the auth spec is built.

```text
┌ header (fixed) ─────────────────────────────────────────────────────────────┐
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│              ┌ card (max 420px, centred) ─────────────────┐                 │
│              │            [logo]                          │                 │
│              │  [ Sign in ]  [ Create account ]   (tabs)  │                 │
│              │                                            │                 │
│              │  Welcome back                              │                 │
│              │  Pick up your missions where you left off. │                 │
│              │                                            │                 │
│              │  Email                                     │                 │
│              │  [                                      ]  │                 │
│              │  Password                    Forgot it?    │                 │
│              │  [                              ] [👁]     │                 │
│              │                                            │                 │
│              │  [            Sign in →             ]      │                 │
│              │                                            │                 │
│              │  ⓘ Accounts are coming soon. You can keep  │                 │
│              │    exploring case studies in the meantime. │                 │
│              └────────────────────────────────────────────┘                 │
│                  ← Back to the case study   (when ?next= is set)            │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Layout:** the global nav side bar is hidden on this page, to keep the focus on the form. The card is centred in the body, with the paper background.
- **Tabs:** **Sign in** and **Create account** switch the form in place. The URL follows (`/sign-in` and `/sign-in?mode=sign-up`), and `next` is kept.
  - **Sign in:** "Welcome back", "Pick up your missions where you left off.", then Email, Password (show/hide toggle), a "Forgot it?" link (placeholder) and **Sign in →**.
  - **Create account:** "Start your first mission", "Free, and your progress is saved.", then Name, Email, Password (min. 8 characters, shown as a hint) and **Create account →**.
- **Context line:** when `next` points to a practice page, a line above the title reads "Sign in to start your mission."
- **Validation**, shown on submit and then live as the student types:
  - email must look like an email
  - password at least 8 characters
  - name required, at most 60 characters

  Each error sits under its field and is linked with `aria-describedby`. The first field with an error gets focus.
- **Submitting a valid form** doesn't sign anyone in yet. It shows an `info` callout: "Accounts are coming soon. You can keep exploring case studies in the meantime." It does not pretend to succeed.
- **Back link:** "← Back to the case study" when `next` is a practice URL, otherwise "← All case studies".
- **Form details:**
  - fields use the right `type` and `autocomplete` values (`email`, `current-password`, `new-password`, `name`)
  - labels are visible, not placeholders
  - Enter submits the form
- **Sign-in providers** (Google, school accounts) and **parental consent for younger students** are left for the auth spec. The design keeps room above the email field for provider buttons.
- **Small screens:** the card takes the full width with a 16px gutter. Nothing scrolls sideways.

## 3D devices ("Meet the devices")

Updated 2026-11-21 to follow the "Our Summer device library" artifact (<https://claude.ai/artifact/RkpkJHjRHeitopwuctJ4sZ>): one design sheet per device instead of one scene of the whole kit. The artifact's Smart Farm kit and its kit filter are not used here: this page only shows the case's own devices.

### What the student sees

- **Device sheet:** the selected device in live 3D (4:3, dot grid) on the left, and its spec card on the right. They stack when the section is under 640px wide (a container query, so it adapts to the main column, not the window).
  - **On the view:**
    - a label with the kit name and the camera angle ("Front-left")
    - **Pause/Spin** and **Reset**
    - six side buttons along the bottom: Front, Right, Back, Left, Top, Bottom
  - **On the spec card:**
    - "Kit: CircuitMess Butter Bot", the device name and its kind tag
    - **What it does** (`shortDescription`) and **How many** (`quantity`)
    - a green **Its job in this case** box with the device's `purpose`
- **All six sides:** still images of the selected device from every side. 6 across, or 3 across under 640px.
- **Device grid:** one tile per device in the case, each with a 3D thumbnail, name and kind tag. The selected tile has a green inset border and `aria-pressed`. Choosing a tile scrolls the view back into sight, below the sticky header.
- **Movement:** the device spins slowly. Drag rotates, Ctrl/⌘ + scroll or pinch zooms, and plain scrolling scrolls the page.

### Which model each device uses

Each kit maps catalogue devices to models in `client/src/three/kits/<kit>.ts` (`devices`). For Butter Bot:

| Device | Model |
| ------ | ----- |
| `gas-sensor`, `temp-humidity-sensor`, `motion-sensor`, `led-module`, `ir-module` | The matching snap-out module board |
| `robot-controller` | The robot, front first (the controller is inside it) |
| `speaker` | The robot, back first (where the speaker grille is) |

A device without a model shows its kind swatch on the tile and "No 3D model for this device yet" in the view. `client/src/three/kitSlugs.ts` lists the modelled devices outside the 3D chunk, and a test keeps it in step with the kit file.

### Not shown yet

The artifact's spec card also has **Connects with**, **Pin / port**, **Front**, **Back**, **Colours** and **Students learn**. They describe the kit's physical part rather than the generic catalogue device, and there is no database field for them yet. Adding them needs a data-model change: for example a `kit_device` table (kit, device, connection, pin, front, back, what students learn), with FR and VI translations. That will be proposed separately.

### How it is built

- **Viewer (`KitViewer.ts`):**
  - shows one device at a time and frames it automatically from its size
  - a second renderer makes the still images (thumbnails at 320×240, sides at 260×260), one per frame so the page stays responsive
- **Loading:** the three.js chunk loads when the section comes within 200px of the screen. The main bundle doesn't change.
- **Theme:** colours come from the CSS tokens. On a theme change, the view, thumbnails and sides are redrawn.
- **Motion:** with reduced motion, there is no spin and the camera moves instantly.
- **Fallback:** without WebGL, the device spec and the grid still work, and the grid shows kind swatches instead of thumbnails.
- **No show quotes** appear on the models. The controller labels stay neutral.

## API

### `GET /api/case-studies/:slug?lang=en|fr|vi`

Returns everything the page needs, in `lang` with English as the fallback, field by field:

```json
{
  "id": 35,
  "slug": "hanoi-study-room",
  "name": "Fresh air for exam summer",
  "shortDescription": "…",
  "coverImage": { "url": "/api/case-studies/hanoi-study-room/images/cover?v=bc850607982b", "alt": "…" },
  "locationName": "Hanoi, Vietnam",
  "countryCode": "VN",
  "domain": "smart_home",
  "ageGroup": "secondary",
  "difficulty": 1,
  "estimatedMinutes": 45,
  "kit": { "slug": "butter-bot", "name": "Butter Bot", "maker": "CircuitMess", "url": "https://…" },
  "story": { "setting": "…", "problem": "…", "stakes": "…", "realWorldNote": "…" },
  "mission": "…",
  "characters": [
    { "name": "Minh", "role": "Student, 14, …", "description": "…", "avatarUrl": null }
  ],
  "devices": [
    {
      "slug": "gas-sensor", "name": "Gas sensor", "kind": "sensor", "quantity": 1,
      "shortDescription": "Measures gases in the air…", "purpose": "Tells Bơ how stale…",
      "icon": "wind", "modelUrl": null
    }
  ],
  "learnerCount": 0
}
```

**Rules**
- **Not found:** an unknown slug, a draft case or a malformed slug all return `404` with `{ "error": "Case study not found" }`. Drafts never leak.
- **Validation:** `lang` is validated with the existing `parseLang`; anything else returns `400`.
- **Ordering:** characters by `position`, devices by `position`. `realWorldNote`, `description`, `purpose`, `avatarUrl` and `modelUrl` may be `null`.
- **At most 3 queries:** the case (with its translation and kit), the characters (with translations), and the devices (with device and purpose translations). `learnerCount` is counted from `case_study_progress` (see the [practice spec](practice.md)).
- **Database failure:** `500` with `{ "error": "Could not load the case study" }`.
- **Files:**
  - route: `server/src/routes/caseStudies.ts` (`GET /:slug`)
  - query: `getPublishedCaseStudy(slug, lang)` in `server/src/db/caseStudies.ts`
  - type: `CaseStudyDetail` in both `types` files

## Frontend files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/CaseStudyPage.tsx` | Replaces the placeholder: loads the case, renders the sections, states and title |
| `client/src/components/caseStudies/detail/StorySection.tsx`, `CharacterCard.tsx`, `MissionCta.tsx`, `StickyCtaBar.tsx` | Page parts |
| `client/src/components/caseStudies/detail/DeviceExplorer.tsx` | Lazy-loads the 3D viewer when in view; renders the stage controls and the device list |
| `client/src/three/KitViewer.ts` | three.js viewer: renderer, camera, orbit controls, views, spin, theme colours, pause off screen, dispose |
| `client/src/three/kits/butterBot.ts` | Butter Bot models ported from the artifact: robot, controller, module panel, work mat |
| `client/src/components/auth/SignInGate.tsx` | The "Sign in to start" dialog (native `<dialog>`, like the nav drawer) |
| `client/src/auth/useSession.ts` | The session (see the [accounts spec](accounts-sign-in.md)) |
| `client/src/pages/SignInPage.tsx` | Sign-in and create-account design (see "Sign-in page") |
| `client/src/lib/safeNext.ts` | Validates the `next` path |
| `client/src/pages/PracticePage.tsx` | "Coming soon" placeholder (`/case-studies/:slug/practice`) |
| `client/src/api/caseStudies.ts` | `fetchCaseStudy(slug, lang, signal)` |

- **i18n:** every label goes into `messages.ts` with `en`, `fr` and `vi`. That includes section titles, CTA copy, social proof, the dialog, stage controls and fallbacks.
- **States:**
  - **loading:** a skeleton of the header and two text blocks
  - **404:** "We couldn't find this case study." with a link to the list
  - **error:** warn callout with Try again
  - the language switch reloads the case in the new language
- **Styling:** tokens only, with the existing `card`, `callout`, `pill` and `btn--pop` styles.

## Acceptance criteria

### API

1. `GET /api/case-studies/hanoi-study-room` returns every field above, with story paragraphs intact, 3 characters and 7 devices in order, each device with its purpose and short description.
2. `?lang=fr` and `?lang=vi` return the translated story, characters, device names and purposes. A field without a translation comes back in English.
3. A case set to draft, an unknown slug and `../etc` each return `404`. `lang=de` returns `400`.
4. One request runs at most 3 SQL queries.

### Page

5. Clicking a card, or pressing Enter on it, opens its detail page. "← All case studies" returns to the list with the same search, filters and page.
6. The page shows every section in the story order, with the stakes and real-world note as callouts. A case without `real_world_note` doesn't show an empty callout.
7. At 1440px, the CTA side bar stays visible while scrolling. At 375px, it sits under the title, and the sticky bottom bar appears once it scrolls away. Nothing scrolls sideways.
8. With `learnerCount: 0`, the side bar says "Be one of the first to take on this mission." Unit tests cover 0, 9, 10, 99, 100, 250 and 1,234 (shown as "1,000+" in English).
9. Clicking "Start the mission" while signed out opens the sign-in dialog. **Sign in** goes to `/sign-in?next=%2Fcase-studies%2Fhanoi-study-room%2Fpractice`. **Not now** and Esc close the dialog and return focus to the button.
10. Opening `/case-studies/hanoi-study-room/practice` directly while signed out redirects to `/sign-in?next=…`. A `next` like `//evil.com` or `https://…` is ignored and goes to `/`.
11. The 3D section loads only when scrolled into view (checked in the network panel). It shows the device sheet: live view, spec card, all six sides and a grid of the 7 devices with thumbnails. Drag rotates, Ctrl/⌘ + scroll zooms, and plain scroll scrolls the page.
12. Choosing a tile updates the view, spec, six sides and the pressed tile. "Speaker" opens on the robot's back. No show quotes appear on the models.
13. With reduced motion there is no spin and no camera glide. With WebGL disabled, the device list still shows, with the fallback note.
14. `/sign-in` matches the design in both tabs. Invalid input shows errors under the fields and focuses the first one. A valid submit shows the "coming soon" callout, not a fake success. `?mode=sign-up` opens the Create account tab, and `next` is kept when switching tabs.
15. Light and dark themes both look right, including the 3D colours after switching theme.
16. Everything works in EN, FR and VI, and switching language reloads the content.
17. `npm test`, `npm run build` and `npm run lint` pass. The 3D code is in its own chunk, not in the main bundle. No raw hex values appear outside `tokens.css`; the 3D colours come from the tokens.

## Testing

- **Server integration:** AC 1–4.
- **Client unit tests:**
  - the social proof wording (AC 8)
  - the safe `next` check (AC 10)
  - sign-in form validation (AC 14)
  - splitting story text into paragraphs
- **By hand in the browser:** AC 5–7 and 9–16, at 1440, 1024 and 375px.

## Decisions (2026-11-21)

1. **Sign-in:** the auth spec comes later. For now, the sign-in page is designed and validates its form, but doesn't sign anyone in. *(Superseded by the [accounts and sign-in spec](accounts-sign-in.md).)*
2. **Social proof:** real counts only. It shows "Be one of the first…" until there is data.
3. **`three`:** approved as a dependency, loaded only on this page.
4. **3D:** the artifact's viewer component only. Drag, drop and match interactions come with the practice.
5. **CTA label:** the generic "Start the mission →".

## As built

- **3D code lives in `client/src/three/`:** `parts.ts` (shape helpers that read colours from the tokens), `kits/butterBot.ts` (models), `KitViewer.ts` (viewer) and `index.ts` (entry of the lazy chunk). `kitSlugs.ts` holds the kit list and the view and side names, outside the chunk, so the page can check them without loading three.js.
- **Bundle:** three.js is a separate chunk of about 590 kB, 147 kB gzipped. The main bundle stays at about 100 kB gzipped. The chunk loads when the stage comes within 200px of the screen.
- **Lighting:** three.js r187 uses physically based lights. Light intensities are multiplied by π to match the artifact, which used r128.
- **3D colour tokens:** `--color-3d-tread`, `--color-3d-lens`, `--color-3d-glass`, `--color-3d-pcb`, `--color-3d-mat` and `--color-3d-gold`, with dark values.
- **Sign-in dialog focus:** the browser puts first focus on **Not now**, the first button. Esc and Not now return focus to the CTA.
- **Touch:** on touch screens, dragging on the 3D stage rotates the kit instead of scrolling the page, because the orbit controls capture touch. A page scroll has to start outside the stage. We can revisit this with the practice spec.
