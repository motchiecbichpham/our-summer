# Mobile Playful Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every mobile screen the Figma look, built from shared parts, with an upright lab and six tabs.

**Architecture:** Theme, then UI kit and page layouts, then screens that compose them. Data loading, rules and API code stay as they are.

**Tech Stack:** Expo 58, React Native 0.88, expo-router, react-native-svg, Jest.

**Spec:** `docs/superpowers/specs/2027-01-01-mobile-playful-redesign-design.md`

## Global Constraints

- Website, server and database unchanged; the only `client/` file touched is `client/src/i18n/messages.ts` (en, fr, vi).
- API pictures stay; no Figma drawing stands in for content.
- No hex outside `mobile/src/theme/`; touch targets at least 44 pt.
- No commits unless the user asks.

## Review Focus

- Long French and Vietnamese labels: tab labels stay on one line and buttons wrap instead of clipping.
- Large system text: the lab header's buttons stay on screen.
- A cover that fails to load: a tinted frame, no broken picture.
- A short phone (667 pt): the lab's bench keeps a usable height above the shelf.
- A deep link to a detail page: Back still reaches Home.

### Task 1: Theme
**Files:** `mobile/src/theme/{tokens,fonts,text,shadows,tabBar}.ts`; replace `tokens.contract.test.ts` with `tokens.test.ts`.
**Produces:** `tokens.color.*`, `text.{display,title,heading,cardTitle,button,body,strong,label,small,smallStrong,tiny}`, `shadow.{card,chip,bar}`, `fontFamily.{title,body,strong}`.
- [ ] Test: colours are 6-digit hex; each `-ink` on its `-soft` is at least 4.5:1; `body` and `muted` on `surface` and `bg` too.
- [ ] Write the theme, move every old token name to the new one, run `npx tsc --noEmit`.

### Task 2: Art and UI kit
**Files:** `mobile/assets/art/`, `tools/render-art.sh`, `components/ui/*`, `components/layout/*`, `components/brand/*`.
**Produces:** `Button` (`primary`/`secondary`, `icon`), `Chip`, `FilterChip`, `IconTile`, `ProgressBar`, `FactTiles`, `PinSays`, `RoundButton`, `HeroPage`, `Section`, `StartBar`, `CoverFrame`.
- [ ] Render tests for name, role, state and progress values; then build them.

### Task 3: Six tabs
**Files:** `app/(tabs)/_layout.tsx`, groups `(learn,practice,life,machines,stars)`, `testing/renderApp.tsx`, `ui/TabIcon.tsx`.
- [ ] Tests: six tabs by name in order; `/life-science` and `/ai-basics` are tab pages without Back; a detail deep link goes back to Home.

### Task 4: Splash, welcome, sign-in, Home
- [ ] Existing tests plus: Home's chips show the level and stars from `/api/stars`, and are left out if it fails.

### Task 5: Chemistry Lab list and experiment
- [ ] Existing tests plus: search is always shown; the card says the status.

### Task 6: Upright lab
- [ ] Rewrite `LabLandscape.test.tsx` as `LabPortrait.test.tsx`: no turning, no tab bar, shelf row under the bench, a bench item dropped on the shelf goes back.

### Task 7: Toy box, My labs, Me
- [ ] Existing tests plus: Toy box links to the weekly chart.

### Task 8: Life Science and AI Basics
- [ ] Existing tests plus: progress counts finished lessons.

### Task 9: Undrawn screens, docs, checks
- [ ] Case studies, Device Hub and states use the kit; remove unused art, fonts, `expo-screen-orientation` and texts.
- [ ] Update `docs/specs/mobile-*.md`, `docs/design-system.md`, `docs/codebase-map.md`, `CLAUDE.md`.
- [ ] `tsc`, Jest and client i18n tests pass; simulator screenshots compared with Figma.
