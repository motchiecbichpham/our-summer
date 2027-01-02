# Feature spec: Experiment practice (the virtual lab)

Status: **draft 2026-11-22; built 2026-11-23** with the proposed answer to decisions 2–9 (see "Decisions to take"). **The substances and tools for each experiment will be provided later**: the mini volcano's lab is still the provisional example below. The details the draft left open are under "Built: rule details".

Builds on:
- [Experiment detail spec](experiment-detail.md): **Try it in the lab →**, the sign-in gate, safety notes, and the `/chemistry-lab/:slug/practice` placeholder that this spec replaces.
- [Case simulation spec](practice-simulation.md): the focus page, the timer, "students can do it wrong", errors and warnings, intro, finishing, Practice again, exit and coming back, the DOM mirror. This spec reuses them and only lists what is different.
- [Practice tab spec](practice.md): progress states (`in_progress`, `finished`) and the Practice page, which now lists experiments too.
- [Experiment data model](../data-model/experiment.md): `material` (`ingredient` / `equipment`), `experiment_material`, `experiment_step`.
- First content: [Experiment 1: Mini volcano](../experiments/001-mini-volcano.md).

## Goal

A student presses **Try it in the lab →** and lands at a virtual lab bench. They do the experiment with the substances and tools they are given, and see the reaction happen:
- the bench has a **shelf** of substances (baking soda, vinegar…) and tools (bottle, spoon, dropper, tray…), each with a tooltip that explains it
- some items on the shelf may **not be needed** (for example salt next to the baking soda), so the student has to read and choose
- they add substances in **real amounts** (spoonfuls, drops, pours), in the order they choose
- they are free to do it wrong: a wrong substance, amount or order turns the container **red** with an error, and they fix it by **emptying and rinsing** it, as in a real kitchen
- unsafe moves (pouring with no tray under the bottle) are refused with a warning that teaches the safety rule
- the steps are listed beside the bench and tick themselves off as they are done
- when the right mix is in the container, the **reaction plays** (foam rises and spills, colour changes…), then a card explains what happened and why
- a timer counts the time spent, with the same rules as the case simulation

When the reaction succeeds with nothing red, the experiment is **Finished** in Practice.

## Out of scope

- **The list of substances and tools per experiment.** Provided later (see "Substances and tools (to be provided)"). The mini volcano rows below are provisional.
- **Real chemistry simulation.** Reactions are rules written per experiment (which inputs, in which amounts, give which effect), not a chemistry engine.
- **Heat, fire, sharp tools and anything an adult must do.** The virtual lab only offers what a child can do safely at home. Experiments with `needs_adult` may still have a virtual lab, but the dangerous step is shown as "An adult does this" and played automatically.
- **Pin's words from the language model in the lab.** Pin is in the lab (see "Pin, the coach, in the lab"), but speaks only its templates there; the server rewording (`POST /api/practice/:slug/coach`) is for case missions.
- **A quiz** after the reaction. The "What happened?" card only explains. Questions can come later.
- **Teacher views, leaderboards, history of attempts** (only the current attempt and the best time are kept, as for cases).
- **Real 3D model files** (`.glb`) and **sound effects.**

## Routing and entry

| From | Action | Result |
| ---- | ------ | ------ |
| Experiment detail, signed in | **Try it in the lab →** / **Continue in the lab →** | `/chemistry-lab/:slug/practice` |
| Experiment detail or Practice card, finished | **Try it again** | `/chemistry-lab/:slug/practice?again=1`: the "Start again?" screen, as for cases |
| Practice card, in progress | **Continue →** | Same page, with the saved bench and time |
| Lab bar | **Steps** (small screens) | Opens the steps panel in a dialog |
| Signed out, any of the above | | Sign-in gate, unchanged |

- Opening the page calls `POST /api/lab-practice/:slug/start`, which creates or touches the progress row (see "API").
- An experiment without a lab (no `goal` rows, see "Data model") keeps the "Coming soon" placeholder, so experiments can be published before their lab is ready. The detail page CTA stays, and leads there.
- `document.title` is "<experiment name> · Lab · Our Summer".

## Page layout

A **focus page**, like the case simulation: the global nav side bar is hidden, the header stays.

### Desktop (1024px and wider)

```text
┌ header (fixed) ──────────────────────────────────────────────────────────────────────┐
├ lab bar ─────────────────────────────────────────────────────────────────────────────┤
│ ← Exit   Mini volcano   Step 2 of 3 ▓▓▓▓▓▓░░░   ⏱ 04:12 / ~15 min   [⚠ Safety]        │
├ bench ────────────────────────────────────────────────────────┬ steps (320px) ───────┤
│ ┌ shelf ────────────────────────────────────────────────────┐ │ AIM FOR THIS         │
│ │ [Baking soda] [Salt] [Vinegar] [Colouring] [Dish soap]    │ │ ┌ cover 16:9 ──────┐ │
│ │ [Tablespoon] [Dropper] [Tray] [Bottle] [Cup]              │ │ └──────────────────┘ │
│ └───────────────────────────────────────────────────────────┘ │                      │
│          ┌ table (3D) ──────────────────────────┐             │ STEPS                │
│          │        ┌ tray ─────────────┐          │             │ ✓ 1 Put 2–3 tbsp of  │
│          │        │   ▯ bottle (red)  │          │             │     baking soda…     │
│          │        └───────────────────┘          │             │ ○ 2 Add a few drops… │
│          └───────────────────────────────────────┘             │ ○ 3 Slowly pour in…  │
│  [Front][Top][Reset]                                           │                      │
│ ┌ feedback ────────────────────────────────────────────────┐  │ IN THE BOTTLE        │
│ │ ✕ That's salt, not baking soda. Empty and rinse the       │  │ Baking soda · 2 tbsp │
│ │   bottle, then try again.                                │  │ Salt · 1 tbsp  ✕     │
│ └──────────────────────────────────────────────────────────┘  │                      │
└───────────────────────────────────────────────────────────────┴──────────────────────┘
```

- **Shelf:** every item given for this experiment, substances first, then tools, in `position` order. Tiles show the item's 3D thumbnail (or its kind swatch), name, and kind mark (● ingredient, ■ equipment).
- **Table:** a 3D table top seen from a three-quarter angle. It starts empty unless the experiment's `start` rows place something on it.
- **Steps column:** the cover image as "Aim for this", the steps with a tick when done, and **In the …**: the contents of the selected container, with amounts and a ✕ on wrong lines.
- **⚠ Safety** opens the experiment's safety notes in a dialog. It is in the `ghost` style, at the right end of the lab bar.

### Smaller screens

Same breakpoints as the case simulation:
- **1024px down to 640px:** the steps column becomes a **Steps** button in the lab bar (dialog). Shelf and table take the full width.
- **Under 640px:** the table fills the screen under the lab bar, the shelf is a horizontal strip under it, and the feedback sits above the shelf. The lab bar shortens to "← · 2/3 · ⏱ 04:12 · ☰ · ⚠".
- Nothing scrolls sideways at any width.

## Items: substances and tools

Every item on the bench is a `material` (see "Data model"). For the lab, each one also has a **lab role**:

| Lab role | What it is | Examples | What you can do with it |
| -------- | ---------- | -------- | ----------------------- |
| `substance` | Something that goes into a container and may react | baking soda, vinegar, dish soap, food colouring, salt | Add it to a container, with its measure |
| `container` | Something that holds substances and where reactions happen | bottle, cup, bowl, jar | Put it on the table or the tray, receive substances, stir, empty and rinse |
| `measure` | A tool that measures a substance out | tablespoon, teaspoon, dropper, measuring cup | Needed to add the substances that name it |
| `surface` | Something a container stands on | tray, plate, sink | Put it on the table; containers go on it |
| `stirrer` | A tool that mixes | spoon, stick | Stir a container |

A tool can have more than one role (a tablespoon measures and stirs).

### How each substance is measured

Each substance has a **unit**, and optionally the **measure** it needs. Amounts are whole numbers of units, so they can be counted, shown and checked.

| Unit | Shown as (EN) | Added by | Needs |
| ---- | ------------- | -------- | ----- |
| `tbsp` | "{n} tablespoons" | one scoop per action | a tablespoon (`measure`) |
| `tsp` | "{n} teaspoons" | one scoop per action | a teaspoon |
| `drop` | "{n} drops" | one drop per action | a dropper, or nothing if the bottle drips (food colouring) |
| `squirt` | "a little" (1–2), "a lot" (3+) | one squeeze per action | nothing (dish soap bottle) |
| `splash` | "a little" (1–2), "some" (3–5), "a lot" (6+) | pouring: one unit every 0.6 s while held | nothing, or a measuring cup when the amount matters |
| `piece` | "{n}" | one per action | nothing (a tablet, an ice cube) |

- The unit labels are interface text (`labUnit.<unit>_one` / `_other`), so "2 tablespoons" is "2 cuillères à soupe" and "2 thìa".
- `experiment_material.amount` (the free text on the detail page, "2–3 tablespoons") stays as it is. The lab's checks use the numbers in the goal rows instead.

## Actions

The `action` value is used in the bench state and the goal. Labels are interface text (`labAction.<value>`).

| Group | `action` | EN | FR | VI | Means | Target | Undone by |
| ----- | -------- | -- | -- | -- | ----- | ------ | --------- |
| Place | `place` | Put down | Poser | Đặt xuống | Put a container or surface on the table, or a container on a surface | Table spot or surface | `put_back` |
| Place | `put_back` | Put back | Ranger | Cất lại | Put an item back on the shelf. A container must be empty | – | |
| Add | `scoop` | Scoop in | Ajouter à la cuillère | Xúc vào | Add one spoonful of a powder with a measure | Container | `empty` |
| Add | `pour` | Pour | Verser | Đổ | Pour a liquid; hold to pour more | Container | `empty` |
| Add | `drip` | Add a drop | Ajouter une goutte | Nhỏ một giọt | Add one drop | Container | `empty` |
| Add | `squeeze` | Squeeze | Presser | Bóp | Squeeze one squirt of a gel or thick liquid | Container | `empty` |
| Add | `drop_in` | Drop in | Mettre dedans | Thả vào | Put one piece in | Container | `empty` |
| Mix | `stir` | Stir | Remuer | Khuấy | Stir a container with a stirrer | Container | – |
| Clean | `empty` | Empty and rinse | Vider et rincer | Đổ đi và rửa | Pour everything out, rinse, and put the container back where it was | Container | |
| Look | `look` | Look closer | Regarder de près | Nhìn gần | Fly the camera to a container to watch it | Container | |

- **The substance chooses the add action:** a `tbsp` powder is scooped, a `splash` liquid poured, a `drop` substance dripped, and so on. The student never picks the action from a list of five: they drag the substance to the container, and the right action happens.
- **`empty` is how students fix mistakes.** A reaction can't be undone in real life, so there is no "take the salt back out": the container is emptied and rinsed, and the student adds again. It removes every substance in that container, right or wrong.
- **Stirring** is only required where a goal row asks for it (crystals, mixtures). Elsewhere it is allowed and changes nothing.
- **Not offered, ever:** tasting, smelling up close, touching the mixture, heating. The safety notes cover them in words.

### How the student does an action

Two ways, which always give the same result, as in the case simulation.

**1. Directly on the bench (pointer and touch)**

| Actions | Gesture |
| ------- | ------- |
| `place` | Drag a container or surface from the shelf onto the table or the tray. Possible spots glow while dragging |
| `put_back` | Drag the item back onto the shelf, or click it and choose **Put back** |
| `scoop`, `drip`, `squeeze`, `drop_in` | Drag the substance onto a container: **one unit is added**. Each further click on the container while the substance is "in hand" adds one more. Esc or a click on empty space puts the substance down |
| `pour` | Drag the liquid onto a container and **hold**: one unit every 0.6 s, with a filling ring and the live amount ("some"). Letting go stops |
| `stir` | Drag a stirrer onto a container, or click the container and choose **Stir**. A short stirring animation plays |
| `empty` | Click the container and choose **Empty and rinse** |
| `look` | Double-click a container, or choose **Look closer** |

- **"In hand":** after the first unit, the substance stays in hand (shown by a small label at the pointer: "Baking soda · tablespoon") so adding 3 spoonfuls is three clicks, not three drags.
- **A needed measure must be on the table** (or the shelf; it is picked up with the substance). Without it, the action is refused with a warning (see "Warnings and errors").

**2. Through the action menu (keyboard and screen readers)**

- Clicking any item, or focusing it and pressing Enter, opens a menu with the actions possible right now. For a substance: **Add to…**, which switches to "pick a container" (targets glow, Tab moves, Enter confirms, Esc cancels).
- After picking the container, a small **amount stepper** stays open: **Add one more** (Enter), **Done** (Esc). `pour` adds one unit per Enter.
- The 3D bench has a hidden **DOM mirror**, as the case board: one focusable button per item and per spot, with its name, place and contents as its label.

## Warnings and errors

Same two kinds as the case simulation, with the same colours, callouts, red outline and ✕ badge, and the same "Fixed!" message.

| Kind | When | What happens | Message (examples) | Counts as a mistake |
| ---- | ---- | ------------ | ------------------ | ------------------- |
| **Error** | The action worked, but the mix is not the goal: a substance that isn't needed, too much of something, or a substance added before an earlier step was done | **Applied.** The container turns red (outline, ✕ in the contents list) and may react wrongly (a weak fizz, the wrong colour). It stays red until **Empty and rinse** | ✕ "That's salt, not baking soda. Empty and rinse the bottle, then try again." ✕ "That's too much dish soap. Empty and rinse the cup." ✕ "The vinegar went in before the soap and colour. Empty and rinse, and follow the steps in order." | Yes, one per wrong action |
| **Warning** | The action can't or shouldn't be done: no measure for a powder, the container is full, a container that should be on the tray isn't, putting back a container that isn't empty | **Not applied.** The item and target flash red for 1 s | ⚠ "You need the tablespoon to measure the baking soda." ⚠ "Put the bottle on the tray first: the foam will spill over." ⚠ "The bottle is full." ⚠ "Empty the bottle before you put it back." | No |

- **"Too little" is not an error while the student is still adding.** It only matters when the next step starts: adding vinegar to 1 tablespoon of baking soda when the goal is 2–3 is an error ("There wasn't enough baking soda…"). The step's tick also waits for the minimum.
- **Safety warnings come from the experiment.** The built-in rules are the ones above. "Put it on the tray first" applies only when the experiment has a `surface` in its goal (see "Data model"): every add into a container that should stand on it is refused until it does.
- **The red stays** for every wrong container, and the steps column counts them: "1 problem", "No problems".
- **Errors are only shown for what the student did.** `start` items are never red.
- After **3 errors**, the **Steps** panel (or button on small screens) pulses once with "Stuck? Follow the steps one by one." It stops once the student fixes everything. With Pin on, Pin says it instead (rule `stuck_errors`), as the case coach replaces the Guide pulse.
- With Pin on, the latest warning, error or "Fixed!" shows in Pin's bubble. With Pin off, the feedback box shows it (`role="status"`), as in the case simulation.

## Reactions

A reaction is a visible effect in a container, triggered by what is in it. Each experiment lists its own reactions (see "Data model"); the engine only knows the effects.

| `effect` | What the student sees (3D) |
| -------- | -------------------------- |
| `bubbles` | Bubbles rise in the liquid |
| `foam` | Foam grows from the top of the container; at full strength it spills over onto the tray |
| `colour` | The mix takes a colour (from a colour substance, or a colour change) |
| `fizz` | A burst of small bubbles, then a thin stream |
| `crystals` | Crystals grow slowly on the sides |
| `layers` | Liquids stay in separate layers |

- **When it fires:** after each add or stir, the container's contents are checked against the experiment's reactions. A reaction fires when all its inputs are present, at its own minimum amounts.
- **Strength:** `weak` when an input is under its goal minimum, `full` otherwise. A weak reaction plays smaller (a little fizz instead of foam over the top). Only a `full` goal reaction finishes the experiment.
- **Colours:** a `colour` input tints whatever effect plays (red foam). The tint comes from the substance's `lab_colour` token name (see "Data model"), never from raw hex.
- **Reactions use up their inputs:** once a gas reaction (`bubbles`, `foam`, `fizz`) has played, adding more of the same input plays it again weaker (for example a little more fizz). Stirring never makes it weaker, and a result that stays (crystals, a floating egg) is never made smaller. The student starts fresh with **Empty and rinse**.
- Effects animate for 2–5 s and leave their result: full bubbles keep rising. With reduced motion, the final state is shown at once (the foam is already over the top).
- **Showing the result:** a full reaction flies the camera close to the containers, all of them, so cups can be compared; a plate or paper is seen from above. The whole table comes back when the learner picks something up or uses Reset. A line over the bench says what happened until the next move (web and mobile).

## Steps and progress

- **The steps column** lists `experiment_step` in order. Each goal row belongs to a step (`step_position`). A step is ticked when all its goal rows are satisfied on the bench, with no error in the container.
- **Lab bar progress:** "Step 2 of 3", the number of ticked steps, as a `progressbar`.
- **Order:** a goal row of step N added while a step before N isn't ticked is an error ("before an earlier step was done"), because it changes the result in real life (vinegar before soap gives little foam). Rows of the same step can be done in any order (colouring and soap).
- The steps are shown openly: they are the same as on the detail page. The challenge is choosing the right items, amounts and order, and seeing why.

## Intro

The first time a student opens the lab (an empty bench and 0 seconds), a short intro card covers the bench:
- the experiment's name and `short_description`
- "Do the experiment with the things on the shelf. Drag a substance onto a container to add it. Some things on the shelf aren't needed. If a container turns red, empty and rinse it, and try again."
- the safety notes, as on the detail page
- **Let's start →**

The timer starts when they press it.

## Finishing

The experiment is done when **the goal reaction plays at full strength, every goal row is satisfied, and nothing is red**. Checked after each action, on the client for the interface and on the server for the record, as for cases.

1. The action is saved with the remaining seconds. The server checks the bench, sets the experiment to `finished` and stops the timer.
2. The reaction plays fully (the foam rises and spills over the tray).
3. A **"What happened?"** card slides over the steps column (a dialog on small screens): the experiment's `phenomenon`, and **Next**.
4. The **completion dialog** opens:
   - "Experiment done!"
   - "You did it in 6:40." and "Mistakes: 1" (or "No mistakes!")
   - when it is not the first attempt: "Your best: 5:10"
   - "**Now try it for real.**" with the safety notes again
   - **Back to Practice** (`pop`), **Try it again** (`ghost`), "← Back to the experiment"

Reloading a finished lab shows the finished bench, the stopped time and the completion dialog. On the detail page, the answer is now open (see the detail spec).

## Timer, Practice again, exit and coming back

Exactly as the [case simulation](practice-simulation.md):
- **Timer:** counts while the page is visible and focused, idle time included; pauses otherwise; the server holds `active_seconds` and caps each tick by the wall-clock time. The client reuses `activeTimer.ts` and `useActiveTimer` unchanged.
- **Practice again:** "Start again?" screen ("Your bench will go back to the start and the timer will start from 0. Your best time is kept."), **Start again** and **Not now**. The experiment stays `finished`.
- **← Exit** and browser Back save; Exit goes to `/chemistry-lab`, as does the main button once the lab is done. Coming back from any device restores the bench (red containers included), the time and the mistakes, with the "Welcome back" toast. Signing out saves first (`beforeSignOut`). A `401` keeps the unsaved state and goes to sign-in.
- **Two tabs:** `bench_version` works like `board_version`.

## The bench state

The bench is a list of **facts**, like the case board, so the server check stays a comparison of lists.

```json
[
  { "action": "place", "subject": { "item": "tray", "instance": 1 }, "target": { "spot": "table-centre" } },
  { "action": "place", "subject": { "item": "bottle-or-cup", "instance": 1 }, "target": { "item": "tray", "instance": 1 } },
  { "action": "add", "subject": { "item": "baking-soda" }, "target": { "item": "bottle-or-cup", "instance": 1 }, "units": 2, "seq": 1 },
  { "action": "add", "subject": { "item": "salt" }, "target": { "item": "bottle-or-cup", "instance": 1 }, "units": 1, "seq": 2 },
  { "action": "stir", "target": { "item": "bottle-or-cup", "instance": 1 }, "seq": 3 }
]
```

- **`place`** facts say where each item stands. `put_back` removes them.
- **All add actions** (`scoop`, `pour`, `drip`, `squeeze`, `drop_in`) leave one **`add`** fact per substance and container, with the total `units`. Adding more of the same substance raises `units`; `seq` is the order of the *first* add, which is what the order check reads.
- **`stir`** leaves a fact with its `seq`.
- **`empty`** removes every `add` and `stir` fact of that container.
- **Reactions are not stored.** They are worked out from the facts each time, so the client and the server always agree.
- **Error facts:** an `add` that matches no goal row, has more units than the goal's maximum, or came (by `seq`) before an earlier step was complete. Units under the minimum are an error only once a later step's fact exists.
- **Done:** every goal fact is satisfied (`units` within its range), the goal reaction is `full`, and no fact is an error.
- The rules live in one pure module on the client, `labBench.ts`. The server needs the error and done checks only, in `server/src/lab/check.ts`. Both are tested against the same fixtures.

## Substances and tools (to be provided)

The items, their properties and each experiment's goal will be provided later. To add an experiment's lab, fill in these three tables (in its doc under `docs/experiments/`), then they go into a seed.

### 1. Items (new ones only; shared across experiments)

| `slug` | Name EN / FR / VI | `kind` | Lab roles | `form` | `unit` | Needs measure | Container capacity | Colour token | Tooltip: what it is (EN / FR / VI) |
| ------ | ----------------- | ------ | --------- | ------ | ------ | ------------- | ------------------ | ------------ | ---------------------------------- |
| *to be provided* | | | | | | | | | |

### 2. On the shelf for this experiment

| Position | `slug` | Needed or not | How many | Starts on |
| -------- | ------ | ------------- | -------- | --------- |
| *to be provided* | | `needed` / `extra` | | shelf / table |

### 3. Goal and reactions

| Step | Goal | Subject | Target | Units (min–max) |
| ---- | ---- | ------- | ------ | --------------- |
| *to be provided* | `place` / `add` / `stir` | | | |

| Reaction | Inputs (min units each) | Effect | Goal? |
| -------- | ----------------------- | ------ | ----- |
| *to be provided* | | | |

### Provisional example: mini volcano

**To be replaced** by the provided list. Shown here so the spec has a concrete case to test against.

Items (the 5 existing materials, plus):

| `slug` | Name EN | `kind` | Lab roles | `form` | `unit` | Needs measure | Notes |
| ------ | ------- | ------ | --------- | ------ | ------ | ------------- | ----- |
| `bottle-or-cup` | Bottle or cup | equipment | container | – | – | – | capacity 20 units |
| `baking-soda` | Baking soda | ingredient | substance | powder | `tbsp` | `tablespoon` | |
| `food-colouring` | Food colouring | ingredient | substance | liquid | `drop` | – | colour token `--color-3d-lava` |
| `dish-soap` | Dish soap | ingredient | substance | gel | `squirt` | – | |
| `vinegar` | Vinegar | ingredient | substance | liquid | `splash` | – | |
| `tablespoon` | Tablespoon | equipment | measure, stirrer | – | – | – | new |
| `tray` | Tray | equipment | surface | – | – | – | new |
| `salt` | Salt | ingredient | substance | powder | `tbsp` | `tablespoon` | new, an `extra` |

Goal:

| Step | Goal | Subject | Target | Units |
| ---- | ---- | ------- | ------ | ----- |
| 1 | `place` | tray | table | – |
| 1 | `place` | bottle-or-cup | tray | – |
| 1 | `add` | baking-soda | bottle-or-cup | 2–3 |
| 2 | `add` | food-colouring | bottle-or-cup | 1–5 |
| 2 | `add` | dish-soap | bottle-or-cup | 1–2 |
| 3 | `add` | vinegar | bottle-or-cup | 3–10 |

Reactions:

| Reaction | Inputs | Effect | Goal? |
| -------- | ------ | ------ | ----- |
| Gas | baking-soda 2, vinegar 3 | `bubbles` | no |
| Foam lava | baking-soda 2, vinegar 3, dish-soap 1 | `foam` (tinted by food colouring) | **yes** |

The tray and the bottle on it aren't steps of the recipe on the detail page, but they come from its first safety note. They are part of step 1 here. Whether to add a step "Put the bottle on a tray" to the recipe is a decision below.

## Pin, the coach, in the lab

The same Pin as in case missions ([coach spec](practice-coach.md)), so both practices feel the same: same corner (bottom right, over the steps column; the column keeps room to scroll above it), same figure, bubble, **Help me** button and **?** key, **–** to hide, and the same **🤖 Coach** toggle in the lab bar (the student's one `coach_enabled` setting). The quiet rules are shared code (`CoachGate` in `coach.ts`): gaps, per-rule gap, caps, no speaking during a drag, idle hints at 90 s and 180 s.

What reads the bench is the lab's own (`LabCoachBrain`, `labCoach.ts`):

| Rule | When | Says |
| ---- | ---- | ---- |
| `asked` | **Help me** or **?** | If a container has something wrong: how to fix it. Otherwise a hint about the first goal row not done (about the item in hand or last touched, if one is missing), in step order. Asking again about the same row climbs a level: 1 points to the step, 2 names the item, 3 gives the full move (where it goes, the amount) |
| `first_mistake` | The first error of the attempt | "Mistakes are normal in a lab!" |
| `repeat_mistake` | The same error (kind, item, container) a second time | Check the order and the amount |
| `stuck_errors` | Every 3 errors | A level-1 hint; from the second time, points to the steps list |
| `wrong_order` | The same warning 3 times in a row | Do what the note says first |
| `idle` | No action for 90 s, then 180 s | Hints at level 1, then 2 |
| `milestone`, `fixed_streak` | Halfway through 4 or more steps with no problem; nothing wrong after 2 or more problems; 3 fixes in a row | The case coach's cheers |

Pin points at, and the bench highlights for 3 s, the container a hint is about. All words are templates (`coach.lab.*` and the case cheers, in `messages.ts`), chosen in `labCoachText.ts`. The session response gains `coachEnabled`.

## Data model

Following [one table per content object](../superpowers/specs/2026-11-22-content-as-objects-design.md), the lab lives in `jsonb` on its owners, not in tables of its own. The shapes are in [docs/data-model/experiment.md](../data-model/experiment.md).

Migration `server/db/migrations/017_lab_practice.sql`, safe to run twice:

| Where | What |
| ----- | ---- |
| `material.lab` | The lab properties of a material: `roles`, `form`, `unit`, `measure` (a slug), `capacity`, `colour_token`, `model`, `description` and its `translations`. Null: the material can't appear in the lab. The database checks the roles, a substance's `form` and `unit`, a container's `capacity` and the `colour_token` pattern |
| `experiment.practice` | `{ items, start, goal, reactions }`: the shelf (`material`, `needed`, `quantity`, in shelf order), the start bench (place facts), the goal rows (`step`, `action`, `subject`, `target`, `min_units`, `max_units`) and the reactions (`effect`, `is_goal`, `inputs: [{ material, min_units }]`). The database checks the four lists and `max_units ≥ min_units ≥ 1` |
| `experiment_progress` | A table, like `case_study_progress` with the simulation columns (below) |

- An item `starts_on` the table when a `start` fact places it; the API's `startsOn` is worked out from that.
- Translated text: only the tooltip's `description`, in `material.lab.translations`. Goal rows and reactions hold no text; messages are built from item names and interface strings.
- The rules the database can't check are in the content validator (`server/src/content/validate.ts`): every shelf item exists and has `lab`; each substance's measure is on the shelf and has the `measure` role; goal steps exist; `add` goes from a substance into a container, `place` onto a surface or the table; exactly one goal reaction, reachable by the goal rows; `start` only places.

### Table `experiment_progress`

| Column | Type | Required / default | Description |
| ------ | ---- | ------------------ | ----------- |
| `user_id` | → `app_user.id` | yes | Cascade delete |
| `experiment_id` | → `experiment.id` | yes | Cascade delete |
| `status` | `text`, enum | yes | `in_progress` or `finished` |
| `started_at`, `last_opened_at` | `timestamptz` | default now | |
| `finished_at` | `timestamptz` | no | Set exactly when `status = 'finished'` (check) |
| `bench` | `jsonb` | null | The current facts. Null means the start bench |
| `bench_version` | `integer`, ≥ 0 | 0 | |
| `active_seconds` | `integer`, ≥ 0 | 0 | |
| `last_tick_at` | `timestamptz` | null | For the wall-clock cap |
| `mistakes` | `integer`, ≥ 0 | 0 | |
| `attempt` | `smallint`, ≥ 1 | 1 | |
| `attempt_finished_at` | `timestamptz` | null | |
| `best_seconds` | `integer` | null | |

Primary key `(user_id, experiment_id)`. Indexes on `(user_id, last_opened_at desc)` and `experiment_id`.

### Seeds

- `server/db/seeds/018_mini-volcano-lab.sql`: the mini volcano's lab (the provisional example until the list is provided): the three new materials (`tablespoon`, `tray`, `salt`), `lab` for all eight, and `experiment.practice`, in EN, FR and VI. Safe to run twice.
- No filler lab: the tests use the mini volcano's lab. `server/src/lab/fixtures.ts` holds the same rules for the rule tests, and the integration test checks the seed still matches it.

### New tokens

`--color-3d-liquid`, `--color-3d-foam`, `--color-3d-powder`, `--color-3d-lava` (the default tint) and `--color-3d-wood` (the table), with dark values. Added for the red cabbage and rainbow milk labs: `--color-3d-cabbage`, `--color-3d-acid`, `--color-3d-base` and `--color-3d-milk`; for iodine and starch, `--color-3d-iodine-blue`. The bench reuses `--color-3d-glass`, `--color-3d-error` and `--color-3d-glow`.

## 3D

- **Bench:** `client/src/three/lab/LabBench.ts`, the lab's equivalent of `SimulationBoard`: table, spots, drag and drop, "in hand" item, pour hold, glows, red outlines and flashes, picking, camera views (Front, Top, Reset), `look` fly-to, screen positions for tooltips.
- **Items:** `client/src/three/lab/items.ts` draws every item with its Device Hub object (`material.lab.hub_device`), from the hub model, so the bench, the hub and the experiment page show one design. Containers show their contents as a level that rises with the units and takes the mix's colour.
- **Effects:** `client/src/three/lab/effects.ts`: bubbles, foam, colour, fizz, crystals, layers, swirl, scatter, float, inflate, swell, clumps, thicken and shine, sized by strength, paused off screen, skipped to their end state with reduced motion. `colour` draws nothing itself: the mix turns to the reaction's `colour_token` over 1.4 s, only at full strength, so a titration turns at its end point. For `bubbles`, `scatter`, `float`, `inflate`, `swell` and `shine` the colour is that of the thing, and the mix keeps its own. `layers` draws one band per liquid. `swirl` spreads flat arms of colour (lava, glow, base, glass) across the surface from the middle (rainbow milk).
- **Solids:** `client/src/three/lab/solids.ts` draws the solid things in a container (`BENCH_SOLIDS` in `benchTypes.ts`: eggs, raisins, chalk, copper, steel wool, ice, a thermometer…), and the effects move or recolour them: the egg rises, the balloon fills, the steel wool rusts. A new solid material needs a shape there.
- **Outside the chunk:** `client/src/three/lab/labSpots.ts` holds the spots, so tests and the page can check them without loading three.js. `labSpots.test.ts` checks every seeded `hub_device` has a hub model in the seeds, and every container and surface has an OPENING marker.
- **What the bench adds to a hub model** (from the item's lab roles and the model's OPENING marker): a container gets an inside, the mix and a see-through skin tinted red when the mix is wrong, with its mouth at the OPENING marker. A design with clear walls (parts coloured `liquid` or `glass`, the plastic cup) loses those walls and the discs over its mouth, gets an open rim, and fills from the floor, drawn fuller than it is so small amounts can be seen; an opaque one (the ceramic plate) holds the mix as a layer at the opening. A surface (the tray) holds things at its OPENING height. A hub model that fails to load is drawn as a plain jar.
- Loaded with `await import('../three')`, like the other 3D code; `createLabBench` then loads `LabBench` as its own chunk, so case pages don't download it. The page imports types with `import type`.
- **Without WebGL:** the DOM mirror becomes visible (shelf, table spots, containers with their contents), and the whole experiment works through the action menu. Reactions are described in text ("The foam rises and spills over the tray.").

## Tooltips

Each item has a tooltip on the shelf and on the table, opened on hover, focus or tap, closed with Esc, as the case device tooltips:
- name and kind mark
- **What it is** (`material.lab.description`)
- for a substance: its measure ("Measured with: tablespoon")
- for a container: its contents, with amounts, wrong lines in red with ✕
- its place ("On the shelf", "On the tray")

The tooltip never says whether an item is needed.

## Changes to other pages

- **Practice tab:** lists experiments with case studies, in the same tabs and counts, ordered by `last_opened_at`. An experiment card is the `ExperimentCard` with the status pill, time line and action, like `PracticeCard`. Its action goes to `/chemistry-lab/:slug/practice`; **Try it again** adds `?again=1`. The empty state says "Pick a case study or an experiment…" with both **Browse case studies →** and **Open the Chemistry Lab →**.
- **Experiment detail:** `learnerCount` and `myStatus` read `experiment_progress`. The answer starts open once finished.
- **Placeholder:** `LabPracticePage.tsx` (from the detail spec) shows the lab when the experiment has goal rows, and "Coming soon" otherwise.

## API

All routes are in `server/src/routes/labPractice.ts`, mounted at `/api/lab-practice`, behind `requireUser`, with `Cache-Control: no-store`. `POST` routes need `Content-Type: application/json` (`415` otherwise). Unknown, malformed or draft slug: `404` `{ "error": "Experiment not found" }`. Routes other than `start` need a progress row; otherwise `409` `{ "error": "Experiment not started" }`.

### `POST /api/lab-practice/:slug/start` and `…/finish`

As the case `start` and `finish` (one upsert each), on `experiment_progress`. `finish` is called by the server itself when a saved bench is done; the route exists for symmetry and tests.

### `GET /api/lab-practice/:slug/session?lang=en`

```json
{
  "experiment": {
    "slug": "mini-volcano", "name": "…", "shortDescription": "…", "phenomenon": "…",
    "estimatedMinutes": 15, "coverImage": { "url": "…", "alt": "…" }
  },
  "steps": [ { "position": 1, "text": "…" } ],
  "safety": [ { "position": 1, "text": "…" } ],
  "items": [
    { "slug": "baking-soda", "name": "Baking soda", "kind": "ingredient", "roles": ["substance"],
      "form": "powder", "unit": "tbsp", "measure": "tablespoon", "capacity": null,
      "colourToken": null, "model": "jar-powder", "description": "…", "quantity": 1, "startsOn": "shelf" }
  ],
  "goal": [ { "step": 1, "action": "add", "subject": "baking-soda", "target": "bottle-or-cup", "minUnits": 2, "maxUnits": 3 } ],
  "reactions": [ { "effect": "foam", "isGoal": true, "inputs": [ { "item": "baking-soda", "minUnits": 2 } ] } ],
  "progress": {
    "status": "in_progress", "attempt": 1, "bench": null, "benchVersion": 0,
    "activeSeconds": 252, "mistakes": 1, "bestSeconds": null, "attemptFinishedAt": null
  },
  "coachEnabled": true
}
```

- `items` never includes `needed`. The goal rows let a curious student work it out from the network panel; that is accepted, as for the case goal facts.
- `goal` is `[]` for an experiment without a lab; the page shows the placeholder.
- At most 5 queries (experiment with steps and safety, items, goal, reactions with inputs, progress).

### `POST /api/lab-practice/:slug/session/tick`

As the case `tick`: `{ "seconds": 15 }`, capped by the wall-clock time, returns `{ "activeSeconds", "benchVersion" }`.

### `POST /api/lab-practice/:slug/session/bench`

`{ "bench": [facts], "benchVersion": 4, "seconds": 3 }`.
- Validates the facts: known actions, items of this experiment, `units` ≥ 1 and ≤ the container's capacity, at most 100 facts. `422` otherwise.
- A stale `benchVersion` returns `409` with the current progress.
- Saves, adds the seconds (capped), and adds 1 to `mistakes` for each error fact the previous bench didn't have. The server counts mistakes itself, so a client can't add or hide them.
- When the bench is done: finishes the attempt, sets `best_seconds`, and sets `status` and `finished_at` the first time.
- Returns the new progress.

### `POST /api/lab-practice/:slug/session/restart`

As the case `restart`.

### `GET /api/practice` (changed)

Each item gains `"type": "case_study" | "experiment"`, with `caseStudy` or `experiment` (the `ExperimentSummary`) set. `counts` include both. At most 5 queries.

### Server files

| File | What it is |
| ---- | ---------- |
| `server/db/migrations/017_lab_practice.sql` | `material.lab`, `experiment.practice`, `experiment_progress` |
| `server/src/routes/labPractice.ts` | The routes above |
| `server/src/db/labPractice.ts` | `startExperiment`, `finishExperiment`, `getLabSession`, `addLabTime`, `saveBench`, `restartLab`. The detail's learner count and status are subqueries in `getPublishedExperiment` |
| `server/src/lab/check.ts` | `benchErrors`, `errorFacts`, `reactionsIn`, `isDone`, and `benchProblem` (why a bench can't be saved) |
| `server/src/lab/fixtures.ts` | The mini volcano's rules and named benches, shared by the server and client rule tests |
| `server/src/routes/labPracticeInput.ts` | The bench body's shape |
| `server/src/practice/tick.ts` | The wall-clock tick cap, moved out of the case code so both use it |
| `server/src/types/labPractice.ts`, `client/src/api/types.ts` | `LabItem`, `LabFact`, `LabGoal`, `LabReaction`, `LabSession`, `LabProgress`, and the `PracticeItem` union |

## Frontend files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/LabPracticePage.tsx` | Loads the session; the lab, or the placeholder without goal rows |
| `client/src/components/lab/practice/LabBar.tsx` | Exit, name, progress, timer, Steps (small screens), Safety, Coach toggle |
| `client/src/components/lab/practice/StepsPanel.tsx` | Aim for this, steps with ticks, container contents, problem count |
| `client/src/components/lab/practice/Shelf.tsx` | Shelf tiles |
| `client/src/components/lab/practice/ItemTooltip.tsx` | Tooltips for shelf and table |
| `client/src/components/lab/practice/LabActionMenu.tsx` | The action menu (with the item's tooltip on top), "pick a target" and the amount stepper |
| `client/src/components/lab/practice/BenchMirror.tsx` | The DOM mirror and no-WebGL fallback |
| `client/src/components/lab/practice/LabIntro.tsx`, `WhatHappenedCard.tsx`, `LabCompletionDialog.tsx` | Start, explanation, end |
| `client/src/components/lab/practice/labBench.ts` | **Pure logic**: possible actions per item, the facts each action adds or removes, warnings, error facts, reactions and their strength, step ticks, done |
| `client/src/components/lab/practice/labText.ts` | Names, amounts with units, places, and the message for each warning, error and reaction |
| `client/src/components/lab/practice/LabPractice.tsx`, `benchSync.ts` | The page's state, gestures and saves; the save queue (`BoardSync` without mistakes) |
| `client/src/components/lab/practice/LabDialog.tsx` | The Safety dialog, and Steps on small screens |
| `client/src/components/coach/labCoach.ts`, `labCoachText.ts`, `useLabCoach.ts` | Pin in the lab: the brain, its words, and the hook on the shared `useCoachCore`; `CoachCorner` is reused as is |
| `client/src/components/simulation/FeedbackBox.tsx`, `RestartScreen.tsx` (gains a `body`), `activeTimer.ts`, `useActiveTimer.ts` | Reused where they are |
| `client/src/three/lab/LabBench.ts`, `items.ts`, `effects.ts`, `client/src/three/lab/labSpots.ts` | 3D (see "3D") |
| `client/src/api/labPractice.ts` | `startLab`, `fetchLabSession`, `sendLabTick` (`keepalive`), `saveBench`, `restartLab` |

- **i18n:** every label in `messages.ts` with `en`, `fr`, `vi`: the 10 action labels, unit labels (singular and plural, and the "a little / some / a lot" words), lab roles, lab bar, steps panel, safety dialog, warning and error messages, tooltip lines, intro, "What happened?", completion dialog, restart screen, reaction descriptions for the mirror, and the Practice tab changes.
- **Styling:** tokens only, the existing `card`, `pill`, `callout`, `btn--pop` and `btn--ghost` styles. BEM classes under `lab-bar`, `shelf`, `steps-panel`, `item-tooltip`, `amount-stepper`.

## Acceptance criteria

### API

1. `GET …/session` returns the experiment, steps, safety, items (without `needed`), goal and reactions in EN, FR and VI with the English fallback. Without goal rows, `goal` is `[]`. Without a progress row `409`; signed out `401`; draft or unknown slug `404`; `lang=de` `400`.
2. `start` creates the row once and then only moves `last_opened_at`; on a finished experiment it stays `finished`.
3. `tick` follows the case rules: two 15 s ticks sent 1 s apart add at most 18 s; nothing is added on a finished attempt.
4. `bench` saves the facts and moves `benchVersion` on; a stale version returns `409`. An unknown item, an unknown action, `units` over capacity or more than 100 facts returns `422`.
5. `mistakes` goes up by one for each new error fact in the saved bench, and never otherwise.
6. A bench matching the goal with the goal reaction at full strength finishes the attempt and sets `best_seconds`. The same bench plus 1 tablespoon of salt in the bottle does not finish. A bench with 1 tablespoon of baking soda (under the minimum) and vinegar does not finish, and the vinegar is an error.
7. `restart` clears the attempt and keeps `status`, `finished_at` and `best_seconds`.
8. `GET /api/practice` returns case studies and experiments together, typed, in `last_opened_at` order, with combined counts. The experiment detail's `learnerCount` and `myStatus` follow `experiment_progress`.
9. `npm run db:migrate` and the seeds run twice without errors. A substance without `unit`, a container without `capacity`, `max_units < min_units` or a bad `colour_token` fails to insert.

### Page

10. **Try it in the lab →** on the mini volcano opens the lab with the intro card (with the safety notes), the shelf with every item and an empty table. The timer starts at 0:00 only after **Let's start →**.
11. Dragging baking soda onto the bottle without the tablespoon is refused with "You need the tablespoon…". Adding to the bottle before it is on the tray is refused with "Put the bottle on the tray first…". Neither counts as a mistake.
12. With the tablespoon, each click adds one spoonful; the contents show "Baking soda · 2 tablespoons", and step 1 ticks once the tray, the bottle and 2–3 spoonfuls are in place. Pouring vinegar by holding adds a unit every 0.6 s, and letting go stops.
13. Adding salt turns the bottle red, shows the error, counts one mistake, and ✕ marks the salt line. **Empty and rinse** removes the red, shows "Fixed!" and empties the bottle.
14. Pouring vinegar before the soap and colour plays a weak fizz, turns the bottle red with the order error, and step 3 doesn't tick.
15. Following the steps with the right amounts plays the full foam over the tray in the colouring's tint, then "What happened?" with the phenomenon, then the completion dialog with the time, mistakes and safety notes. Practice shows the experiment as **Finished**, and the detail page's answer starts open.
16. The timer, Practice again, exit, coming back on another device, two tabs and signing out behave as case simulation AC 8, 18 and 19.
17. Every action works by gesture and through the action menu and amount stepper. The whole experiment can be done by keyboard alone, and with WebGL disabled (through the mirror, with reactions described in text).
18. Tooltips show name, kind, what it is, measure or contents, and place, on hover, focus and tap; Esc closes them. No tooltip reveals whether an item is needed.
19. At 1440, 1024 and 375px the layout matches "Page layout", and nothing scrolls sideways. Both themes look right, including liquids, foam, tints and red outlines.
20. Reduced motion: no pour or stir animation, reactions shown in their end state, steady red instead of flashes, no pulse.
21. Everything works in EN, FR and VI, including units ("2 tablespoons", "2 cuillères à soupe", "2 thìa").
22. `npm test`, `npm run build` and `npm run lint` pass. three.js stays out of the main bundle. No raw hex outside `tokens.css`.

## Testing

- **Server integration:** AC 1–9, with a fake clock for the tick cap.
- **Client unit:**
  - `labBench.ts`: the add action chosen per unit, facts added and removed by each action (`empty` clears a container, `put_back` refuses a non-empty one), every warning, every error kind (extra substance, too much, too little once a later step starts, wrong order), reactions and their strength and tint, step ticks, done, and each message
  - shared fixtures run through both `labBench.ts` and `server/src/lab/check.ts`, which must agree
  - unit text in the three languages
  - **content check:** every seeded lab item has `material.lab` and a model key in `labItems.ts`; every `measure` has the `measure` role; every goal row's step exists; each lab has exactly one goal reaction, reachable by its goal rows
- **By hand in the browser:** AC 10–21.

## Built: rule details

The draft left these open; the build settled them as follows (2026-11-23).

- **A measure must be on the table.** The student puts the tablespoon down like any tool; adding a powder that needs it is refused until then ("You need the tablespoon… Put it on the table first.").
- **The table has five spots** (left, middle, right, back left, back right), one item each. A surface holds one container. Dropping onto an item that stands on a surface means onto that surface. A stirrer dropped on a container stirs it (from the shelf, it is put down at a free spot first).
- **`seq`** is the order of the first add, moved to the latest add while the amount is still under the goal minimum. So topping up an earlier step after a later one started still reads as out of order, and adding more after the minimum doesn't.
- **"Too little"** is reported on the later fact ("There wasn't enough baking soda before the vinegar went in"), as AC 6 asks; so is "out of order".
- **A reaction is weak** when an input is under the reaction's minimum **or** the container holds an error (the vinegar-before-soap fizz of AC 14). The same reaction again plays weak ("uses up its inputs").
- **Mistakes:** the server adds one for each error fact (by its key: substance and container) that the previous bench didn't have. A second spoonful of salt is not a second mistake; salt again after a rinse is.
- **Pouring** starts as soon as the liquid is over a container and adds a unit every 0.6 s; letting go anywhere stops. Through the menu, each **Add one more** pours one unit.
- **Warnings** besides the spec's: the spot is taken, only a container can stand on a surface, put the surface on the table first, take the bottle off the tray first, put the container on the table first, you need something to stir with, and substances go into a container.
- **Tap** on an item opens its menu with the tooltip at the top, so touch shows the tooltip too.
- **"Finishing"** waits 5 s for the reaction (none with reduced motion), then "What happened?", then the completion dialog.

## Decisions to take

1. **Substances and tools:** the list for the mini volcano, and the format above for later experiments. **Still to be provided**; the provisional list is built.
2. **Extra items on the shelf** (salt next to the baking soda): **built as proposed** (yes).
3. **Mistake fix:** **built as proposed** ("Empty and rinse" the whole container).
4. **Amounts:** **built as proposed** (discrete units with a goal range).
5. **Order matters:** **built as proposed** (a later step's substance too early is an error).
6. **Steps shown openly** beside the bench: **built as proposed**.
7. **The tray:** **built as proposed** (part of step 1 in the lab only; the recipe is unchanged).
8. **Practice tab:** **built as proposed** (one list).
9. **Pin, the coach, in the lab:** **built 2026-11-24**, reusing the case coach (see "Pin, the coach, in the lab").
