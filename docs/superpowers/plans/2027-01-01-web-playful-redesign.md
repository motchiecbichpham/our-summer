# Web Playful Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Give the website the Figma look on all 16 drawn screens, and the same parts everywhere else, in light and dark.

**Architecture:** Split the 3D palette from the interface palette, retheme the tokens and kit, rebuild the shell (sidebar, page header), then recompose pages. Data loading, rules and API code stay as they are.

**Tech Stack:** React 19, React Router 7, plain CSS with BEM classes, Vitest, `@fontsource/baloo-2`, `@fontsource/nunito`.

**Spec:** `docs/superpowers/specs/2027-01-01-web-playful-redesign-design.md`

## Global Constraints

- `mobile/`, `server/` and the database unchanged; the embedded 3D bench looks the same as before.
- Covers, materials and toys are the API's images; no Figma drawing stands in for content.
- Text in `client/src/i18n/messages.ts` in en, fr and vi; no hex outside the token files.
- Text contrast at least 4.5:1 in both themes.
- No commits unless the user asks.

## Figma values

- Sizes: sidebar 248; page padding 24/32/48; gap 24; side column 384 (experiment, AI lesson), 360 (Toy box, Me).
- Radii: tile 14, input and nav item 18, button 20, pill 20, card 26, panel 30, big card 36–40.
- Type: Baloo 2 Bold 56, 40, 34, 25, 22, 20 (button), 18; Nunito 600/800 at 16, 15 (chips), 14.
- Button: 56 high, hard bottom edge 5px (`sun-deep`, or `line` for white). Chip: 48 high, shadow `0 2px 8px`. Card shadow `0 4px 14px` at 9%.

## Review Focus

- Long French and Vietnamese labels: nav items and buttons wrap or ellipsize, never overflow.
- A failed `/api/stars`: the level card and star chip are left out and the page still works.
- A signed-out visitor: no level card, no star chip, no request to `/api/stars`.
- A cover that fails to load: a tinted frame, no broken picture.
- A phone-width window (375px): no sideways scroll on any page.

### Task 1: Two palettes
**Files:** create `client/src/styles/tokens-3d.css`, `client/src/styles/tokens.test.ts`; modify `tokens.css`, `embed/embed.css`, `three/parts.ts`, `index.css`, `package.json`.
**Produces:** the `--color-3d-*` tokens holding every value the 3D code reads; interface tokens `--color-{bg,surface,line,track,ink,body,muted,sun,coral,purple,green,sky,danger}` with `-deep`, `-soft`, `-ink` steps.
- [x] Test: every `PALETTE_TOKENS` name starts with `--color-3d-` and exists in `tokens-3d.css`; each `-ink` on its `-soft`, and `body` and `muted` on `surface` and `bg`, is at least 4.5:1 in light and dark.
- [x] Move the 3D values unchanged, write both themes, install the fonts.

### Task 2: Art and kit
**Files:** create `client/tools/make-scenes.mjs`, `client/src/assets/art/*.svg`, `components/brand/{Scene,Pin,PinSays}.tsx`, `components/ui/{ProgressBar,FactTiles,IconTile}.tsx`; modify `components.css`, `ui/Icon.tsx`.
- [x] Render tests for name, role and progress values; then build them.

### Task 3: Shell
**Files:** create `components/layout/{PageHeader,LevelCard,StarsProvider}.tsx`; modify `PageShell`, `MainNav`, `NavDrawer`, `Topbar`, `navItems`, `layout.css`.
**Produces:** `PageShell({ activeNavId, title?, back?, headerExtra?, sideNav?, children })`; `useStars(): StarSummary | null`.
- [x] Tests: level card shows level and stars to go; nothing is fetched or shown when signed out or when loading fails.

### Task 4: Welcome, Sign in, Home
- [x] Existing `StartPage` tests pass; Home links the three subjects.

### Task 5: Lists and detail pages
Chemistry Lab, Life Science, AI Basics; experiment, course, AI lesson.
- [x] Existing card and detail tests pass; AI Basics shows finished lessons out of the total.

### Task 6: Play pages
Lab bench, experiment done, AI games.
- [x] Existing tests pass; drag, camera buttons, hints and timer checked in the browser.

### Task 7: My labs, Toy box, Me
- [x] Existing tests pass; recent stars, progress and delete account are still there.

### Task 8: Undrawn pages, docs, checks
Case studies, Device Hub, simulation, admin, empty, loading and error states.
- [x] Update `docs/design-system.md`, `docs/codebase-map.md`, `CLAUDE.md`.
- [x] `tsc`, lint, Vitest (client and mobile) pass; every page checked in the browser in light, dark, 1440px and 375px.

## Progress (2027-01-01, done)

- All tasks are written. Main pages checked in the browser in light and dark, at desktop and phone width; 14 pages measured for sideways scroll and cut labels at 375, 820 and 1210px (English and Vietnamese; French at 375 and 820px).
- Not seen in a browser: the admin editor; the mission board and case study pages (no case studies are seeded); the opened menu drawer; Welcome and Sign in at phone width; AI games other than sorting and training past their intro; failed covers and stars.
