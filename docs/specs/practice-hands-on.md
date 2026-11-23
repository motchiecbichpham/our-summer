# Feature spec: Hands-on board (parts you hold, turn and join)

Status: **approved 2026-11-23, built 2026-11-23** (not yet tried by hand on a real case: see "Implementation notes"). Decisions taken with the product owner are under "Decisions"; calls made while writing are marked **(call)** so they can be checked.

Changes:
- [Case simulation spec](practice-simulation.md): how parts are handled on the board, what happens on a wrong join, pulling a part off, and sound (out of scope until now). Everything not named here stays as it is.
- [Mission coach spec](practice-coach.md): what counts as a mistake (see "What changes for the coach").
- [Experiment practice spec](experiment-practice.md) (draft): the lab bench takes the same handling once it is built (see "The lab bench").

## Why

The mission today is a checklist in 3D: a part dropped near a spot snaps there, and right or wrong is shown afterwards in red. In a real build, students hold a part, turn it until they find the plug, line it up with the port and feel it go in, or feel it not fit. **This spec makes the board feel like real parts in your hands**, so the student learns how things physically join: their shape, their direction, and the click when they're seated.

What success looks like: a student who builds the Hanoi Butter Bot on screen recognises the same moves (turn it, line it up, push until it clicks, the cable reaches) when they hold the real kit.

## Goals

- Every part on the board can be **picked up, moved and turned in full 3D**, right on the board, without a separate mode.
- Near a spot it could go, a held part is **pulled in** like a weak magnet and **seats with a click**.
- **A wrong join doesn't fit:** the part pushes back, slides off and a warning says why. Nothing wrong ever stays on the board.
- Each kind of join has its own **feel and sound**: slide, click, push-and-seat, ratchet, switch.
- **Cables behave like cables:** they sag, follow the parts and have a real length. Pulled tight, they drag the other part along and **stay plugged**.

## Non-goals

- **Power, electricity, sensor values.** What happens once the robot is switched on (and using the new `*.sim.json` device files) is the next spec. This one is only about how parts physically join.
- **A physics engine.** No gravity tumbling, no parts knocking each other over, no friction simulation. Parts are held, carried and put down; the feel comes from animation, sound and vibration.
- **Device Hub parts in missions.** The 50 devices with sim files (Arduino Uno, DHT11, breadboard…) are not in the Hanoi kit. Bringing them into a mission is another spec.
- **Saving where loose parts lie.** Only joins are saved, as today.
- **Voice** for the coach.

## Anti-goals

This fails, even if it works, when:
- a student has to fight the controls to line something up. The pull must forgive the last few millimetres and about 35° of misalignment.
- the camera turns when the student meant to turn a part, or the other way round.
- a part gets lost: under the mat, off screen, inside another part.
- sound plays when the student did nothing, or can't be turned off.
- the board stops being usable with a keyboard or without WebGL.

## Approaches

| Approach | Trade-off | |
| -------- | --------- | - |
| **Animated handling, no physics engine** (picked, **call**) | Parts are carried exactly where the handles put them. The pull, the push-back and the cable are written by us, a few hundred lines. Fully predictable, small, testable as pure functions | ✓ |
| Physics engine (Rapier or cannon-es) for everything | Real collisions and a real rope for free, but parts would tumble, jitter and stack in ways a child doesn't expect. The engine is 1–2 MB (Rapier is WASM), and "fits / doesn't fit" still has to be written by us | |
| Physics only for the cable | Mixes two worlds for one cable in the Hanoi kit. A rope of 20–30 points solved by hand does the same | |

**How to turn a held part** (decided): **handles around the held part** (three rings and a lift handle), over a free "grab and twist" sphere. Lining a plug up with a port needs precision more than the feel of fingers, and the pull covers the last bit.

**A cable pulled tight** (decided): **it stays plugged and drags the other part.** Unplugging is always the student's choice, never an accident while moving things around.

## Handling a part

### Picking up and holding

| Gesture | Result |
| ------- | ------ |
| **Click** (tap) a part on the board | **Pick it up**: it lifts off what it rests on, its shadow stays on the mat, and the handles appear around it. It is now **held** |
| **Drag** a part (pointer down and move) | Picks it up and carries it at once, as today's pull-off. The handles appear when you let go away from a spot |
| Drag from the tray | As today: the part comes out held, following the pointer |
| **Click empty space**, **Esc** or **Put down** | **Put down** where it is (see "Putting down") |
| Click another part while holding one | Puts the first one down and picks up the second |

- Any part can be held, **including the robot controller** and the module panel. Whatever is joined to it comes with it: picking up the robot lifts its modules, and its cables follow. **(call)** The base device can't be grabbed today; it can now, because finding a back port means turning the robot.
- Only one part is held at a time.
- A held part shows its **name** in a small label above it ("Speaker"), and the hint under the board says "Turn it with the rings. Bring it close to where it goes."
- **The action menu moves to a ⋯ button** next to the held part **(call)**, since a click now picks up. Enter on a focused part still opens the menu straight away, so the keyboard path is unchanged. **🔍 Look closer** stays at the top of the menu.

### The handles

```text
            ↕            lift: drag up or down
        ╭───────╮
       │ ╭─────╮ │       red ring:   turn around left-right
       │ │ part│ │       green ring: turn around up-down (spin flat)
       │ ╰─────╯ │       blue ring:  turn around front-back
        ╰───────╯
     ( shadow )          drag the part itself: move over the mat
```

| Control | Does |
| ------- | ---- |
| Drag a **ring** | Turns the part around that axis. The axes are the **board's** axes, not the part's **(call)**, so "this ring tips it forward" stays true however it is turned |
| Drag the **↕ handle** | Lifts or lowers it, from resting on the mat to about one robot-height above it |
| Drag the **part itself** | Moves it over the mat at its current height, with its shadow showing where it is |
| Drag **empty space** | Turns the camera, as today |
| **Scroll**, pinch | Zooms the camera, as today |

- **Turning snaps in 15° steps** **(call)**, with a small tick sound on each step. Holding **Shift** turns freely. Steps make "upside down" and "facing the port" easy to hit; the pull does the fine alignment.
- **Double-click a ring** puts that axis back to its upright position.
- Rings and the handle are at least **44 px** across their grab area on screen, larger than they look.
- **Touch:** one finger on the part moves it, one finger on a ring or the handle turns or lifts, two fingers anywhere move the camera (turn, zoom, pan). On touch, one finger on empty space still turns the camera.
- **Limits:** a held part never goes below the mat or outside it. If the camera turns so the held part leaves the screen, it is put down where it is.
- Colours: three new tokens `--color-3d-axis-x`, `--color-3d-axis-y`, `--color-3d-axis-z` (light and dark). The rings also differ by position, so colour is not the only signal.

### Putting down

- A part put down **away from any spot** settles on the mat, or on top of the part under it, keeping the turn it had, as long as it stands stably. Otherwise it settles on its nearest flat side **(call)**. This is a short drop animation with a soft "tock".
- A part put down **over the tray** goes back to the tray.
- Putting down a part that was joined **removes its join**: the "pull off" of today. Its cables, wires and plugs come off with it, as today. A fastened part (tightened screw, closed latch) can't be lifted out of its spot: it **lifts a little, resists and drops back**, with the usual "Loosen the screw first" warning.
- **Loose parts are not saved.** On reload, a part that is neither in the tray nor joined goes back to the tray **(call)**. Joins are saved as facts, as today.

## Joining

### The pull

When a held part comes **within reach** of an anchor where it could physically go (a slot for a module, a port for a plug, a mount point for the speaker…):

1. **Within reach** means its matching anchor is about one module-width away in 3D **and** facing the anchor within **35°**. The builder tunes the exact distance by hand.
2. The anchor **glows**, as today. The glow still shows every physically possible spot, right or wrong, and never gives away the right one.
3. The part is **drawn in**: it eases toward the anchor and straightens to line up, a little more the closer it gets. The pointer and the part separate slightly, which is the "pull" the student feels.
4. **In reach but turned the wrong way** (more than 35° off): no pull, and the hint says "Turn it to line it up". This is how direction matters: a plug has to face the port.
5. Moving away again **breaks the pull** with a light resistance: the part lags behind the pointer for a moment, then lets go.

**Letting go while pulled** joins the part, in the way its join kind feels:

| Join kind (action) | Feel (≤ 400 ms) | Sound | Vibration (touch) |
| ------------------ | --------------- | ----- | ----------------- |
| `insert` (slot) | Slides in, slowing near the end, then a firm stop | Slide, then a soft thud | One short |
| `attach` (spot) | Settles, a tiny bounce | Snap click | One short |
| `connect` (connector) | Two parts meet and lock | Double click | Two short |
| `mount` (mount point) | Lowers into place | Low clunk | One medium |
| `plug_in` (port) | Push, a small resistance, then seated | Push and click | One short |
| `connect_cable`, `connect_wire` | Each end as `plug_in` | Each end as `plug_in` | As `plug_in` |
| `tighten` / `loosen` | The screwdriver turns as today, getting slower as it gets firm | Ratchet ticks, faster then stiffer | A tick every quarter turn |
| `push` / `pull` (switch, button) | Moves down, clicks | Switch clack | One short |

- `tighten`, `loosen`, `push` and `pull` keep their gestures from today (hold 1 s, or the menu); only the feel and sound are new.

### A wrong join doesn't fit

A join is **right** when the fact it would add is a `goal` fact or a `start` fact. Any other join is **wrong**, and it **does not happen**:

- The part goes in partway, **stops**, is pushed back out and **slides off** to rest beside the spot. Sound: a dull bump. Vibration: two quick.
- The part and the anchor **flash red** for 1 s.
- A **warning** shows, in the coach bubble or the feedback box as today, built from what was tried: "⚠ The LED module doesn't go here. Try another spot." "⚠ This plug doesn't fit this port."
- It **counts as one mistake** **(call)**: a real attempt that failed, and the only way a mistake can happen now. Hovering past a wrong spot without letting go is not a mistake.
- The "can't do it now" warnings stay as they are and are **not** mistakes: the port is taken, the part is fastened, the screw holds nothing.

So the board **never holds a wrong part**. What this removes from the base spec:
- The "Error" kind (applied, stays red until fixed), the ✕ badges for wrong places, and **"✓ Fixed!"**.
- The problem count under the photo ("1 problem on the board"). The output column keeps the photo and "Match your board to this photo."
- **Done** is simply every `goal` fact present.
- The Guide nudge after 3 errors now comes after **3 mistakes**.
- A board saved before this change that holds wrong facts: they are **dropped on load** and their parts go back to the tray **(call)**. Hanoi has no real students yet.
- The server: `POST …/session/board` now refuses (400) a fact that is neither a `goal` nor a `start` fact of the case **(call)**. The finish check doesn't change.

The trade-off, stated for the review: since a wrong spot refuses the part, a student could try spots until one fits. The mistake count, the coach's `hover_wrong` warning and the time are what discourage that.

## Cables

The Hanoi kit has one: the speaker's plug in the robot's `port-1`. The same rules apply to any `connect_cable` or `connect_wire`.

- **A real length**, set per cable in the kit file (`length` on the link, in model units). The speaker cable's length comes from the kit; until it is known, the builder picks one that lets the speaker reach the back mount with a little slack.
- **It sags and follows:** the cable is a chain of points (about 24) that hangs under its own weight between its two ends and rests on the mat where it touches it. It moves when either end moves.
- **Pulled tight, it stays plugged:** once the ends are farther apart than its length, the cable goes straight and **drags the other part** (with whatever is joined to it) across the mat after the held one, with a soft creak. It never unplugs by itself.
- **A loose end** (a plug not yet in a port, when one end is already attached) hangs from its part and can be grabbed like a part: picked up, turned with the handles and pulled in to a port as `plug_in`.
- Cables don't need to avoid parts or each other **(call)**. A cable that passes through a part for a moment is acceptable; a cable under the mat is not.
- With reduced motion, the cable doesn't swing: it jumps to its resting shape.

## Sound and vibration

- **Sounds are made in the browser** (Web Audio, synthesised clicks, thuds and ratchets) **(call)**: no audio files to license, store or load, and each sound can be tuned in code. They live in `client/src/three/sounds.ts`, inside the 3D chunk. If they turn out too synthetic, short recorded files can replace them later without changing anything else.
- **Quiet by default**, and only in answer to something the student did. Nothing plays on load, on a timer, or for the coach.
- A **🔊 / 🔇** button in the mission bar (`aria-pressed`, label "Sound on" / "Sound off"). The choice is kept in this browser (`localStorage`, read in try/catch) **(call)**.
- **Vibration** uses `navigator.vibrate` where it exists (most Android phones; not iPhones). It follows the sound button: off when sound is off **(call)**, so one control covers both.
- Sounds start only after the first gesture on the page (browser rule); the intro's **Let's go →** counts.

## Reduced motion

- No lifting, easing, pull, bounce, push-back slide or cable swing. A held part moves with the pointer; a join or a refusal happens at once.
- The red flash becomes a steady red for 1 s, as today.
- **Sound and vibration still play**: they carry the "it clicked" and "it didn't fit" signals without motion.

## Keyboard, screen readers and no WebGL

The action menu and the DOM mirror stay the full alternative, unchanged in how they work:
- Choosing an action and a target through the menu plays the **same** feel, sound and refusal as a drop: a wrong target is pushed back with the same warning and counts as a mistake.
- Picking up and turning with the handles is pointer and touch only. Nothing in the build needs turning by keyboard: the menu reaches every anchor, and **Look closer** shows every side.
- The mirror's labels lose "wrong place" (it can't happen) and gain "held" for the held part.
- Without WebGL: no handles, no sound for drops (sound is in the 3D chunk), the mirror list as today.

## What changes for the coach

- `first_mistake` and `repeat_mistake` now fire on **refused joins** (same device, same wrong anchor for `repeat_mistake`), since there are no applied errors any more.
- `hover_wrong` (warning before a wrong drop) stays, and now matters more: the coach may warn while a part is being pulled toward a wrong spot.
- The coach's "points at the board" and "looks at what the student is holding" use the held part.
- Nothing else in the coach spec changes.

## The lab bench

The [experiment practice spec](experiment-practice.md) is a draft and the bench isn't built. When it is, it takes this spec's **handling** (pick up, handles, put down, pull, feel and sound, mute button) for its tools and containers **(call)**: a bottle stands up into its spot on the tray, a spoon is turned over the bottle to pour.

**Not** the "doesn't fit" rule for substances **(call)**: a wrong substance does go into a bottle in a real kitchen, and the lab spec teaches by letting it go in, turning red and having the student empty and rinse. "Doesn't fit" applies on the bench only to physical placement (a tool on a spot it can't stand on). This is a choice for the review: it keeps the chemistry lesson, but differs from the mission.

## Files

| File | Change |
| ---- | ------ |
| `client/src/three/SimulationBoard.ts` | Held state, handles (rings, lift), carrying with height and shadow, put down and settle, the pull and push-back animations, the cable chain, playing sounds. Probably split: `board/handles.ts`, `board/pull.ts`, `board/cable.ts` next to it **(call)** |
| `client/src/three/sounds.ts` (new) | The synthesised sounds, keyed by join kind, plus tick, bump, tock, creak. Mute flag |
| `client/src/three/cable.ts` (new) | The pure rope solver (points, length, gravity, mat contact, tight-drag), with no three.js scene objects, so it can be unit tested |
| `client/src/components/simulation/simulation.ts` | `joinIntent`: is this anchor within reach and lined up, and is the join right, a refusal (mistake) or a "can't now" warning. The Error kind goes; refusals and their messages come in. Done = all goal facts |
| `client/src/components/simulation/MissionBar.tsx` | The 🔊 / 🔇 button |
| `client/src/components/simulation/OutputPanel.tsx`, `FeedbackBox.tsx`, `PartsTray.tsx`, `BoardMirror.tsx` | Remove the problem count, "Fixed!", ✕ badges and "wrong place"; add "held" |
| `client/src/components/simulation/ActionMenu.tsx` | Opens from the ⋯ button on a held part (and Enter, as today) |
| `client/src/three/types.ts`, `kits/butterBot.ts` | Optional `length` on cables; anchor `normal` is now required for every anchor a part goes into (it decides "lined up") |
| `client/src/i18n/messages.ts` | New keys in `en`, `fr`, `vi`: the hold hint, "Turn it to line it up", "Let go to put it down", refusal messages per join kind, Sound on/off, mirror "held". Remove the problem-count and "Fixed!" keys |
| `client/src/styles/tokens.css`, `simulation.css` | `--color-3d-axis-x/y/z` (light and dark); the ⋯ button and sound button styles |
| `server/src/routes/practice.ts` | Board route refuses facts that are neither goal nor start (400) |
| `docs/specs/practice-simulation.md`, `practice-coach.md` | "Changed by the hands-on spec" notes where the behaviour changes |

## Acceptance criteria

1. Clicking the speaker on the board picks it up: it lifts, its shadow stays on the mat, the three rings and the lift handle appear, and its name shows above it. Clicking empty space puts it down on the mat with the turn it had.
2. Dragging a ring turns the speaker around that axis in 15° steps, ticking on each; with Shift it turns freely. The lift handle raises it up to a robot-height and never below the mat. Dragging empty space turns the camera, never the part.
3. The robot controller can be picked up and turned upside down; its attached modules and the speaker cable come with it.
4. Bringing the speaker's plug toward `port-1` facing it: the port glows, the plug is drawn in and straightened, and letting go seats it with the push-and-click feel and sound. The fact is saved as today.
5. Bringing the plug toward `port-1` turned more than 35° away: no pull, and the hint says "Turn it to line it up".
6. Letting the temperature sensor go on `spot-right` (where the motion sensor goes): it goes in partway, stops, is pushed back and slides off beside the spot; both flash red; the warning shows; one mistake is counted; nothing is saved. No part on the board is ever red after the flash.
7. Letting go into a taken port: the "already used" warning, no mistake, as today.
8. With the speaker plugged in, moving the speaker farther than its cable: the cable goes straight and drags the robot (with its modules) along; it stays plugged. Moving back, the cable sags again and rests on the mat.
9. Putting a joined module down on the mat removes its join, as pull-off does today. A screwed-down speaker lifts a little, resists and drops back with the "Loosen" warning.
10. Reloading with a loose part on the mat shows it in the tray; joins are as saved.
11. Each join kind in the table has its own sound, nothing plays without an action, and the 🔇 button silences sounds (and vibration) and is remembered after reload. On an Android phone, joins vibrate.
12. On touch: one finger moves a part or turns a ring, two fingers move the camera.
13. The whole mission still finishes with the keyboard alone and without WebGL; a wrong target from the menu is refused with the same warning and mistake.
14. Reduced motion: no lift, pull, bounce or cable swing; joins and refusals happen at once; sounds still play.
15. The coach's `first_mistake` fires on the first refused join, and `repeat_mistake` on the same refused join a second time.
16. `POST …/session/board` with a fact that is neither goal nor start returns 400.
17. Works in EN, FR and VI, at 1440, 1024 and 375 px, in light and dark. `npm test`, `npm run build` and `npm run lint` pass; three.js and the sounds stay out of the main bundle; no raw hex outside `tokens.css`.

## Testing

- **Client unit:**
  - `joinIntent`: within reach / out of reach, lined up / more than 35°, right join, refused join (mistake), taken port and fastened part (warning, no mistake), for each join kind in the Hanoi seeds
  - `cable.ts`: rest length kept, sag under gravity, rests on the mat, goes straight and reports a drag when stretched, never reports an unplug
  - rotation snapping (15° steps, Shift free, double-click resets an axis)
  - the "loose parts go back to the tray on load" rule and dropping saved wrong facts
- **Server integration:** AC 16, on the real Hanoi seeds.
- **By hand in the browser:** AC 1–15 and 17, on desktop, an Android phone and an iPhone.

## Implementation notes (2026-11-23)

Where the build differs from the text above:

1. **Dragging from the tray** keeps today's screen snap to a spot; the pull and the "turn it to line it up" check start once the part is on the mat. A tray part let go on the mat away from any spot lands there and is held.
2. **Cable ends** are still run with today's gesture (click or drag from a port, pin or plug). The new join sound plays when they connect, and the cable then hangs as a rope. A loose end can't yet be picked up and turned with the handles.
3. **Double-clicking a ring** puts the whole part back upright (as from the tray), not just that one axis.
4. **Putting down** keeps the part's turn and drops it onto the mat or the part under it. It doesn't look for a more stable side.
5. **A joined part** (a module on the robot) is selected by a click, not lifted: it shows ⋯ but no handles, since it moves with what it's joined to. Dragging it still pulls it off.
6. **Not done yet:** the mirror's "held" label, and putting the held part down when the camera turns it off screen.
7. **Refusals reuse the warning callout.** The feedback keys `sim.err.*`, `sim.fixed` and `output.problems*` were removed, and `sim.refuse.*` was added.
9. **Kits from the Device Hub** (2026-11-23, for the Huế case): a kit can be built at runtime from Device Hub models (`client/src/three/kits/arduinoStarter.ts`, loaded by `loadKit` in `three/index.ts`), with anchors from the models' pin markers. A kit may have no base device. A device can have a `seat` (the leg tip that goes into an anchor, and a turn), so a part goes into a breadboard by its legs. Parts can be placed on scenery (the breadboard, the wooden base), wires can run between two holes of the same breadboard, and a wire or cable counts whichever end it was started from (client and server `factKey`). Cables rest on the surface under them, not only on the mat.
8. **Server:** the check lives in `saveBoard` (`server/src/db/simulation.ts`), next to the other board validation, rather than in the route handler.

## Decisions (2026-11-23)

1. **Start with how parts physically join** (feel, sound), before power and sensors.
2. **A wrong join doesn't fit:** it is refused with a warning, never applied.
3. **Full 3D on the board itself:** every part can be dragged, turned and moved in all directions, with no separate mode. The split close-up view stays only as **Look closer**.
4. **Handles** (rings and a lift handle) to turn a held part.
5. **A cable pulled tight stays plugged** and drags the other part.

## Left to the builder

- The exact reach distance, pull strength, easing curves and sound design, tuned by hand on the Hanoi build.
- The cable's point count and stiffness, and the speaker cable's length until the kit's real length is known.
- How the settle-on-put-down picks a stable side.
- Splitting `SimulationBoard.ts` into smaller files.
