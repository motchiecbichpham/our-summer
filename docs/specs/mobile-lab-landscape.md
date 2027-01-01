# Mobile lab: landscape bench

Status: Approved · 2026-12-26

> Replaced on 2027-01-01 by [the upright bench](mobile-lab-portrait.md). Kept for its decisions.

## 1. Overview, problem and goals

Problem: on a phone, the lab practice screen is one tall portrait column. The 3D bench is 280 pt high, and the
bar, item sheet, hint, shelf and Pin's chat stack around it, so learners scroll between the shelf and the bench.
Shelf tiles are large (104 pt wide), Steps opens as a bottom sheet that can fill the screen, and Exit sits in a
scrolling row of tools.

Goal: fit the whole experiment on one landscape screen, with the bench as the largest area and no page scrolling.

## 2. Scope and out of scope

In (mobile app, `/chemistry-lab/:slug/practice`, including What if runs):

- Automatic landscape
- Shelf as a collapsible side panel with smaller tiles
- Steps (and Safety) as a centred popup
- Exit as a back button in a fixed header
- New places for what no longer fits below the bench: item actions, hints, Pin, and the intro, guess and end cards

Out:

- The web lab, AI Basics play, and every other mobile screen (they stay portrait)
- Tablet layouts
- Lab rules, content, scoring, saves, and the 3D models

## 3. User stories and flows

- US-1: As a learner, I want the lab to turn to landscape by itself, so that I get a bigger bench.
- US-2: As a learner, I want the items beside the bench and to be able to hide them, so that I can reach them
  without scrolling and get more space when I need it.
- US-3: As a learner, I want to check the steps in a popup, so that I don't lose sight of my bench.
- US-4: As a learner, I want the back button always in the header, so that I can leave at any time.

Flow:

1. I tap Practice on an experiment. The lab loads and the screen turns to landscape.
2. I read the intro popup and tap the start button.
3. I hold and drag items from the side panel to the bench.
4. I collapse the panel to see more of the bench, and open it again when I need an item.
5. I tap Steps, read the popup, close it, and carry on.
6. I finish, or tap back. The app returns to portrait.

## 4. UX/UI design and states

Existing fonts, colours, buttons and icons are kept.

### Lab screen, panel open

```text
+----------------------------------------------------------+
| ← Mini volcano  ▓▓▓░░ Step 2 of 6  1:20    [≡][⛨][↺][P]  |
+--------+-------------------------------------------------+
|   ‹    |                                                 |
| +----+ |                                                 |
| |pic | |                   3D bench                      |
| |name| |                                                 |
| +----+ |                                                 |
| +----+ |                                                 |
| |pic | |                                          (bulb) |
+--------+-------------------------------------------------+
```

### Lab screen, panel collapsed

```text
+----------------------------------------------------------+
| ← Mini volcano  ▓▓▓░░ Step 2 of 6  1:20    [≡][⛨][↺][P]  |
+--+-------------------------------------------------------+
|› |                                                       |
|  |                      3D bench                         |
|  |                                                (bulb) |
+--+-------------------------------------------------------+
```

There are no camera buttons (Front, Top, Reset): the bench keeps its default view.

### Header (fixed, 44 pt high)

- Back button, icon only, read out as "Exit". Goes to the previous screen (Home, the experiment, Practice or Achievements).
- Experiment name (one line, cut with "…"), progress bar, "Step {n} of {total}", timer.
- Icon buttons: Steps, Safety, Start over, Coach on/off. Each is 44 x 44 pt and keeps its current name for
  screen readers.
- What if run: the What if banner replaces the timer; Stop replaces Start over and Coach.
- If width is short, the estimated time goes first, then the progress bar. Buttons never shrink or scroll.

### Side panel (left of the bench)

- Open: 88 pt wide, 1 column, no visible title, scrolls vertically by itself. 168 pt while it shows an item's actions.
- Collapsed: a 44 pt strip with an open button. The buttons read "Hide items" / "Show items".
- Tile: 72 x 72 pt (before: 104 x about 108), picture 32 pt (before: 56), name in 12 pt on up to 2 lines, thin
  border, 4 pt padding. "On the bench" becomes a small ✓ badge, still read out in full.

### Item actions

With the 3D bench and no screen reader:

- Tapping a shelf item shows nothing; items are used by hold and drag.
- Tapping a container that has something in it shows one small "Empty and rinse" button over the bench. It goes
  away after use, on a tap elsewhere, or when a drag starts. Tapping anything else on the bench shows nothing.
- No amount step after a drag: drag again to add more; liquids still pour while held over a container.
- Not shown for now: item description, "Look closer", and the tap versions of place, add, stir and put back.

With a screen reader on, or 3D unavailable:

- Full actions as today, inside the side panel in place of the items. Closing returns to the items. If the panel
  was collapsed, it opens for the actions and collapses again after.

### Messages and Pin

- One light bulb button at the bottom right of the bench. Nothing is written over the bench until it is tapped; a dot
  marks a message not read yet.
- Tapping it opens the "Suggestion" popup: Pin's last lines with "Help me" for more; with nothing new, Pin gives a
  hint right away. With Pin off, it shows the last feedback or the hint. A screen reader reads messages as they come.
- Short notices (welcome back, offline, "Stuck?") show as text at the bottom left.

### Steps popup (Safety uses the same one)

```text
        +--------------------------------+
        | Steps                        ✕ |
        | ✓ 1. ... (done)                |
        |   2. ...                       |
        |   3. ...                       |
        | (problem count, as today)      |
        +--------------------------------+
```

- Centred, at most 420 pt wide and 80% of the screen height; long lists scroll inside. The dimmed bench stays
  visible around it.
- Closes with ✕, a tap outside, or Android back.

### Cards (intro, guess, Start again?, What happened?, end of lab)

- Shown in the same centred popup style, but they close only with their own buttons, as today.

### States

- Loading, error, not found, "Coming soon": portrait, as today. Landscape starts once a lab has loaded.
- 3D loading: "Loading 3D" text in the bench area; the panel is already usable.
- 3D unavailable: the 2D bench list fills the bench area and scrolls there.
- Offline: the existing offline message, at the bottom left of the bench.

### Accessibility

- Every button is at least 44 x 44 pt.
- Popups take screen reader focus and return it on close.
- With Reduce Motion on, the panel and popups appear without animation.
- Content stays clear of the notch and home bar in both landscape directions.

## 5. Functional requirements and business rules

- FR-1: Opening a lab locks the screen to landscape, either way up, even with the phone's rotation lock on.
- FR-2: Leaving the lab by any route returns the app to portrait.
- FR-3: The shelf is a side panel that the learner can collapse and open; the bench takes the freed width.
- FR-4: Steps and Safety open as a centred popup over the bench.
- FR-5: The back button is in the fixed header in every phase of the lab.
- FR-6: Hold-to-drag gives the same results as today, in both panel states.
- FR-7: Tapping a filled container offers only "Empty and rinse".
- FR-8: With a screen reader on or 3D unavailable, the full item actions are available in the side panel.
- BR-1: The panel starts open at each visit; its state is kept until the learner leaves the lab.
- BR-2: The bottom tab bar is hidden in the lab and returns on exit.
- BR-3: The page itself never scrolls; only the panel, popups and 2D list do.
- BR-4: Collapsing, opening or turning the phone never changes the bench, timer, mistakes or saved progress.
- BR-5: The timer keeps running while Steps or Safety is open, as today.
- BR-6: Dropping a bench item on the panel or on the collapsed strip puts it back on the shelf.
- BR-7: Every seeded experiment can be finished by dragging alone.

## 6. API contracts and dependencies

No new or changed endpoints, and no change to the messages between the app and the 3D bench.

Dependencies:

- The app is set to portrait only today; per-screen orientation is a native change, so it needs a new app build.
- The 3D bench page must redraw correctly when its size changes.
- New interface text in EN, FR and VI: "Show items", "Hide items", "Suggestion".
- The hint and intro texts say "tap" today: reword them to "hold and drag" in EN, FR and VI, and keep the tap
  wording for screen reader and no-3D users.

## 7. Edge cases and non-functional requirements

- E-1: Small phone (667 x 375 pt) -> header buttons all visible, bench at least 480 pt wide with the panel open.
- E-2: Phone turned from one landscape side to the other mid-drag -> the drag is cancelled, the bench is unchanged.
- E-3: Android back -> closes an open Steps or Safety popup first; otherwise leaves the lab.
- E-4: App sent to the background and reopened in the lab -> still landscape, same bench.
- E-5: Turning to landscape fails -> the lab still opens and can be finished, with the same layout fitted to the
  available width.
- E-6: Large system text -> tile names are cut after 2 lines, popups scroll, header buttons stay visible.
- NFR-1: The panel opens or collapses in at most 250 ms, without reloading the 3D bench.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1): GIVEN a portrait phone WHEN a lab finishes loading THEN the screen is in landscape.
- AC-2 (US-1, FR-2, BR-2): GIVEN a lab in landscape WHEN I leave by back, Android back or an end-card button THEN
  the next screen is in portrait with the tab bar shown.
- AC-3 (US-2, FR-3): GIVEN the panel is open WHEN I tap "Hide items" THEN it becomes a 44 pt strip, the bench widens
  and the 3D bench does not reload.
- AC-4 (US-2, FR-3): GIVEN the panel is collapsed WHEN I tap "Show items" THEN every shelf item is listed again.
- AC-5 (US-2, FR-6): GIVEN the panel is open WHEN I hold and drag an item to the bench THEN it is placed or added
  as today.
- AC-6 (US-2, BR-6): GIVEN the panel is collapsed WHEN I drop a bench item on the strip THEN it returns to the shelf.
- AC-7 (US-3, FR-4): GIVEN I am playing WHEN I tap Steps THEN a popup of at most 420 pt and 80% height shows the
  steps with their ticks, with the bench visible around it.
- AC-8 (US-3, E-3): GIVEN the Steps popup is open WHEN I tap ✕, tap outside or press Android back THEN it closes and
  I am still in the lab.
- AC-9 (US-4, FR-5): GIVEN any phase of the lab WHEN I tap the header's back button THEN I am on the screen I
  opened the lab from and my progress is saved.
- AC-10 (US-2, BR-4): GIVEN items on the bench WHEN I collapse the panel or turn the phone over THEN the bench, step
  count and mistakes are unchanged.
- AC-11 (US-1, BR-3, E-1): GIVEN a 667 x 375 pt screen WHEN the lab is open THEN all header buttons are visible and
  the page does not scroll.
- AC-12 (US-2, FR-7): GIVEN a container with a wrong mix WHEN I tap it and then "Empty and rinse" THEN it is empty
  and I can try again without starting over.
- AC-13 (US-2, FR-7): GIVEN 3D is working and no screen reader is on WHEN I tap a shelf item THEN nothing opens.
- AC-14 (US-2, FR-8): GIVEN a screen reader is on or 3D is unavailable WHEN I open an item THEN its full actions
  appear in the side panel, and the experiment can be finished.
- AC-15 (US-2, BR-7): GIVEN each seeded experiment WHEN I use only dragging THEN I can finish it.

Success metric: none defined.

## 9. Test plan

Data: the seeded experiments (mini volcano, red cabbage, elephant toothpaste, rainbow milk) and existing lab fixtures.

- T-1 (AC-6, AC-10): unit · bench with a placed item; drop on the strip, collapse the panel -> item back on the
  shelf; otherwise bench, steps and mistakes unchanged.
- T-2 (AC-1, AC-2, E-5): UI automated · mini volcano loads, then exit by each route -> landscape asked once, portrait
  restored each time; if the turn is refused, the lab still shows.
- T-3 (AC-3, AC-4): UI automated · collapse and open -> strip, then all items; the bench is not mounted again.
- T-4 (AC-5): UI automated · existing drag cases -> still pass with the new layout.
- T-5 (AC-7, AC-8): UI automated · one step done, open Steps -> tick shown; closes in all three ways.
- T-6 (AC-9): UI automated · back in intro, playing and end phases -> Practice opens, progress saved.
- T-7 (AC-1, AC-2, AC-11, E-1, E-2, E-4, E-6): UI manual · one iPhone and one Android phone, plus a 667 x 375 pt
  simulator, in EN, FR and VI -> as described.
- T-8 (NFR-1): UI manual · screen recording of the panel -> at most 250 ms, no 3D reload.
- T-9 (AC-12, AC-13): UI automated · tap a shelf item, then a wrongly filled container -> nothing; then only
  "Empty and rinse", which empties it.
- T-10 (AC-14): UI automated · existing tap cases, with a screen reader on and with 3D failed -> still pass.
- T-11 (AC-15): unit · the 4 seeded experiments, drag actions only -> each one is finished.

## Open questions

None.

## Decisions

- Q: Should the lab stay locked in landscape? · A: Locked, both landscape directions · Impact: 4, 5
- Q: Which side is the items panel on? · A: Left · Impact: 4
- Q: How does Pin appear? · A: Bubble on the bench, with "Help me" · Impact: 4
- Q: What does tapping an item show? · A: Nothing for now, except "Empty and rinse" on a filled container; full
  actions stay for screen reader and no-3D users · Impact: 4, 5, 6, 8, 9
- Default: landscape starts when the lab has loaded, intro included, so the screen turns only once.
- Default: What if runs use the same layout.
- Default: Safety and the lab cards use the same popup style as Steps.
- Default: header tools are icons only, to fit small phones.
- Default: the tab bar is hidden in the lab.
- Default: the panel starts open and is not remembered between visits.
- Change (2026-12-26): the camera buttons (Front, Top, Reset) are removed from the mobile lab · Impact: 4
- Change (2026-12-26): Pin's bubble and "Help me" become a light bulb that opens a popup · Impact: 4, 6
- Change (2026-12-26): the items panel has one column instead of two, without its title · Impact: 4, 6
