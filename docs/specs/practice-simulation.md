# Feature spec: Case simulation (the mission)

Status: **built 2026-11-22**, decisions taken (see the end). Device close-up added 2026-11-22. Changes made while building are listed under "Implementation notes".

Builds on:
- [Practice tab spec](practice.md): `case_study_progress`, `POST /api/practice/:slug/start` and `…/finish`, and the `/case-studies/:slug/practice` placeholder that this spec replaces.
- [Case study detail spec](case-study-detail.md): **Start the mission →**, the sign-in gate, and the 3D viewer (`KitViewer`, kit files, still images).
- [Case study data model](../data-model/case-study.md) and [translations](../data-model/translations.md): devices, `purpose`, and the EN fallback rule.
- [Case 1: Fresh air for exam summer](../cases/001-hanoi-study-room.md): the first case with a simulation.

## Goal

A student presses **Start the mission →** and lands in a simulation of the case. They build the kit on a virtual board until it matches the photo of the finished build:
- every device of the case sits in a parts tray, with a tooltip that explains it
- they build with a small set of real hands-on actions (Connect, Plug in, Insert, Tighten…)
- they are free to do things wrong: wrong parts are **highlighted in red** with a warning or an error, and they fix them with the opposite action (Unplug, Remove, Loosen…)
- a photo shows what the finished build looks like, from the start
- a **Guide** button opens the guide page when they need help
- a timer counts the time they spend on the mission. It pauses when they switch away and continues when they come back

When the board matches the finished build with nothing in red, the case is **Finished** in Practice.

## Out of scope

> **Changed by the [hands-on spec](practice-hands-on.md)** (draft 2026-11-23): sound effects are now in scope.

- **The guide page itself.** The **Guide** button links to `/case-studies/:slug/guide`, which gets its own spec. Until then it shows a "Coming soon" placeholder with "← Back to the mission".
- **An admin interface** for the output photo and the expected build. They are set in the seeds for now.
- **Programming the rules** (green, orange, red; IR off after 10 minutes). The simulation covers the build only. The rules come with the lessons.
- **Real sensor values** or a running simulation of the room (CO2 rising, Minh leaving the desk).
- **Teacher views**, leaderboards and comparing times between students.
- **A pause button.** Switching away is the pause.
- **History of attempts.** Only the current attempt and the best time are kept.
- **Real 3D model files** (`.glb`) and **sound effects.**

## Routing and entry

| From | Action | Result |
| ---- | ------ | ------ |
| Detail page, signed in | **Start the mission →** / **Continue the mission →** | `/case-studies/:slug/practice` |
| Practice card | **Continue →** | Same, with the saved board and time |
| Practice card | **Practice again** | Same page. It opens on the "Start again?" screen (see "Practice again") |
| Mission bar | **Guide** | `/case-studies/:slug/guide`. The timer pauses, as for any page switch |
| Signed out, any of the above | | Sign-in gate, unchanged |

- Opening the page still calls `POST …/start`, as in the practice spec.
- A case without an expected build (no `goal` rows, see "Data model") keeps today's "Coming soon" placeholder, so cases can be published before their simulation is ready.
- `document.title` is "<case name> · Mission · Our Summer".

## Page layout

The simulation is a **focus page**: the global nav side bar is hidden, like on the sign-in page. The header stays.

### Desktop (1024px and wider)

```text
┌ header (fixed) ────────────────────────────────────────────────────────────────────┐
├ mission bar ───────────────────────────────────────────────────────────────────────┤
│ ← Exit   Fresh air for exam summer   Build 4 of 9 ▓▓▓▓░░░░░   ⏱ 12:48 / ~45 min  [📖 Guide] │
├ board ───────────────────────────────────────────────────────┬ output (320px) ──────┤
│                                                              │ THE FINISHED BUILD   │
│          ┌ work mat (3D) ─────────────────────┐              │ ┌ photo 4:3 ───────┐ │
│          │    ○ gas    ┌───────┐               │              │ │                  │ │
│          │   sensor ~~~│ robot │  ◉ led (red)  │              │ │                  │ │
│          │             └───────┘               │              │ └──────────────────┘ │
│          └─────────────────────────────────────┘              │ Match your board to  │
│  [Front][Top][Reset]                                          │ this photo.          │
│ ┌ feedback ────────────────────────────────────────────────┐ │                      │
│ │ ✕ The LED module isn't where it goes. Remove it and try   │ │ 1 problem on the     │
│ │   another place.                                         │ │ board                │
│ └──────────────────────────────────────────────────────────┘ │                      │
├ parts tray ──────────────────────────────────────────────────┤                      │
│ [gas ✓][temp ×1][motion ×1][led ✓][ir ×1][speaker ✓]          │                      │
└──────────────────────────────────────────────────────────────┴──────────────────────┘
```

### Smaller screens

- **1024px down to 640px:** the output column becomes a **Photo** button in the mission bar, which opens the photo in a dialog. Board and tray take the full width.
- **Under 640px:** the board fills the screen under the mission bar, the tray is a horizontal strip under it, and the feedback sits above the tray. The mission bar shortens to "← · 4/9 · ⏱ 12:48 · 📷 · 📖".
- Nothing scrolls sideways at any width.

## The timer

The timer measures the time the student spends on the simulation page while it is in front of them.

### When it counts

| Situation | Timer |
| --------- | ----- |
| Page open, in front, whether the student is acting or not | **Counts** |
| Switched to another tab, another app or another window, window minimised, phone locked | **Pauses** |
| Left the page (← Exit, **Guide**, browser Back, another link) | **Pauses**, time saved |
| Tab or browser closed, computer asleep, crash | **Pauses**. At most the last 15 s are lost |
| Came back (same tab, new tab, another device) | **Continues** from the saved time, with the saved board |
| Completion dialog open, or mission finished | Stopped |
| Offline | Keeps counting. Saved time is sent when the connection is back |

- "In front" means the page is visible (`document.visibilityState === 'visible'`) **and** the window has focus (`document.hasFocus()`). Hidden or blurred pauses the timer, focus and visible again resumes it.
- Idle time counts: a student thinking in front of the board is still working.
- Dialogs inside the page (photo, tooltip, action menu) don't pause the timer.

### How it is saved

- **The server holds the time.** `active_seconds` lives on the progress row, so it survives devices and browsers.
- The client counts with `performance.now()` while in front, and sends the seconds counted since the last save:
  - every **15 s**
  - when the timer pauses, and when the page unmounts, with `fetch(…, { keepalive: true })` so the request survives the tab closing
  - with every action
- **The server never adds more than the wall-clock time** since the last save: `added = min(sent, now − last_tick_at + 2 s)`. Two tabs open on the same mission can't count twice, and a wrong client clock can't add hours.
- A failed save keeps the seconds in memory and adds them to the next one.

### What the student sees

- In the mission bar: "⏱ 12:48", then "1:02:48" past one hour, next to "~45 min" (`estimated_minutes`). Going past the estimate changes nothing.
- The timer text is a `<time>` with `role="timer"`. It is not an `aria-live` region, so screen readers don't read every second.
- **Coming back** to a mission already begun: a toast says "Welcome back! Your board is just as you left it." for 4 s (`role="status"`).

## Actions

These are the hands-on actions on the board.

### The 15 actions

The `action` value is used in the board state and the expected build. Labels are interface text, in `messages.ts` (`action.<value>`).

| Group | `action` | EN | FR | VI | Means | Target | Undone by |
| ----- | -------- | -- | -- | -- | ----- | ------ | --------- |
| Join | `connect` | Connect | Connecter | Kết nối | Join two devices directly, connector to connector | Device + connector | `detach` |
| Join | `connect_cable` | Connect the cable | Brancher le câble | Nối cáp | Run a cable (plug at both ends) between two ports | Two ports | `unplug` |
| Join | `connect_wire` | Connect the wire | Brancher le fil | Nối dây | Run a single wire between two pins | Two pins | `unplug` |
| Join | `plug_in` | Plug in | Brancher | Cắm vào | Push a plug into a port or socket | Port | `unplug` |
| Join | `unplug` | Unplug | Débrancher | Rút ra | Pull a plug, cable or wire out | – | |
| Place | `insert` | Insert | Insérer | Lắp vào | Slide a part into a slot or holder (battery, card, module) | Slot | `remove` |
| Place | `remove` | Remove | Retirer | Tháo ra | Take a part out of its slot or off the board, back to the tray | – | |
| Place | `attach` | Attach | Attacher | Gắn vào | Clip or snap a part onto another part | Device + spot | `detach` |
| Place | `detach` | Detach | Détacher | Tháo rời | Unclip a part from what it is attached to (for example, snap a module out of its panel) | – | |
| Place | `mount` | Mount | Monter | Lắp đặt | Put a part in its place on the board or the robot | Mount point | `remove` |
| Fasten | `secure` | Secure | Bloquer | Cố định | Close a latch or clip so the part can't move | – | `pull` |
| Fasten | `tighten` | Tighten | Serrer | Siết chặt | Turn a screw or nut clockwise until firm | – | `loosen` |
| Fasten | `loosen` | Loosen | Desserrer | Nới lỏng | Turn a screw or nut anticlockwise | – | |
| Move | `push` | Push | Pousser | Đẩy | Press a button or switch on, or push a part until it clicks | – | `pull` |
| Move | `pull` | Pull | Tirer | Kéo | Pull a tab, lever or latch towards you; switch a push switch back | – | |

- **The opposite actions are how students fix things.** There is no Undo button: a wrong cable is unplugged, a wrong part removed, a wrong screw loosened, as with the real kit.
- **"Connect" vs. the others:** "Connect" is for parts that join without anything in between. With a cable or wire, the build uses `connect_cable` or `connect_wire`. `plug_in` is for one end only (for example, a cable that already comes attached to a sensor).
- **Cables, wires and screws are not parts in the tray.** The action brings them: `connect_cable` draws a cable, `tighten` shows a screwdriver turning.
- **Impossible actions are not offered** (see "Warnings and errors"): you can't tighten a screw that holds nothing, or plug into a port that is already taken.

### How the student does an action

> **Changed by the [hands-on spec](practice-hands-on.md)** (draft 2026-11-23): a click on a part now picks it up (handles to turn it, the action menu moves to a ⋯ button); dragging carries it in 3D, and near a fitting spot it is pulled in.

Two ways, which always give the same result.

**1. Directly on the board (pointer and touch)**

| Actions | Gesture |
| ------- | ------- |
| `mount`, `insert`, `attach`, `connect` | Drag the part from the tray (or from the board) and drop it on a target. Possible drop spots glow while dragging |
| `connect_cable`, `connect_wire` | Click the first port or pin: a loose cable follows the pointer. Click the second. Esc or a click on empty space cancels |
| `plug_in` | Drag the loose end onto the port |
| `tighten`, `loosen` | Click the screw, then press and hold for 1 s. A ring fills around it; letting go early does nothing |
| `remove`, `detach` | **Pull it off:** drag a placed part away from its spot and let go anywhere that isn't a spot (on the mat or over the tray). Or click it and choose the action in the menu |
| `unplug`, `secure`, `push`, `pull` | Click the part: the **action menu** opens, then choose the action |

**2. Through the action menu (keyboard, screen readers, and anyone who prefers it)**

- Clicking any part, or focusing it and pressing Enter, opens a small menu next to it with the actions possible for that part right now (`plug_in` only for a loose plug, `unplug` only for a plugged one…).
- For actions with a target, choosing the action switches to "pick a target": the possible targets glow, and Tab moves between them. Enter confirms, Esc cancels.
- Press and hold for `tighten` and `loosen` is a single Enter in the menu.
- The 3D board has a hidden **DOM mirror**: one focusable button per part and per anchor, with its name and state as its label. Focus moves the 3D highlight. This is what makes the board usable without a mouse.

**The glow while picking shows every physically possible spot**, right or wrong. It never gives away the right one.

## Warnings and errors

> **Changed by the [hands-on spec](practice-hands-on.md)** (draft 2026-11-23): a wrong join is no longer applied. It doesn't fit: it is pushed back with a warning and counts as a mistake. The Error kind, "Fixed!" and the problem count go.

Students can build it wrong. The board shows what is wrong in **red** (`--color-3d-error` on the board, the `danger` colour in the interface), and the feedback box says why.

| Kind | When | What happens on the board | Message (examples) | Counts as a mistake |
| ---- | ---- | ------------------------- | ------------------ | ------------------- |
| **Error** | The action worked, but the result is not in the finished build: a part in the wrong place, a cable to the wrong port, a module that doesn't belong there, a screw that shouldn't be tightened | **Applied.** The wrong part (and its cable or screw) **stays red** until it is fixed | ✕ "The LED module isn't where it goes. Remove it and try another place." ✕ "This cable goes to the wrong port. Unplug it." | Yes, one per wrong action |
| **Warning** | The action can't be done now: the port or slot is taken, the part is fastened and must be loosened first, the screw has nothing to hold | **Not applied.** The part and target **flash red** for 1 s | ⚠ "This port is already used. Unplug the cable first." ⚠ "Loosen the screw before removing this part." | No |

- **Error messages** are built from the action that caused them and name its fix: the "Undone by" action from the table.
- The feedback box shows the latest message, in a `danger` callout for errors and a `warn` callout for warnings, announced with `role="status"`. It clears on the next action.
- **Changed by the [coach spec](practice-coach.md):** Pin, the coach, now says these messages in its bubble instead. The feedback box shows them only when the student has turned Pin off.
- **The red stays on the board** for every error, not just the latest one. The output column counts them: "1 problem on the board", "3 problems on the board", or "No problems" in the `ok` colour.
- **Fixing an error** (the opposite action) removes the red at once and shows "✓ Fixed!" in an `ok` callout.
- **Red is not the only signal:** red parts also get a dashed outline in 3D and a ✕ badge in the tray and the mirror, so the state is clear without colour (and the mirror label says "wrong place").
- **Errors are only shown for what the student did.** The parts' starting positions (modules still in their panel, for example) are never red.
- After **3 errors**, the **Guide** button gets a small pulse and a tooltip: "Stuck? The guide shows how." It stops once the student opens it or fixes everything.
- With reduced motion, the flash is a steady red for 1 s and the Guide button doesn't pulse.

## The board

- **What it is:** a 3D work mat (the `--color-3d-mat` mat from the kit file) seen from a three-quarter angle, with the case's base device in the middle. For Butter Bot that is the robot.
- **Start state:** what the kit looks like out of the box, from the case's `start` rows (for example, the modules snapped into their panel on the mat).
- **What is on it:** the start state plus everything the student did, right or wrong. Cables are drawn as soft curves between their two ports.
- **Camera:** drag on empty space rotates, scroll or pinch zooms (plain scroll: the mission page itself never scrolls), right-drag, Shift + drag or a two-finger drag moves the view. **Front**, **Top** and **Reset** buttons. No auto-spin. Dragging a part never rotates the camera. Moving the view stays within the mat, so the board can't be lost. Each device can also be looked at on its own (see "Device close-up").
- **Anchors:** ports, pins, slots, mount points, screws, latches, buttons and spots are named **anchors** on each device model, in the kit file (see "Kit file changes").
- **Progress** in the mission bar: "Build 4 of 9", the number of `goal` rows already on the board, as a `progressbar`. Wrong parts don't count.
- Actions animate in ≤ 400 ms, and apply at once with reduced motion.
- **Fallback without WebGL:** the board is replaced by the DOM mirror, made visible as a list of parts and anchors with their state, and the whole mission still works through the action menu.

### The parts tray

- One tile per device of the case, in `position` order, with its 3D thumbnail (the existing still renderer), name and kind tag.
- When `quantity` is above 1, the tile shows "×2" and counts down as parts leave the tray.
- A part on the board shows ✓ on its tile, or ✕ in red when it is in a wrong place. The tile stays, so its tooltip is still reachable.
- Dragging from the tray starts `mount`, `insert`, `attach` or `connect`. `remove` puts a part back in the tray.

### Pulling a part off the board

> **Changed by the [hands-on spec](practice-hands-on.md)** (draft 2026-11-23): a part let go on the mat stays there, loose, instead of going back to the tray; over the tray it goes back. Loose parts return to the tray on reload.

Added 2026-11-22.

- **Grabbing a placed part lifts it:** as soon as the drag starts, the part (with whatever is attached to it) rises off its spot and follows the pointer above the mat. The possible spots glow, as for any drop.
- **Letting go:**

| Where | Result |
| ----- | ------ |
| On a possible spot (within 44 px) | Moved there: the place action for that spot, as for a part from the tray |
| Back on its own spot | Nothing changes. It settles back |
| Anywhere else, at least 44 px from where it started (the mat, empty space, the tray) | **Pulled off**: the action that undoes its placement (`remove` for `mount` and `insert`, `detach` for `attach` and `connect`). It goes back to the tray, and its cables, wires and plugs come off with it, as with the menu |
| Esc during the drag | Cancelled. It settles back |

- **While it is away from every spot**, the hint under the board says "Let go to take it off the board".
- **A fastened part can't be pulled off:** a tightened screw, a closed latch. Letting go gives the usual warning ("Loosen the screw before removing this part"), the part flashes red and settles back. It doesn't count as a mistake.
- **This is how a module leaves its panel:** grab it and pull (`detach` of a start fact). Start parts are never red, and pulling them is not a mistake.
- The base device and the scenery can't be grabbed. Dragging them turns the camera.
- It works the same in close-up. With reduced motion, the part doesn't animate back; it is simply back in place.

### Device close-up

Added 2026-11-22. The camera isn't only for the whole board: every device can be turned, zoomed and looked at on its own, with the same controls as "Meet the devices" on the [detail page](case-study-detail.md#3d-devices-meet-the-devices). Students need this to find a port on the back of the robot, or a pin under a module.

**On the board (a part already placed, the base robot or the module panel)**

- **Opening it:** double-click (double-tap) the part, or choose **🔍 Look closer** at the top of its action menu (so it also works from the keyboard and the mirror).
- **What happens:** the camera flies to that part in ≤ 500 ms (at once with reduced motion) and turns around **it**, not the board. The part keeps everything attached to it (modules, cables), and the rest of the board stays where it is.
- **Controls while in close-up:**

| Control | Does |
| ------- | ---- |
| Drag on empty space | Turns around the part, a full 360°, including from below (the mat hides while the camera is under it) |
| Scroll, pinch | Zooms on the part, from 0.35× to 3× its framing distance |
| Right-drag, Shift + drag, two-finger drag | Moves the view sideways, within reach of the part |
| **Front, Right, Back, Left, Top, Bottom** | Turns to that side, as on the detail page |
| **▶ Spin / ⏸ Pause** | Slow spin around the part. Off when the close-up opens; any drag stops it |
| **⌖ Reset** | Frames the part again |
| **← Back to the board** or Esc | Flies back to the board view |

- **A label** on the view says "Close-up: Gas sensor" and the camera angle ("Back-left"), announced politely.
- **Every action still works** in close-up: dragging a part, clicking an anchor, running a cable to a part off screen (zoom out or go back to the board for that), hold to tighten. Close-up only changes the camera.
- If the part leaves the board (Remove, Detach, or another tab's change), the close-up ends and the camera goes back to the board.
- The timer and the coach are not affected.

**In the tray (a part not placed yet)**

- **🔍 Look closer** in the tile's action menu opens a **3D inspector** dialog: the device alone, in live 3D, with the same controls (drag to turn, scroll or pinch to zoom, six sides, Spin/Pause, Reset), its name, kind tag and "Its job in this case". It reuses the detail page's `KitViewer`.
- Esc, **Close** or a click on the backdrop closes it, and focus goes back to the tile.
- A device without a 3D model doesn't show **Look closer**.

**Without WebGL:** neither the close-up nor the inspector is offered.

## Tooltips for each device

Every device, in the tray and on the board, has a tooltip.

```text
┌ tooltip ───────────────────────────────┐
│ Gas sensor                 [sensor]    │
│ Measures gases in the air to tell how  │
│ fresh or stale it is.                  │
│ ─────────────────────────────────────  │
│ IN THIS CASE                           │
│ Tells Bơ how stale the air in the room │
│ is getting.                            │
│ ─────────────────────────────────────  │
│ ● Connected to Bơ · port 1             │
└────────────────────────────────────────┘
```

| Part | Content |
| ---- | ------- |
| Title and tag | Device name and kind tag (`kind.*` labels) |
| What it does | `shortDescription` |
| In this case | `purpose`, hidden when empty |
| State | One line per fact: "In the tray", "In the module panel", "Mounted on Bơ", "Connected to {device} · {anchor}", "Secured". A wrong one is in red with ✕: "✕ Connected to Bơ · port 2 — wrong port" |

- **Anchors** (ports, pins, screws) have a one-line tooltip: their label, such as "Port 1", and what is connected to them. They never say whether that is the right port unless it is already red.
- **Opens:** on hover after 300 ms, and right away on keyboard focus. Closes on leaving, on Esc, and while dragging.
- **Touch:** a tap selects a part and shows its tooltip as a small card above the tray. A second tap, or a tap elsewhere, closes it. Long-press is not used, because it fights with dragging.
- On the 3D board, the tooltip is a DOM element placed at the part's projected screen position, linked to the mirror button with `aria-describedby`.
- All text comes from the session response, in the student's language, with the English fallback.

## The output photo

The output column shows a **photo of the finished build**, from the moment the mission opens, so the student knows what they are building.

- **One photo per case**, provided by the admin before the case is published: `case_study.output_image_url` and `output_image_alt` (alt translated in FR and VI). Set in the seed for now.
- **Placeholder:** while there is no photo, the frame (4:3, `card` style, `paper-2` background) shows a camera icon and "Photo coming soon". It is drawn in CSS with tokens rather than an image file, so it follows the theme.
- Under the photo: "Match your board to this photo." and the problem count (see "Warnings and errors").
- Clicking the photo opens it large in a dialog. Esc closes it.
- The completion dialog shows it too.

## The Guide button

- **📖 Guide** sits at the right end of the mission bar, in the `ghost` style, on every screen size.
- It navigates to `/case-studies/:slug/guide` in the same tab. The board and time are saved first (the timer pauses as for any page switch).
- Until the guide spec is built, that page is a placeholder: "The guide for this mission is coming soon." and **← Back to the mission**. It needs a session, like the practice page.
- Coming back to the mission restores everything, with the "Welcome back" toast.

## Intro

The first time a student opens a mission (an empty board and 0 seconds), a short intro card covers the board:
- the mission text
- "Build Bơ to match the photo. Drag parts from the tray, or click a part to see what you can do with it. If something turns red, it's in the wrong place: undo it and try again. Stuck? Open the guide."
- **Let's go →**

The timer starts when they press it.

## Finishing

The mission is done when **every `goal` row is on the board and nothing is red**. This is checked after each action, on the client for the interface and on the server for the record.

1. The action is saved with the remaining seconds. The server checks the board, sets the case to `finished` (as `POST …/finish` does) and stops the timer.
2. The board plays a short "it works" moment: the LED module glows green and Bơ's speaker shows a speech bubble, "The air is fresh!" (skipped with reduced motion; the final state just shows).
3. The **completion dialog** opens:
   - "Mission complete!"
   - "You built Bơ in 38:12." and "Mistakes: 3" (or "No mistakes!")
   - when it is not the first attempt: "Your best: 31:05"
   - the output photo (or its placeholder)
   - **Back to Practice** (`pop`), **Practice again** (`ghost`), "← Back to the case study"

Reloading a finished mission shows the finished board, the stopped final time and the completion dialog.

## Practice again

- **Practice again** opens the mission on a "Start again?" screen: "Your board will go back to the start and the timer will start from 0. Your best time is kept.", **Start again** and **Not now** (back to Practice).
- **Start again** begins a new attempt: the start board, 0 seconds, 0 mistakes. The case stays `finished` in Practice, with its first `finished_at`.

## Exit and coming back

- **← Exit** saves the board and time and goes to `/practice`. No "Are you sure?" dialog: everything is already saved.
- Browser Back works the same way.
- Coming back from any device restores the board (with its red parts), the time and the mistakes.
- **Signing out** saves first, then signs out and goes to sign-in.
- A `401` during the mission keeps the unsaved seconds and board in memory, refreshes the session and sends the student to `/sign-in?next=…`. They come back to the last saved board.

## The board state

The board is a list of **facts**. Each fact is what an action leaves behind:

```json
{ "action": "connect_cable",
  "subject": { "device": "gas-sensor", "instance": 1, "anchor": "port" },
  "target":  { "device": "robot-controller", "instance": 1, "anchor": "port-1" } }
```

- Only the actions that leave something are facts: `connect`, `connect_cable`, `connect_wire`, `plug_in`, `insert`, `attach`, `mount`, `secure`, `tighten`, `push`.
- The others remove a fact: `unplug` removes a cable, wire or plug fact; `remove` and `detach` remove the part's placement (and whatever is fastened or connected to it goes with it, as in real life: removing a sensor also unplugs its cable); `loosen` removes `tighten`; `pull` removes `secure` or `push`.
- **Start facts** come from the case's `start` rows. Removing them is allowed (that's how a module leaves its panel).
- **A fact is an error** when it is not a `goal` row and not a `start` row.
- **Done** = every `goal` fact is present and no fact is an error.
- The rules (which actions are possible, which facts they add or remove, what is an error) live in one pure module on the client, `simulation.ts`. The server only needs the last two lines, in `server/src/simulation/check.ts`, which compares fact lists.

## Data model

Migration `server/db/migrations/007_practice_simulation.sql`, safe to run twice.

### New columns on `case_study`

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `output_image_url` | `text` | no | Photo of the finished build, provided by the admin. Null shows the placeholder |
| `output_image_alt` | `text`, 1–200 chars | no | Its description. Required when the URL is set (check) |

`case_study_translation` gains `output_image_alt`.

### Table `practice_fact`

The starting board and the finished build of a case. A case with no `goal` rows keeps the placeholder.

| Column | Type | Required | Description |
| ------ | ---- | -------- | ----------- |
| `id` | `integer`, identity | yes | Primary key |
| `case_study_id` | `integer` → `case_study.id` | yes | Deleting a case deletes its facts |
| `role` | `text`, enum | yes | `start` (out of the box) or `goal` (the finished build) |
| `action` | `text`, enum | yes | One of the 10 fact actions (check constraint) |
| `subject_device_id` | `integer` → `device.id` | yes | Must be one of the case's devices |
| `subject_instance` | `smallint`, ≥ 1, default 1 | yes | Which one, when `quantity` is above 1 |
| `subject_anchor` | `text` | no | e.g. `plug`, `screw-1` |
| `target_device_id` | `integer` → `device.id` | no | Required for the actions that need a target (check) |
| `target_instance` | `smallint`, ≥ 1 | no | |
| `target_anchor` | `text` | no | e.g. `port-1`, `slot-top`, `mount-front` |

- Unique on `(case_study_id, role, action, subject…, target…)`, using `coalesce` on the optional columns.
- **Anchors are not checked by the database**, because they live in the kit file. A client test checks every seeded anchor (see "Testing").
- No translations: facts hold no text.

### New columns on `case_study_progress`

| Column | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `board` | `jsonb` | null | The current facts. Null means the start board |
| `board_version` | `integer`, ≥ 0 | 0 | Goes up with each save, so two tabs can't overwrite each other |
| `active_seconds` | `integer`, ≥ 0 | 0 | Time of the current attempt |
| `last_tick_at` | `timestamptz` | null | Last time saved, for the wall-clock cap |
| `mistakes` | `integer`, ≥ 0 | 0 | Errors in the current attempt |
| `attempt` | `smallint`, ≥ 1 | 1 | Goes up with each **Start again** |
| `attempt_finished_at` | `timestamptz` | null | When the current attempt was finished |
| `best_seconds` | `integer` | null | Fastest finished attempt |

`finished_at` and `status` keep their meaning from the practice spec: the first time the case was finished.

### Seeds

- `server/db/seeds/007_hanoi-study-room-simulation.sql`: the Hanoi `start` and `goal` facts, and `output_image_url = null` (placeholder) until the admin provides the photo.
- **The goal facts follow the real finished Butter Bot**, the same build as the photo. They are written in [the case doc](../cases/001-hanoi-study-room.md) under a new "Simulation" section, and checked against the photo once it is provided. The shape, as an example only:

| `role` | `action` | Subject | Target |
| ------ | -------- | ------- | ------ |
| `start` | `attach` | gas sensor | module panel · `slot-gas` |
| `goal` | `connect_cable` | gas sensor · `port` | robot controller · `port-1` |
| `goal` | `attach` | gas sensor | robot · `spot-left` |

- The integration tests' drop list adds `practice_fact`.

## Kit file changes

`client/src/three/types.ts` gains anchors on `KitDevice`:

```ts
type KitAnchor = {
  id: string                          // 'port-1', 'slot-top', 'screw-1'
  kind: 'port' | 'pin' | 'slot' | 'mount' | 'spot' | 'screw' | 'latch' | 'button' | 'plug'
  position: [number, number, number]  // in the device model's space
  normal?: [number, number, number]   // which way a plug or part comes in
}
```

- `client/src/three/kits/butterBot.ts` adds each device's anchors, the module panel as a scenery part, and the base device (`robot-controller`) on the mat.
- Anchor labels are interface text: `anchor.<kind>` in `messages.ts`, with the number from the id ("Port 1", "Port 1", "Cổng 1").
- `client/src/three/kitSlugs.ts` lists the anchor ids and kinds per device outside the 3D chunk, so tests and the page can check facts without loading three.js. A test keeps it in step with the kit file.

## API

All routes are in `server/src/routes/practice.ts`, behind `requireUser`, with `Cache-Control: no-store`. `POST` routes need `Content-Type: application/json` (`415` otherwise). Unknown, malformed or draft slug: `404` `{ "error": "Case study not found" }`. The student must have a progress row (made by `start`); otherwise `409` `{ "error": "Mission not started" }`.

### `GET /api/practice/:slug/session?lang=en`

```json
{
  "caseStudy": {
    "slug": "hanoi-study-room", "name": "…", "mission": "…", "estimatedMinutes": 45,
    "kit": { "slug": "butter-bot", "…": "…" },
    "outputImage": null
  },
  "devices": [ { "slug": "gas-sensor", "name": "…", "kind": "sensor", "quantity": 1, "shortDescription": "…", "purpose": "…" } ],
  "start": [ { "action": "attach", "subject": { "…": "…" }, "target": { "…": "…" } } ],
  "goal":  [ { "action": "connect_cable", "subject": { "…": "…" }, "target": { "…": "…" } } ],
  "progress": {
    "status": "in_progress", "attempt": 1, "board": null, "boardVersion": 0,
    "activeSeconds": 768, "mistakes": 2, "bestSeconds": null, "attemptFinishedAt": null
  }
}
```

- `outputImage` is `{ "url", "alt" }` or `null`.
- `goal` is empty for a case without a simulation. The page then shows the placeholder.
- At most 4 queries (case and kit, devices, facts, progress).

### `POST /api/practice/:slug/session/tick`

Body `{ "seconds": 15 }`, an integer from 0 to 3600. Adds `min(seconds, now − last_tick_at + 2)` (or `seconds` when `last_tick_at` is null) to `active_seconds` and sets `last_tick_at = now`. Does nothing once the attempt is finished. Returns `{ "activeSeconds": 783 }`. Bad body: `422`.

### `POST /api/practice/:slug/session/board`

Sent after every applied action (warnings change nothing and send nothing but time).

Body `{ "boardVersion": 12, "board": [ …facts ], "seconds": 6, "mistakes": 1 }`: the version the client started from, the new facts, the seconds and the errors since the last save (0 to 100).

- **Validation:** at most 200 facts and 32 KB. Each fact's action is one of the 10 fact actions, its devices are devices of the case, and instances are within `quantity`. Otherwise `422`. Anchors are not checked on the server.
- `boardVersion` must equal the saved one. Otherwise `409` with the current `progress`, and the client reloads the board (for example, a second tab acted first).
- Saves the board, adds the seconds (same cap as `tick`) and the mistakes, and increments `board_version`.
- **If the board is done** (see "The board state"), in the same transaction: sets `attempt_finished_at`, updates `best_seconds` if lower, and sets `status = 'finished'` and `finished_at` if not already set.
- Does nothing but return `progress` once the attempt is finished.
- Returns `{ "progress": { … }, "done": true }`.

### `POST /api/practice/:slug/session/restart`

Starts a new attempt: `attempt + 1`, `board` null, `board_version + 1`, `active_seconds` and `mistakes` 0, `last_tick_at` and `attempt_finished_at` null. Keeps `status`, `finished_at` and `best_seconds`. Returns `{ "progress": { … } }`.

### Files

| File | What it is |
| ---- | ---------- |
| `server/db/migrations/007_practice_simulation.sql` | `practice_fact`, new `case_study` and progress columns, `output_image_alt` translation |
| `server/db/seeds/007_hanoi-study-room-simulation.sql` | The Hanoi facts and photo placeholder |
| `server/src/routes/practice.ts` | The four session routes |
| `server/src/db/simulation.ts` | `getSession(userId, slug, lang)`, `addTime`, `saveBoard`, `restartAttempt` |
| `server/src/simulation/check.ts` | `isDone(board, start, goal)`, `errorFacts(board, start, goal)` |
| `server/src/types/simulation.ts` and `client/src/api/types.ts` | `PracticeAction`, `FactAction`, `Fact`, `SessionProgress`, `PracticeSession` |

Route handlers validate the body and call the `db` functions, as elsewhere.

## Frontend files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/PracticePage.tsx` | Loads the session. Shows the placeholder without goal facts, the simulation otherwise |
| `client/src/pages/GuidePage.tsx` | Placeholder for `/case-studies/:slug/guide` |
| `client/src/components/simulation/MissionBar.tsx` | Exit, case name, progress, timer, Photo (small screens), Guide |
| `client/src/components/simulation/OutputPanel.tsx` | The photo or its placeholder, the problem count, the large-photo dialog |
| `client/src/components/simulation/FeedbackBox.tsx` | The latest warning, error or "Fixed!" |
| `client/src/components/simulation/PartsTray.tsx` | Tray tiles |
| `client/src/components/simulation/DeviceTooltip.tsx` | The tooltip, for tray and board |
| `client/src/components/simulation/ActionMenu.tsx` | The action menu and "pick a target" mode |
| `client/src/components/simulation/BoardMirror.tsx` | The DOM mirror of the board (and the no-WebGL fallback) |
| `client/src/components/simulation/IntroCard.tsx`, `CompletionDialog.tsx`, `RestartScreen.tsx` | Start, end, Practice again |
| `client/src/components/simulation/useActiveTimer.ts` | Counting while in front, pausing on hidden or blur, saving every 15 s and on pause or unmount |
| `client/src/components/simulation/simulation.ts` | **Pure logic**: possible actions per part, the facts each action adds or removes, warnings, errors, progress, done, and the message for each case |
| `client/src/three/SimulationBoard.ts` | three.js board: mat, parts, cables, anchors, drag and drop, glows, red highlights and flashes, picking, screen positions for tooltips, camera fly-to, close-up (focus, sides, spin, pan limits) |
| `client/src/components/simulation/BoardViews.tsx` | The view buttons over the board: Front/Top/Reset, or the close-up label, sides, Spin, Reset and Back |
| `client/src/components/simulation/DeviceInspector.tsx` | The 3D inspector dialog for tray parts (`KitViewer`) |
| `client/src/api/simulation.ts` | `fetchSession`, `sendTick` (with `keepalive`), `saveBoard`, `restartAttempt` |

- `SimulationBoard` loads with `await import('../three')`, like the viewer. The page imports its types with `import type`.
- **i18n:** every label goes into `messages.ts` with `en`, `fr` and `vi`: the 15 action labels, anchor labels, mission bar, Guide button and its nudge, photo placeholder, warning and error messages, tooltip state lines, toast, intro card, completion dialog, restart screen and guide placeholder.
- **Styling:** tokens only, with the existing `card`, `pill`, `callout`, `btn--pop` and `btn--ghost` styles. New tokens `--color-3d-error` and `--color-3d-glow` (light and dark). BEM classes under `mission-bar`, `parts-tray`, `device-tooltip`, `action-menu`, `feedback`, `output`.

## Acceptance criteria

### API

1. `GET …/session` returns the case with `outputImage` (`null` for Hanoi for now), devices, and `start` and `goal` facts, in EN, FR and VI with the English fallback. Without goal facts, `goal` is `[]`. Without a progress row it returns `409`; signed out `401`; draft or unknown slug `404`; `lang=de` `400`.
2. `tick` adds seconds, never more than the wall-clock time since the last save plus 2 s: two ticks of 15 s sent 1 s apart add at most 18 s. Nothing is added on a finished attempt. A bad body returns `422`, a missing JSON content type `415`.
3. `board` saves the facts and moves `boardVersion` on. A stale `boardVersion` returns `409` with the current progress. A device not in the case, too many facts or an unknown action returns `422`.
4. A board with every goal fact and no error finishes the attempt, sets `best_seconds`, and sets `status` and `finished_at` only the first time. A board with every goal fact **plus** one wrong fact does not finish.
5. `restart` clears the attempt and keeps `status`, `finished_at` and `best_seconds`. A faster second attempt updates `best_seconds`; a slower one doesn't.
6. `npm run db:migrate` and the seeds run twice without errors. Deleting a case deletes its facts.

### Page

7. Pressing **Start the mission →** on the Hanoi case opens the simulation with the intro card, the board in its start state and the photo placeholder. The timer starts at 0:00 only after **Let's go →**.
8. The timer counts while the page is in front, including when nobody touches it. Switching to another tab or app for 1 minute and back adds nothing. Closing the tab at 5:00 and reopening the mission in another browser shows about 5:00 (at most 15 s less) and the same board, with the "Welcome back" toast.
9. Every one of the 15 actions works both by gesture and through the action menu. `tighten` needs a 1 s hold by pointer and a single Enter by keyboard.
10. A wrong action is applied, turns the part red (with a dashed outline and ✕ badge), shows the error message with its fix and counts one mistake. Doing the fix removes the red and shows "Fixed!". The problem count follows.
11. An impossible action (a taken port, removing a fastened part) changes nothing, flashes red, shows the warning and doesn't count as a mistake. Start positions are never red.
12. After 3 errors, the Guide button pulses with "Stuck? The guide shows how."
13. **Guide** opens `/case-studies/:slug/guide` (placeholder), the timer pauses, and **← Back to the mission** restores the board and time.
14. Each device has a tooltip in the tray and on the board with name, kind, what it does, its job in this case and its state, wrong states in red. It opens on hover and focus, closes on Esc, and works by tap on touch screens.
15. The output photo shows from the start, or the "Photo coming soon" placeholder in both themes. It opens large on click. At 1024px and below it opens from the **Photo** button.
16. The whole mission can be finished with the keyboard alone, and with WebGL disabled (through the mirror list).
16a. **Close-up:** double-clicking the robot, or **Look closer** in its menu, flies the camera to it. Dragging turns it all the way round, including the bottom; scroll zooms; right-drag moves the view; the six side buttons, Spin and Reset work; **← Back to the board** and Esc return. A cable can be plugged into a back port while in close-up. Removing the focused part ends the close-up.
16b. **Inspector:** **Look closer** on a tray tile opens the device alone in 3D with the same controls; Esc closes it and focus returns to the tile.
16c. **Pull off:** dragging the LED module out of its panel and letting go on the mat detaches it to the tray. Dragging a placed sensor with a cable onto the tray removes it and its cable. Letting go on its own spot, or pressing Esc, puts it back unchanged. A screwed-down part flashes red with the loosen warning and settles back.
17. When the board matches the goal with nothing red, the "it works" moment plays, the completion dialog shows the time, mistakes and photo, and Practice shows the case as **Finished**. Reloading shows the finished state and the dialog again.
18. **Practice again** → **Start again** gives the start board, 0:00, and the case stays Finished. Finishing faster shows the new best time.
19. **← Exit** and browser Back go to `/practice`, and the saved time is right on return. With two tabs open, the time doesn't double, and an action in one tab makes the other reload its board.
20. At 1440, 1024 and 375px the layout matches "Page layout" and nothing scrolls sideways. Light and dark themes both look right, including red and glow highlights.
21. Reduced motion: no action animations, no flashes (steady red instead), no Guide pulse, no "it works" animation.
22. Everything works in EN, FR and VI.
23. `npm test`, `npm run build` and `npm run lint` pass. three.js stays out of the main bundle. No raw hex outside `tokens.css`.

## Testing

- **Server integration:** AC 1–6, against `TEST_DATABASE_URL`, with a fake clock for the tick cap.
- **Client unit:**
  - `simulation.ts`: possible actions per part, the facts added and removed by each of the 15 actions (including removing a part taking its cable with it), warning cases, error facts, progress, done, and the message for each case
  - `useActiveTimer`: counts only while visible and focused, saves on pause and unmount, keeps failed seconds for the next save (fake timers, mocked `visibilityState` and focus)
  - the time format (`12:48`, `1:02:48`)
  - **content check:** every seeded fact's action is a fact action, its devices belong to the case, and its anchors exist in `kitSlugs.ts` for that device
- **By hand in the browser:** AC 7–22.

## Decisions (2026-11-21)

1. **Students can do it wrong.** Wrong actions are applied and stay highlighted in red with an error until fixed with the opposite action. Impossible actions are refused with a red flash and a warning. No undo button.
2. **Output picture:** one photo of the finished build per case, provided by the admin, shown from the start. A placeholder until it is provided.
3. **Timer:** pauses when the student switches away (another tab, app or window, or another page), otherwise counts, idle time included.
4. **No pause button.**
5. **One attempt stored**, plus the best time.
6. **Guide:** a **Guide** button that opens the guide page. There is no step-by-step guide inside the simulation. The guide page gets its own spec; it is a placeholder until then.
7. **Action labels** in FR and VI: approved.

## Implementation notes (2026-11-22)

Where the build differs from the text above:

1. **Scenery targets.** The module panel is scenery in the kit file, not a device of the case, so `practice_fact` has a `target_scenery` column next to `target_device_id` (exactly one is set for the actions with a target). In the API, a fact's `target.device` holds either a device slug or a scenery slug (`module-panel`). The board route accepts scenery targets named by the case's own facts.
2. **A `connector` anchor kind** for `connect` (a device joined directly, connector to connector), so `connect` doesn't compete with cables for `port` anchors. Drops are read by anchor kind: slot → `insert`, spot → `attach`, mount → `mount`, connector → `connect`.
3. **`tick` also returns `boardVersion`**, so a second tab notices within 15 s that the board changed and reloads it.
4. **Practice again** links to `/case-studies/:slug/practice?again=1`, which opens the "Start again?" screen. The detail page's **Practice again** does the same.
5. **Tests** run on the Hanoi simulation; there is no filler simulation.
6. **Intro text** says "Build your robot to match the photo" (not "Bơ"), since the text is shared by every case. The completion dialog says "You built it in 38:12."
7. **Pointer gestures:** a free port, pin or plug starts a cable on click (click the second end) or on drag (drop it on the second end). Every drop snaps to the nearest possible spot within 44 px on screen. The anchors' hover tooltips and the press-and-hold ring are DOM elements placed over the board.
8. **Signing out saves first** through `client/src/auth/beforeSignOut.ts`, which the mission registers with.
9. **The timer** logic is a plain class (`activeTimer.ts`, tested with a fake clock) wrapped by `useActiveTimer`.
10. **Device close-up** (2026-11-22): per-device 3D controls added on the board and in the tray (see "Device close-up"). The board camera now zooms with plain scroll and can be moved (pan). This also settles the detail spec's touch note for the board: a one-finger drag turns, two fingers zoom and move.
11. **Pull off** (2026-11-22): a placed part can be dragged off the board (see "Pulling a part off the board"). The rule is the pure `pullOffIntent` in `simulation.ts`.

## Still open

- **The Hanoi goal facts are provisional.** They are seeded from our 3D model of the kit and written in [the case doc](../cases/001-hanoi-study-room.md) under "Simulation". Check them against the photo of the finished Butter Bot (or the kit's build guide) once it is provided, and fix the seed and the anchors in `butterBot.ts` if they differ.
- **Placing in 3D needs care at the anchors' size:** anchors are small dots, and the snap radius helps, but touch screens may want larger targets after testing with students.
