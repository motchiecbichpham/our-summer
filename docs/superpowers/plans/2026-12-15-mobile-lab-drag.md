# Mobile lab drag and drop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Drag from the shelf and on the 3D bench in the mobile lab, with the web's results, glow and hold-to-pour.

**Architecture:** The web's drag decisions move to pure shared rules (`labPracticeRules.ts`) used by both apps. The
app owns the gesture (`react-native-gesture-handler` long-press pan) and asks the scene what is under the finger with
a new `probe` / `probe-result` bridge pair; glow and highlight go through the existing `bench` message.

**Tech Stack:** TypeScript, React (web), React Native + Expo, react-native-gesture-handler 3, react-native-webview,
three.js `LabBench`, Vitest (client), Jest (mobile).

**Spec:** `docs/superpowers/specs/2026-12-15-mobile-lab-drag-design.md`

## Global Constraints

- Every rule stays in the app; the scene only draws and answers probes.
- `mobile/` imports `client/src` only through `mobile/src/shared/index.ts`; shared modules are pure TypeScript.
- `BRIDGE_VERSION` stays `1`.
- Drag starts after holding `DRAG_AFTER_HOLD_MS` (250 ms); `POUR_MS` = 600.
- Drag only while `phase === 'playing'`, never while a screen reader is on, never in the 2D fallback.
- Interface text through `t()` with en/fr/vi; colours and sizes from tokens only; `import { type X }`.
- Web behaviour unchanged: existing client tests pass without edits to their expectations.

## Review Focus

1. A quick tap on a shelf tile or a bench item still opens the item sheet; a long press released in place doesn't
   open it as well (pick guard) — Task 4 and Task 5 tests.
2. A probe answer arriving after the finger moved on (stale `id`) must not set `over` — Task 3 test.
3. Releasing outside both the bench and the shelf does nothing, and stops a running pour — Task 4 test.
4. The phase leaving `playing` mid-drag (the guess card for the last step) cancels the drag and the pour — Task 4 test.
5. Unmount mid-pour clears the pour timer — Task 4 test.

---

### Task 1: Shared drag rules, used by the web

**Files:**
- Modify: `client/src/components/lab/practice/labPracticeRules.ts`
- Modify: `client/src/components/lab/practice/LabPractice.tsx` (`dragTargets`, `drop`, the `canDrag` check in `handleMove`, the `pours` check; local `SHELF`, `POUR_MS` removed)
- Test: `client/src/components/lab/practice/labPracticeRules.test.ts`

**Interfaces:**
- Produces (exported from `labPracticeRules.ts`, reachable on mobile via `@shared`):
  - `SHELF = 'shelf'`, `POUR_MS = 600`
  - `type DragSource = { kind: 'shelf'; slug: string } | { kind: 'bench'; key: string }`
  - `canDrag(model: LabModel, bench: LabFact[], source: DragSource): boolean`
  - `dragTargets(model: LabModel, bench: LabFact[], source: DragSource): string[]`
  - `pours(model: LabModel, source: DragSource): boolean`
  - `type DropPlan = { kind: 'none' } | { kind: 'warn'; warning: 'into_container' } | { kind: 'add'; substance: string; container: LabRef; keepInHand: boolean } | { kind: 'intents'; intents: LabIntent[] }`
  - `dropPlan(model: LabModel, bench: LabFact[], source: DragSource, over: string | null, poured: number): DropPlan`

- [ ] **Step 1: Write failing tests** in `labPracticeRules.test.ts` (`describe('drag rules')`), on the volcano `model` already there:
  - `dragTargets` from shelf `baking-soda` (a substance) = keys of placed containers; from a bench item includes `SHELF`.
  - `canDrag` false for a non-substance shelf item with none left on the shelf; true for a substance.
  - `dropPlan(..., over: null)` → `{ kind: 'none' }`; substance onto a spot → `{ kind: 'warn', warning: 'into_container' }`; substance onto the bottle → `{ kind: 'add', substance, container: bottle, keepInHand: true }`; a `splash` substance with `poured > 0` → `{ kind: 'none' }`; bench item onto `SHELF` → `intents: [{ kind: 'put_back', item }]`; shelf item onto `SHELF` → `none`; onto itself → `none`; an unplaced stirrer onto the bottle → `[place at freeSpotNear, stir]`; onto an item standing on a surface → place on that surface; onto a spot → place at that spot.
  - `pours` true only for a shelf substance with `unit: 'splash'`.
- [ ] **Step 2:** `npm test --prefix client -- labPracticeRules` → FAIL (not exported).
- [ ] **Step 3:** Implement the functions in `labPracticeRules.ts`, moving the decision logic out of the web's `dragTargets`/`drop`/`handleMove` unchanged. Then make the web's `drop` a switch over `dropPlan` (`warn` → `setFeedback` + `coach.say` with `t('labWarn.into_container')`; `add` → `addOne(substance, container, keepInHand)`; `intents` → `perform` each in order).
- [ ] **Step 4:** `npm test --prefix client` → all PASS.
- [ ] **Step 5:** Commit "Share the lab's drag rules between web and mobile".

### Task 2: `probe` / `probe-result` in the bridge and the embed

**Files:**
- Modify: `client/src/embed/bridge.ts`, `client/src/embed/labBenchEmbed.ts`, `mobile/src/components/lab/practice/sceneGuard.ts`
- Test: `client/src/embed/bridge.test.ts`, `mobile/src/components/lab/practice/sceneGuard.test.ts`

**Interfaces:**
- Produces: `ToScene` gains `{ v: 1; type: 'probe'; id: number; x: number; y: number }`; `FromScene` gains `{ v: 1; type: 'probe-result'; id: number; key: string | null }`. `sceneMessage` passes `probe-result`.

- [ ] **Step 1: Failing tests:** both messages in `EVERY_MESSAGE` round-trip; `probe` with a non-integer `id` or a `NaN` `x` parses to null; `probe-result` with a numeric `key` parses to null. `sceneGuard.test.ts`: a `probe-result` from the embed page is returned.
- [ ] **Step 2:** `npm test --prefix client -- bridge` and `npm test --prefix mobile -- sceneGuard` → FAIL.
- [ ] **Step 3:** Add the types and `CHECKS` (`Number.isInteger(id)`, `isNumber(x)`, `isStringOrNull(key)`); add `'probe'` to the embed's `TO_SCENE` and answer in `handle` with `post({ v, type: 'probe-result', id, key: bench?.pick(x, y) ?? null })` (the bench fills the page, so WebView coordinates are client coordinates); add `'probe-result'` to `FROM_SCENE`.
- [ ] **Step 4:** Both test commands PASS.
- [ ] **Step 5:** Commit "Let the app ask the 3D bench what is under a point".

### Task 3: Probing from `useScene`

**Files:**
- Modify: `mobile/src/components/lab/practice/useScene.ts`
- Test: `mobile/src/__tests__/LabPracticeScreen.test.tsx` (or a new `useScene.test.ts` with `renderHook`, using `mobile/src/testing/scene.ts`)

**Interfaces:**
- Produces: `scene.probe(x: number, y: number, onKey: (key: string | null) => void): void`: posts `probe` with the next `id` (only when ready); a `probe-result` calls `onKey` only if its `id` is the latest sent.

- [ ] **Step 1: Failing tests:** after `ready`, `probe(10, 20, cb)` sends `{ type: 'probe', id: 1, x: 10, y: 20 }`; `fromScene({ type: 'probe-result', id: 1, key: 'bottle-or-cup#1' })` calls `cb('bottle-or-cup#1')`; with two probes sent, a result for id 1 is ignored; before `ready` nothing is sent.
- [ ] **Step 2:** `npm test --prefix mobile -- LabPracticeScreen` → FAIL.
- [ ] **Step 3:** Implement with a `probeId` ref and a `probeCallback` ref; handle `'probe-result'` in `onMessage`.
- [ ] **Step 4:** PASS. **Step 5:** Commit "Probe the 3D bench from the mobile lab".

### Task 4: `useBenchDrag`

**Files:**
- Create: `mobile/src/components/lab/practice/useBenchDrag.ts`
- Modify: `mobile/src/components/lab/practice/useItemSheet.ts` (add `openStepper(ref: LabRef, container: LabRef): void`)
- Test: `mobile/src/components/lab/practice/useBenchDrag.test.ts`

**Interfaces:**
- Consumes: Task 1 rules, Task 3 `scene.probe`, `play.perform`, `play.phase`, `play.setFeedback`, `play.coach.say`, `play.benchRef`, `play.model`.
- Produces:
  - `type Point = { x: number; y: number }`, `type Rect = { x: number; y: number; width: number; height: number }`
  - `useBenchDrag({ play, probe, openStepper, enabled }): BenchDrag` where `BenchDrag = { ghost: { slug: string; at: Point; units: number | null } | null; glow: string[] | null; highlight: string | null; startShelf(slug: string, at: Point): void; startBench(at: Point): void; move(at: Point): void; end(at: Point, canceled: boolean): void; setAreas(areas: { bench: Rect | null; shelf: Rect | null }): void; justEnded(): boolean }`
  - `startBench` probes the point (bench-relative) and starts only if the key is an item (not a spot/null).
  - `move`: inside `bench` rect → probe `(x - bench.x, y - bench.y)` and set `over` from the answer; inside `shelf` rect → `over = SHELF`; else `over = null`. Pour per `pours` and `POUR_MS`, as the web.
  - `end`: stop pour; if not canceled, act on `dropPlan`: `warn` → `setFeedback` + `coach.say`; `add` → `perform({ kind: 'add', ... })` then, if `keepInHand` and applied, `openStepper(shelfRef, container)`; `intents` → `perform` each. Record the end time; `justEnded()` is true for `PICK_AFTER_DRAG_MS` = 400.
  - `glow` is `null` when no drag is running (callers fall back to the sheet's glow).
  - `enabled` false or phase leaving `playing` cancels a running drag.

- [ ] **Step 1: Failing tests** (`renderHook`, fake timers, a fake `probe` that answers from a map of points to keys), following the review focus: shelf substance dropped on the bottle → `perform` add then `openStepper`; dropped on a spot → warning, no `perform`; bench item dropped over the shelf rect → `put_back`; release outside both → nothing; `splash` substance held over the bottle for 1300 ms → 3 adds, release adds no more; leaving the bottle stops pouring; a stale probe answer is ignored; phase change to `guess` mid-drag clears `ghost`/`glow` and the timer; unmount mid-pour clears the timer; `justEnded()` true right after `end`, false after 400 ms; `startBench` on a spot does nothing.
- [ ] **Step 2:** `npm test --prefix mobile -- useBenchDrag` → FAIL.
- [ ] **Step 3:** Implement; keep the hook under 200 lines (split pour into `usePour` in the same folder if needed).
- [ ] **Step 4:** PASS. **Step 5:** Commit "Add the mobile lab's drag logic".

### Task 5: Gestures, floating picture and wiring

**Files:**
- Create: `mobile/src/components/lab/practice/DragGhost.tsx`, `mobile/src/components/lab/practice/useDragPan.ts`
- Modify: `Shelf.tsx`, `SceneView.tsx`, `LabPractice.tsx`, `useLabPractice.ts`, `mobile/src/i18n` messages if a new label is needed
- Modify: `client/src/components/aiBasics/...` none; export `DRAG_AFTER_HOLD_MS` stays in `DraggableCard.tsx` and is imported
- Test: `mobile/src/__tests__/LabPracticeScreen.test.tsx`

**Interfaces:**
- Consumes: Task 4 `BenchDrag`.
- Produces: `useDragPan({ enabled, onStart(at: Point), onMove(at: Point), onEnd(at: Point, canceled: boolean) })` returning a gesture (`usePanGesture`, `activateAfterLongPress: DRAG_AFTER_HOLD_MS`, `runOnJS: true`, `disableReanimated: true`, points from `absoluteX/absoluteY`). `DragGhost({ ghost })`: absolutely positioned `SvgImage` of `frontViewUrl(item.hubDevice)` at the point, with `units` text when pouring, `pointerEvents="none"`.

- [ ] **Step 1: Failing tests** in `LabPracticeScreen.test.tsx`: while the drag is running (drive `BenchDrag` through the exported handlers, as gestures don't fire in Jest) the scene receives a `bench` message whose `glow` is the drag targets; a `pick` from the scene right after a drag ended does not open the item sheet; a `pick` with no drag opens it (existing test stays green); with the screen reader on, shelf tiles have no drag (the hook gets `enabled: false`).
- [ ] **Step 2:** `npm test --prefix mobile -- LabPracticeScreen` → FAIL.
- [ ] **Step 3:** Wire it: `useLabPractice` creates the drag (`enabled: !screenReader && scene.status === 'ready'`), uses `drag.glow ?? sheet.glow` and `drag.highlight ?? highlight` in `benchViewOf`, and guards `link.pick`/`pickSpot` with `drag.justEnded()`. `SceneView` wraps the WebView in a `GestureDetector` and reports its `measureInWindow` rect on drag start; `Shelf` wraps each tile and reports its row's rect. `LabPractice` returns a `View` (flex 1) holding the `ScrollView` and `DragGhost`.
- [ ] **Step 4:** `npm test` (root) → PASS, including `tsc --noEmit` and the portability test.
- [ ] **Step 5:** Commit "Drag and drop on the mobile lab bench".

### Task 6: Docs and the simulator check

**Files:**
- Modify: `docs/specs/mobile-app.md` (lab practice row: drag with hold-to-pour and the tap alternative; bridge line: `probe`, `probe-result`; device checklist: drag on a real iPhone and Android)

- [ ] **Step 1:** Update the spec.
- [ ] **Step 2:** On the iOS simulator (`npm run dev:server:mobile`, `npm run dev:mobile`): shelf → table, substance → container, pour vinegar, bench → shelf, a swipe on the shelf scrolls, a quick tap opens the sheet, finish the volcano with drag only. Record the result in the device checklist.
- [ ] **Step 3:** Commit "Document drag on the mobile lab bench".
