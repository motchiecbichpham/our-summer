# Mobile lab: drag and drop like the web bench

Date: 2026-12-15. Status: design, awaiting approval.

## Intent

On the web lab bench a learner drags an item from the shelf onto the table, moves items on the table, drags a
substance onto a container, drags a stirrer into a container, drags an item back to the shelf, and holds a liquid
over a container to pour. On mobile none of that works: the 3D bench in the WebView only reports taps
(`pick`, `pick-spot`), and the app's only path is tap → item sheet → action → target. Learners expect the hands-on
feel of the web. Goal: the same drag gestures on mobile, with the same results.

## Goals

- Drag from a shelf tile onto the 3D bench: place an item, add a substance to a container, stir.
- Drag an item already on the bench: move it, stir with it, or drop it on the shelf to put it back.
- Hold a liquid (`unit: 'splash'`) over a container to pour one unit every `POUR_MS` (600 ms), as on the web.
- While dragging: the possible targets glow, the target under the finger is highlighted, a picture of the item
  follows the finger.
- A drop does exactly what the same drop does on the web (same rules, one shared implementation).

## Non-goals

- Camera orbit or pinch zoom (the web has none either; camera stays on the Front / Top / Reset buttons).
- Drag in the 2D fallback bench list (it stays tap-only).
- Hover tooltips (no hover on touch).

## Anti-goals (a failure even if drag works)

- A swipe that starts on the shelf or the bench no longer scrolls the screen or the shelf row.
- A quick tap no longer opens the item sheet, or a drag also opens it.
- The tap path disappears or stops working: every drag keeps its tap alternative (spec: "every drag has a tap
  alternative"); screen reader users keep the tap path.
- Rules forked between web and mobile.

## Constraints

- The scene only draws and reports; every rule stays in the app (`client/src/embed/bridge.ts` header,
  `docs/specs/mobile-app.md` "3D").
- `mobile/` uses `client/src` only through `mobile/src/shared/index.ts`; shared modules stay pure TypeScript.
- The embed page's viewport is `width=device-width`, so a CSS pixel in the WebView equals a React Native point.

## Approaches considered

1. **The app owns the gesture, the scene answers "what is here?" (chosen).** A long-press pan
   (`react-native-gesture-handler`, as `DraggableCard`) on each shelf tile and over the WebView. While the finger
   moves the app sends the point to the scene, which replies with the key under it; the app drives glow, highlight
   and the floating picture, and applies the shared drop rule on release. One drag system, rules stay in the app.
   Cost: two bridge messages and a round trip per move (a few ms).
2. Scene runs bench drags itself, app runs shelf drags. Smoother bench drag, but two drag systems and rules either
   copied into the scene or sent over the bridge.
3. Shelf moved into the WebView, everything in one page like the web. Loses the native shelf's accessibility and
   i18n, the 2D fallback still needs its own shelf, and the scene would own screen UI.

Chosen by Summer on 2026-12-15: approach 1.

## Design

### Shared drop rules (`client/src/components/lab/practice/labPracticeRules.ts`)

Move the decision logic of the web's `dragTargets` and `drop` (`client/src/components/lab/practice/LabPractice.tsx`)
into pure functions, and make the web use them (no behaviour change on the web):

- `DragSource = { kind: 'shelf'; slug: string } | { kind: 'bench'; key: string }` and `SHELF = 'shelf'`.
- `canDrag(model, bench, source): boolean`: the web's rule that a non-substance shelf item with none left on the
  shelf can't be dragged.
- `dragTargets(model, bench, source): string[]`: the keys that glow.
- `dropPlan(model, bench, source, over, poured): DropPlan`, where `DropPlan` is one of: nothing; a warning
  (`into_container`); an add (`substance`, `container`, `keepInHand`); or a list of `LabIntent`s to perform in order
  (place, put back, place then stir, stir).
- `pours(model, source)`: whether this drag pours (a shelf substance with `unit: 'splash'`), and `POUR_MS`.

Covered by unit tests on the real seeds' items, and the web keeps passing its own tests.

### Bridge (`client/src/embed/bridge.ts`, stays `BRIDGE_VERSION = 1`)

- To the scene: `{ type: 'probe'; id: number; x: number; y: number }`: a point in the WebView's own coordinates.
- From the scene: `{ type: 'probe-result'; id: number; key: string | null }`: `LabBench.pick(x, y)` at that point
  (an item key, a spot, or null).
- The embed answers every probe; the app ignores a result whose `id` is not its latest probe. Parsing checks the
  fields like every other message. Adding types to v1 is safe: an older page ignores `probe`, so drag finds no
  target and nothing happens, while taps keep working.

### Mobile gesture (`mobile/src/components/lab/practice/`)

- A `useBenchDrag` hook owns one drag at a time: source, last point, `over`, pour timer, and the floating picture.
  It runs only while `phase === 'playing'`.
- Activation: hold `DRAG_AFTER_HOLD_MS` (250 ms, shared with `DraggableCard`) then move. A quick tap stays the tap
  path; a swipe without the hold still scrolls the screen and the shelf row.
- Shelf tiles: the `Pressable` is wrapped in a `GestureDetector` with that pan; source `{ kind: 'shelf', slug }`.
- Bench: a `GestureDetector` around the WebView. On activation the app probes the start point; if it is an item
  the drag starts from `{ kind: 'bench', key }`, otherwise (a spot, nothing) the gesture ends and nothing happens.
- On each move: convert the finger's window point to WebView coordinates (WebView `measureInWindow`, taken at drag
  start; the bench is sticky so it doesn't move during a drag), probe if the point is over the WebView, or set
  `over = SHELF` if it is over the shelf row (its `measureInWindow`), else `over = null`. Glow and highlight go to
  the scene through the existing `bench` message (`benchViewOf(model, bench, glow, highlight)`).
- Pour: as the web, starting a pour timer when `over` becomes a container and stopping it when it leaves.
- Release: `dropPlan(...)`, then perform each intent through `play.perform`. A substance add that keeps it "in
  hand" opens the item sheet's stepper for that container (mobile's equivalent of the web's hand), so "More" keeps
  adding. A warning shows in the feedback line and goes to the coach, as the tap path.
- Floating picture: an absolutely positioned `SvgImage` of the item's front view (`frontViewUrl`) above everything,
  under the finger, with the units poured while pouring. It is a sibling of the screen's `ScrollView`, so
  `LabPractice` gets a wrapping `View`.
- A `pick` from the scene within a short guard after a drag ends is ignored, so a long press released in place does
  not also open the item sheet.
- No drag when a screen reader is on (the gestures stay disabled; the tap path and the bench mirror are there).

### Docs

- `docs/specs/mobile-app.md`: lab practice row, the bridge line (`probe`, `probe-result`), the device checklist
  (drag on a real iPhone and Android).

## What is left to the builder

- Names of the hook, overlay component and constants, file split under 400 lines each.
- The post-drag `pick` guard's length (a named constant).
- Whether the floating picture has a drop shadow (tokens only).

## Calls made by Claude (check these)

- Bridge stays at version 1 (reason above).
- After a substance drop, open the stepper sheet instead of a "hand" mode.
- Drag is off while a screen reader is running.
- No drag in the 2D fallback.

## Verification

- Unit: shared rules (`labPracticeRules` tests), bridge parse tests for both new messages, embed answers probes,
  `useBenchDrag` with a mocked probe (place, add, pour, put back, warning, tap still opens the sheet).
- Web: existing lab practice tests pass unchanged.
- iOS simulator (Expo Go): drag shelf → table, substance → container, pour, bench → shelf, swipe still scrolls,
  quick tap still opens the sheet, all four labs finish with drag only.
