# Feature spec: The mission coach

Status: **built 2026-11-22**. Design of Pin, the coach: [Pin the Coach](https://claude.ai/artifact/1TTPmhngZyh9V1JQA7yn2u). Changes made while building are in this text; open questions are at the end.

Builds on:
- [Case simulation spec](practice-simulation.md): the board, the 15 actions, facts, warnings and errors, the feedback box, the timer, the **Guide** button and its nudge after 3 errors.
- [Case study data model](../data-model/case-study.md) and [translations](../data-model/translations.md): devices, `purpose`, characters, the EN fallback rule.
- [Case 1: Fresh air for exam summer](../cases/001-hanoi-study-room.md): the first case with a simulation.

## Goal

During a mission, a small **3D coach** sits in the bottom-right corner of the screen. It watches what the student does on the board and steps in at the right moment:
- it **guides** a student who is stuck (idle, going round in circles, repeating the same mistake)
- it **warns** a student who is about to make a mistake, or has just made one, before it costs them more time
- it **cheers** real progress, briefly, and otherwise stays quiet
- it moves in 3D: it looks at what the student is holding, nods, shakes its head, points at the board

**The decision to speak is made by rules on the client. An LLM (Claude) writes the words**, in the student's language and in the voice of the case's story, from facts the server gives it. Text only: no voice yet.

The coach is a helper, not an answer key: it never says more than the student needs to take the next step.

## Out of scope

> **Changed by the [hands-on spec](practice-hands-on.md)** (draft 2026-11-23): `first_mistake` and `repeat_mistake` fire on refused joins, since wrong joins are no longer applied.

- **Voice** (text-to-speech) and sound effects. The bubble is text only.
- **The student talking to the coach.** No free-text input, no chat. The student can only ask "Help me" (a button) and dismiss or hide the coach.
- **The guide page.** The coach can point to the **Guide** button, but the guide page keeps its own spec.
- **Coaching outside the mission page** (detail page, Practice tab). The lab bench has Pin too, with its own rules on the same quiet rules and voice: see [Pin, the coach, in the lab](experiment-practice.md#pin-the-coach-in-the-lab).
- **Hints and the score.** Hints change nothing in the time, mistakes or best time, and the completion dialog doesn't show them. No teacher views of hints.
- **Learning from the student over many missions** (a long-term student model). The coach only knows the current attempt.
- **A real 3D model file** (`.glb`) for the coach. It is built from primitives, like the kit parts.

## Change to the simulation spec

Decision 6 of the simulation spec ("There is no step-by-step guide inside the simulation") is **amended**: the coach gives hints inside the simulation, one step at a time, on demand or when the rules below decide. The **Guide** button and the guide page stay.

**Pin says the action feedback, not a banner.** The errors, warnings and "Fixed!" of the simulation spec ("Warnings and errors") no longer show in the feedback box under the board: Pin says them in its bubble, as the first line, in the same `danger`, `warn` and `ok` callout styles with their ✕, ⚠ and ✓ marks. The texts are unchanged. The feedback box keeps only the hint line, the cable hint and the offline message. **With Pin off**, the feedback box shows them as before.

The **Guide pulse after 3 errors** is replaced by the coach (see "When the coach speaks", rule `stuck_errors`). With the coach hidden, the old pulse comes back.

## What the student sees

### Placement

| Width | Where | Size |
| ----- | ----- | ---- |
| 1024px and wider | Bottom-right corner of the screen, inside the output column, under the problem count | Coach canvas 180 × 180px, bubble to its left, over the board edge, max 280px wide |
| 640px to 1024px | Bottom-right corner of the board, above the parts tray | 144 × 144px, bubble above-left, max 260px |
| Under 640px | Bottom-right, above the tray strip | 96 × 96px. The bubble opens above Pin, up to the screen width minus 32px |

- The corner sits in `.mission__main`. Below 1024px, the page measures where the board ends (`--coach-board-bottom`) so Pin stays above the hint line and tray at any tray height.
- While a menu or tooltip is open, Pin and its buttons fade, but the bubble stays fully readable, since it may hold an error.
- **Fixed in the corner.** It does not walk around the screen. All its movement is in place (see "3D movement").
- It never covers the parts tray, the mission bar, the output photo or the action menu. When a tooltip or the action menu would overlap it, the coach fades to 30% and ignores pointer events until they close.
- It is drawn above the board but below dialogs (photo, intro, completion, restart). It is hidden while the intro card, the completion dialog or the restart screen is open.

```text
┌ board ─────────────────────────────────────────┬ output ─────────────┐
│                                                │ THE FINISHED BUILD  │
│                                                │ ┌ photo ──────────┐ │
│                                                │ └─────────────────┘ │
│                                                │ 1 problem on the    │
│                           ┌ bubble ───────────┐│ board               │
│                           │ That cable looks  ││         ┌───────┐   │
│                           │ busy. Which port  ││         │ (o o) │   │
│                           │ does the photo    ├┼─────── ▷│  \_/  │   │
│                           │ show?             ││         └───────┘   │
│                           └───────────────────┘│   [Help me] [–]     │
├ parts tray ────────────────────────────────────┤                     │
```

### The coach's controls

| Control | What it does |
| ------- | ------------ |
| **Help me** (`ghost` button under Pin), or the **?** key | Asks for a hint now (rule `asked`). Always available, even when the coach is quiet |
| **–** (Hide) | Collapses the coach to a 40px round avatar button in the same corner. While hidden, the coach speaks only when asked. Clicking the avatar brings it back |
| **✕ on the bubble** / Esc | Closes the current bubble. Doesn't change what the coach will do next |
| **🤖 Coach** toggle in the mission bar (`aria-pressed`) | Turns the coach off completely for this student (saved, see "Settings"). The **Guide** pulse comes back |

- The bubble closes by itself after **8 s + 60 ms per character**, unless the pointer is on it or it has focus. A hint the student asked for stays until closed or until the next action.
- **One bubble at a time.** A new message replaces the old one.
- The bubble has a small tone mark, never colour alone: 💡 guide, ⚠ warn (in the `warn` colour), ✓ cheer (in the `ok` colour).

### 3D movement

**One coach for every case: Pin.** "Pin" means battery in Vietnamese, and reads the same in EN, FR and VI. Pin looks like the **Butter Bot** robot (the Hanoi kit's BB-01): a box head with one big camera eye in a ring, two antennas, a blue neck, long blue arms hanging from the head, and a tread base. The figure is built from the same pieces as the kit model (`buildRobotBody`, `buildRobotHead`, `buildRobotArm`, `buildRobotAntennas` in `client/src/three/kits/butterBot.ts`), rigged at the neck, shoulders and antenna base (`ROBOT_JOINTS`), no model file. It lives in its own small three.js canvas in the corner (`CoachFigure`), not in the board scene, seen from the front-right so it turns toward the board.

Colours are the kit's tokens (`--color-raised`, `--color-blue`, `--color-3d-tread`, `--color-3d-lens`, `--color-3d-glass`…); the eye ring lights in `--color-3d-glow`, or `--color-3d-error` on a warning. The figure follows theme changes (it is rebuilt with the new palette).

| State | Shown when | Movement |
| ----- | ---------- | -------- |
| **Idle** | Nothing to say | Floats up and down (±4px, 3 s loop), blinks every 4–7 s, antennas sway. Wanders on a 22 s loop: looks around, drives a little left and right on its treads (turning toward where it goes), and stops to ponder (hand to chin, head tilted, eye looking up, eye ring softly pulsing) |
| **Watching** | The student drags a part or a cable | Head and eyes turn toward the pointer (eased, at most 35°) |
| **Thinking** | Waiting for the text | Hand to chin and tapping, head tilts and sways, eye glances side to side, the eye ring pulses, three dots in the bubble |
| **Point** | A message with pose `point` | Leans and points its left arm at the part the message is about (its screen position, from `SimulationBoard`), and looks at it |
| **Ask** | Pose `think` (a level 1 question) | The thinking pose, eye ring lit steady |
| **Nod** | Pose `nod` (reassuring) | One small nod, eye ring warms a little |
| **Warn** | Pose `shake` | Shakes its head twice, eye narrows, eye ring in `--color-3d-error` for 1 s |
| **Cheer** | Pose `hop` | Hop and 360° spin in 600 ms, both arms up, a smiling eye on a glowing ring |
| **Asleep** | Hidden, off, a cover or dialog open, or the tab in the back | Not rendered at all |

- **Reduced motion:** no float, blink, sway, wandering, hop, spin or shake, and no render loop: each change of pose is drawn once, fully reached.
- **No WebGL:** a flat CSS Butter Bot head (box, ringed camera eye, two antennas; tokens only) with the same bubble and controls. Pointing is then only the glow on the board.
- The render loop runs at most 30 fps, only while Pin is awake and the tab is in front.
- The canvas is `aria-hidden`. Everything it means is in the bubble text.

## What the coach watches

The coach reads **events** from the mission page. It never reads the screen. All of it stays on the client, except the short structured request when it needs text (see "Text generation").

| Event | Comes from | Data |
| ----- | ---------- | ---- |
| `action` | `applyIntent` outcome | The intent, the outcome kind (`applied`, `warning`), `mistake`, facts added and removed, the feedback key |
| `fixed` | Outcome with "Fixed!" | The fact removed |
| `drag_start` / `drag_end` | Board and tray | The part, where it ended (dropped, cancelled) |
| `aim` | Board (`onAim`), tray drags, and keyboard "pick a target" focus | What is held, and the wrong fact a drop on the spot under the pointer would make (`predictError`), timed for the 1.2 s dwell |
| `cable_start` / `cable_cancel` | Board | The first port or pin |
| `menu_open` | Action menu | The part, the options offered |
| `tooltip_open` | Tooltips | The device |
| `photo_open` | Output panel | |
| `idle` | A timer | Seconds since the last of the events above, counted only while the mission timer counts |
| `progress` | Board | Goal facts done, error facts on the board |

From these the coach keeps a small **attempt memory** (in memory, reset by **Start again**):
- the mistakes per device and per fact key (to spot "same mistake twice")
- the hints already given, with their level, per goal fact
- actions that undo each other (`connect_cable` then `unplug` of the same cable, `mount` then `remove`), to spot going in circles
- the last time it spoke, per rule

Reloading the page clears this memory. That is fine: the coach starts again gently.

## When the coach speaks

A pure module, `coach.ts`, takes each event and the attempt memory and returns **one decision**: say nothing, or speak with a `kind` (`guide`, `warn`, `cheer`), a `rule`, a hint `level`, and a `focus` (the part, anchor or goal fact it is about).

### The rules

Checked in this order. The first that matches wins.

| Rule | Kind | When | Level |
| ---- | ---- | ---- | ----- |
| `asked` | guide | The student pressed **Help me** | Next level for the next missing goal fact (see "Hint levels") |
| `hover_wrong` | warn | While dragging or picking, the pointer rests **≥ 1.2 s** on a spot where the drop would be an **error**, and that same wrong drop was already made once this attempt, **or** the student has ≥ 2 errors on the board | 1 |
| `repeat_mistake` | warn | An error on the same fact key (or the same device in a wrong place) for the **2nd** time | 2 |
| `stuck_errors` | guide | **3 errors** on the board at once | 1, then points to the **Guide** button at the next trigger |
| `wrong_order` | warn | A warning (refused action) of the same key **3 times in a row** (for example removing a part that is screwed in, again and again) | 2 |
| `going_in_circles` | guide | The same action and its opposite on the same thing **3 times** in 2 minutes | 2 |
| `idle` | guide | No board event for **90 s** with the timer counting, the board not done | 1, then 2 after another 90 s |
| `first_mistake` | guide | The very first error of the attempt | 1 (a reassuring line: mistakes are normal, the red shows what to undo) |
| `milestone` | cheer | Progress reaches half of the goal facts, or the last error is fixed after ≥ 2 were on the board | – |
| `fixed_streak` | cheer | 3 errors fixed in a row without a new one | – |

- **Every action's feedback is a notice in Pin's bubble**, shown at once, even when the quiet rules drop Pin's own message, and even while Pin is hidden (the bubble opens by the avatar). The notice is not counted by the quiet rules.
- When a rule also fires on the same action, its message follows the notice in the same bubble (with the thinking dots while it is written). It never repeats the notice: it adds the *why* or a next step. Otherwise the notice is alone.
- **How long it stays:** an error notice stays until the next action or ✕ (the part stays red on the board too); a warning or "Fixed!" closes by itself like other messages. The next action's notice replaces it; an action with no feedback clears it.
- Pin's pose follows the notice when it is alone: shake for an error or warning, nod for "Fixed!".
- **"In time"** means two things: the coach can warn **before** a wrong drop (`hover_wrong`), and it warns about patterns (`repeat_mistake`, `wrong_order`) as soon as the second or third occurrence happens, not at the end.
- `hover_wrong` is limited on purpose: it doesn't fire on a first try at a spot, so the coach is not a way to find the right spot by hovering. It fires at most **once per part per attempt**.
- **The glow rule of the simulation spec still holds:** the coach never says "this is the right spot" while the student is hovering. It can only warn that a spot is wrong, under the limits above.

### Quiet rules

The coach is quiet most of the time. A decision to speak is dropped when:
- it spoke less than **20 s** ago (except `asked`, which always speaks, and `hover_wrong`, which needs ≥ 8 s)
- the same rule spoke less than **2 minutes** ago (except `asked`)
- it has already spoken **12 times** this attempt without being asked (after that, only `asked`)
- the student is in the middle of a gesture (drag, cable, press-and-hold), except `hover_wrong`
- the coach is hidden (only `asked` speaks) or off (nothing)
- the board is done

`cheer` messages are at most 3 per attempt.

### Hint levels

Each hint is about one **missing goal fact**: the coach picks the goal fact related to the focus (the part being dragged, the red part, the last part touched), otherwise the first missing goal fact in `goal` order whose part is already on the board, otherwise the first missing one.

| Level | Says | Example (Hanoi) |
| ----- | ---- | --------------- |
| **1 · Nudge** | Where to look, as a question. No device or port named unless the student is already holding it | "Look at the photo: what is the gas sensor joined to?" |
| **2 · Idea** | What the part is for in this case and what it needs, which explains why | "The gas sensor has to tell Bơ about the air, so it needs a cable to Bơ's controller." |
| **3 · Step** | The exact step: action, part, anchor | "Connect the cable from the gas sensor's port to port 1 on the controller." |

- Each **Help me** goes one level up for the same goal fact. When that fact is done, the next one starts again at level 1.
- Automatic rules give at most level 2. **Level 3 only comes when asked.**
- While a hint is pointed at a part or anchor, that part gets a soft `--color-3d-glow` outline on the board for 3 s (level 2 and 3 only).

## Text generation

### Who decides what

| Step | Where | What |
| ---- | ----- | ---- |
| Decide to speak, kind, rule, level, focus | Client, `coach.ts` (pure, tested) | From events and attempt memory |
| Pick the facts the text may use | Server, `server/src/coach/context.ts` | From the database, by level (see below) |
| Write the words | Claude, via the server | One short message |
| Check the words | Server | Length, language, no leaked answer (see "Checks") |
| Show the words, move the coach | Client | Bubble and pose |

**The client never sends text to the LLM**, and nothing the student types exists. It sends a structured request of enums and slugs, which the server validates against the case. The server writes the whole prompt.

### What the LLM may know, by level

The surest way to stop the coach giving the answer away is not to tell it the answer.

| Level / kind | Context given to the model | Placeholders it may write |
| ------------ | -------------------------- | ------------------------- |
| All | Case name, mission, story setting, characters (name and role), the devices of the case with `name`, `shortDescription` and `purpose`, the student's language, the rule and kind, the progress ("4 of 9"), the number of errors on the board | |
| `warn` | The part, and the part it was put on (wrong). **Not** where it should go | `{device}`, `{tried}` |
| Level 1 | The focus part and the kind of action still needed (place, join, fasten) | `{device}` |
| Level 2 | + the target **device** of the missing step and its `purpose` | + `{target}` |
| Level 3 | + the exact action | + `{action}`, `{from}`, `{to}` |
| `cheer` | Never sent: cheers are templates | |

**Names are placeholders.** The model writes `{device}`, `{target}`, `{tried}`, `{action}`, `{from}` and `{to}`; the client fills them with its own translated labels (device names, anchor labels like "Port 1", action labels), exactly as for the templates. So the server never needs the client's labels, and **anchor ids never reach the model**: at level 3 it only learns that `{from}` and `{to}` exist. A placeholder the level doesn't allow fails the checks.

### The call

- **Route:** `POST /api/practice/:slug/coach` (see "API").
- **The cheapest model, behind a provider switch.** For testing, the coach runs on the cheapest model that passes the prompt check set (see "Testing"). The rest of the server never sees which provider is used: `server/src/coach/llm.ts` exposes one function, `writeCoachText(prompt): Promise<CoachDraft | null>`, and picks an adapter from the env:

  | Env (`server/.env`) | Default | Meaning |
  | ------------------- | ------- | ------- |
  | `COACH_LLM_PROVIDER` | `anthropic` | `anthropic`, `openai` or `none` (templates only) |
  | `COACH_LLM_MODEL` | `claude-haiku-5-5` | The model id for that provider |
  | `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | empty | The key for the chosen provider. No key = templates only |

  All four are added to `.env.example`, empty except the defaults.
- **Default: Claude Haiku 5.5** (`claude-haiku-5-5`, $0.10 input / $0.50 output per million tokens, cheaper still on cache reads), through `@anthropic-ai/sdk`, with `output_config.effort: "low"` (its default is `medium`, too slow for this). It is in the same price tier as the cheapest OpenAI models, and has the structured output and prompt caching the coach relies on. A coach message is about 1,500 input tokens (mostly cached) and 60 output tokens, so a full mission (≤ 40 calls) costs well under a cent.
- **OpenAI adapter** (`server/src/coach/llmOpenai.ts`, official `openai` SDK): for comparing on the prompt check set. Its model is whatever `COACH_LLM_MODEL` names; the spec doesn't fix one, because prices change: compare on the day using each provider's pricing page. Same prompt, same JSON schema (through that SDK's structured output), same timeout and checks. Whichever model wins the comparison becomes the default; the other adapter can stay or go.
- **Refusals:** Haiku 5.5 has no server-side fallback, so the adapter checks `stop_reason` before reading the content, and a `refusal` (or the OpenAI equivalent) uses the template (see "Without the LLM").
- **Structured output:** a JSON schema `{ "text": string, "pose": "point" | "nod" | "shake" | "hop" | "think" }` (`output_config.format` on Claude), so the server never parses free text.
- **Prompt caching:** the system prompt (coach persona and rules) plus the case context come first (marked `cache_control: { type: "ephemeral" }` on Claude). They change only per case and language, so every message after the first in a mission reads from the cache. The rule, level, focus and progress come last, in the user message. Haiku only caches a prefix above its minimum size: the prompt check confirms the prefix is long enough, or the cost estimate above drops the "mostly cached".
- **Limits:** `max_tokens` 300, a **4 s timeout**, no retry inside the request (the template is used instead). Same for both providers.
- **No conversation history.** Each call is one request. To avoid repeating itself, the request includes the last 3 messages the coach said this attempt (sent by the client as message ids, resolved on the server from a short in-memory log per user and attempt, kept 2 hours).

### The coach's voice (system prompt, in short)

The full prompt lives in `server/src/coach/prompt.ts` and is reviewed like interface text. It tells the model:
- You are the coach in a learning game for secondary students (11–15). The student builds a real IoT kit on a virtual board.
- Write **one or two short sentences, at most 160 characters**, in `{lang}` (English, French or Vietnamese), at a reading level a 12-year-old understands.
- Be warm, concrete and calm. Never say the student is bad, slow or wrong as a person. Talk about the part, not the student.
- Prefer a question at level 1. Use the story when it helps (Minh, Bơ, the stale air), at most one story reference per message.
- Use only the facts given. Don't name a device, port or step that isn't in the context. Don't mention being an AI, a model or a prompt.
- Part names only as the placeholders given (`{device}`…), never written out, never invented.
- No emoji, no markdown, no links.

### Checks on the output

Before the text goes to the client, the server checks:
- the JSON matches the schema, `text` is 1–160 characters after trimming
- no URL, no markdown characters (`*`, `#`, backticks), no line breaks
- only the placeholders allowed at this level and kind (see the table above), and no other braces: this is the answer-leak check
- a simple script check (Vietnamese: contains at least one Vietnamese letter with a diacritic when longer than 30 characters; French and English: no Vietnamese diacritics)

A failed check uses the template, and is logged (rule, level, which check) without the text.

### Without the LLM

The coach works **fully without an LLM**: every decision has a template in `messages.ts` (`coach.hint.<place|join|fasten>.<1|2|3>`, `coach.hint.fix`, `coach.hoverWrong`, `coach.repeatMistake`, `coach.wrongOrder`, `coach.firstMistake`, `coach.guideButton`, `coach.milestone.half`, `coach.milestone.clean`, `coach.fixedStreak`), filled with the same values as the model's placeholders. The templates are chosen on the client (`coachText.ts`), so the server only answers `{ "source": "template" }`. The templates are used when:
- `COACH_LLM_PROVIDER` is `none`, or the chosen provider has no key (local dev, tests)
- the call times out, fails, is refused, or its output fails a check
- the student's per-attempt or per-minute limit is reached (see "Limits and cost")
- the student is offline

The client shows the template at once after **1.5 s** without an answer, and ignores a late answer. Students never wait more than 1.5 s with the thinking dots.

## Limits and cost

- **Per student:** at most 6 coach requests per minute and 40 per attempt. Over that, the route returns `{ "source": "template" }` and the client shows its template, so the student doesn't notice.
- **Per server:** a global limit of 300 requests per minute (in memory, like the sign-in rate limit). Over that: templates.
- The client never sends a request for a decision the quiet rules dropped.
- `cheer` messages and the second `stuck_errors` (which points to the **Guide** button) always use templates, and the client doesn't call the server for them.
- Each call logs, without any text: user id, case, rule, level, latency, input and output tokens, cache read tokens, and whether a template was used. This is how cost and cache hits are checked.

## Privacy and safety

- The students are minors. **Nothing personal goes to the LLM**: no nickname, email, user id, or any text from the student. Only case content (public) and the structured event.
- The coach can't be steered by the student, because the student has no way to send it text.
- Case content comes from our own seeds. It is still placed in the prompt as data in clearly marked sections, not as instructions.
- If the case's content changes, the cache simply refreshes.

## Settings

- **Coach on / off** per student, saved on the server so it follows them across devices: a new column `coach_enabled boolean not null default true` on the student account (`app_user`). Changed with the **Coach** toggle in the mission bar, through `PATCH /api/practice/settings`.
- **Hidden** (collapsed) is per tab, in `sessionStorage`, wrapped in `try/catch`. A new mission opens the coach shown.

## API

All routes behind `requireUser`, `Cache-Control: no-store`, JSON content type required (`415`).

### `POST /api/practice/:slug/coach`

Body:

```json
{
  "lang": "vi",
  "attempt": 2,
  "rule": "asked",
  "level": 2,
  "goalIndex": 3,
  "device": "gas-sensor",
  "tried": null,
  "progress": { "done": 4, "total": 9, "errors": 1 },
  "recent": ["c_8f2a91b0c3d4"]
}
```

- `rule` and `level` (1–3) are enums; the kind follows from the rule. `goalIndex` points into the case's `goal` facts, `device` is a case device (the client sends null for scenery). `tried` is a fact (same validation as the board route) for `warn` rules: what the student did or is hovering. `recent` is up to 3 message ids.
- **Validation:** devices are devices of the case, `goalIndex` is in range, `level` 3 only with `rule: "asked"` (`422` otherwise). A stale `attempt` returns `409` and the client shows its template. A `tried` fact naming scenery the goal never uses is dropped rather than refused.
- The board is not re-checked on the server: the client decides from its current board, and the saved one can lag one action behind. A hint about a step done in that gap is harmless.
- The route validates and calls `coach/service.ts`, which reads through `server/src/db/coach.ts` (4 queries), builds the situation (`coach/context.ts`) and prompt (`coach/prompt.ts`), calls `coach/llm.ts` and checks the words (`coach/check.ts`). No business logic in the handler. Any server error answers `{ "source": "template" }`, never a `5xx`.

Response `200`, one of:

```json
{ "id": "c_93cd0a1b2c3d", "source": "llm", "text": "{device} cần gửi tín hiệu tới {target}, nên hãy nối chúng lại nhé.", "pose": "point" }
{ "source": "template" }
```

- Errors: unknown or draft slug `404`, no progress row `409`, stale attempt `409`, bad body `422`, signed out `401`.

### `PATCH /api/practice/settings`

Body `{ "coachEnabled": false }`. Returns `{ "coachEnabled": false }`. The session response (`GET /api/practice/:slug/session`) gains `coachEnabled`.

## Data model

Migration `server/db/migrations/008_coach.sql`, safe to run twice:
- `app_user.coach_enabled boolean not null default true`

Nothing else is stored: no messages, no hint history. The short "recent messages" log is in memory and lost on restart, which only means the coach might repeat itself once.

## Files

| File | What it is |
| ---- | ---------- |
| `client/src/components/coach/coach.ts` | **Pure logic** (`CoachBrain`): attempt memory, the rules, quiet rules, hint levels, picking the goal fact, `predictError`. No React, no three.js |
| `client/src/components/coach/coachText.ts` | Template key, pose and values for a decision; fills the model's placeholders; builds the request |
| `client/src/components/coach/useCoach.ts` | Feeds events from `Mission.tsx` into the brain, calls the API, the 1.5 s template fallback, bubble timing, hide and on/off |
| `client/src/components/coach/CoachCorner.tsx` | The corner: Pin's canvas or flat avatar, bubble, **Help me**, Hide, avatar button |
| `client/src/components/coach/CoachBubble.tsx` | The bubble, tone mark, ✕, the `role="status"` region |
| `client/src/three/CoachFigure.ts` | Pin in three.js: rigs the Butter Bot pieces, poses, look-at, pointing, a render loop that sleeps |
| `client/src/api/coach.ts` | `askCoach`, `saveCoachSetting` |
| `client/src/components/simulation/Mission.tsx` | Emits the coach events, the **?** shortcut, the 3 s glow, places the corner; the Guide pulse only when Pin is hidden or off |
| `client/src/components/simulation/MissionBar.tsx` | The **Coach** toggle |
| `client/src/three/SimulationBoard.ts` | `onAim(held, target)`: what is held and the spot it would snap to, during drags and cables |
| `client/src/styles/coach.css`, `client/src/styles/tokens.css` | Corner, bubble, avatar (flat Butter Bot head) |
| `server/db/migrations/008_coach.sql` | `app_user.coach_enabled` |
| `server/src/routes/practice.ts` | The coach route and the settings route |
| `server/src/routes/coachInput.ts` | Body validation |
| `server/src/db/coach.ts` | The case context (public content only), the attempt and the setting; `setCoachEnabled` |
| `server/src/coach/service.ts` | One message: limits, prompt, call, checks, log |
| `server/src/coach/context.ts` | What the model may know and which placeholders it may write, by level |
| `server/src/coach/prompt.ts` | System prompt, the case block and the situation message |
| `server/src/coach/llm.ts` | `writeCoachText`, the provider switch, timeout; the Claude adapter (refusal, structured output, caching); a fake writer for tests |
| `server/src/coach/llmOpenai.ts` | The OpenAI adapter, same contract |
| `server/src/coach/check.ts` | Output checks |
| `server/src/coach/recent.ts` | The in-memory log of recent messages |
| `server/src/auth/rateLimit.ts` | Adds `coachUser`, `coachAttempt` and `coachGlobal` |
| `server/src/types/coach.ts` and `client/src/api/types.ts` | `CoachRule`, `CoachKind`, `CoachRequest`, `CoachReply`; `coachEnabled` on `PracticeSession` |

- `CoachFigure` loads with `await import('../three')`, in the same lazy chunk as the board. Its types are imported with `import type`.
- **i18n:** Pin's name, **Help me**, Hide, Show, Close, the thinking label, the **Coach** toggle and its labels, and every template, in `en`, `fr` and `vi` (`coach.*`).
- **Styling:** tokens only. BEM block `coach` (`coach__figure`, `coach__bubble`, `coach__avatar`, `coach__flat`, `coach--hidden`, `is-dimmed`).

## Accessibility

- The bubble is a `role="status"` region (polite). It never takes focus by itself, so the coach doesn't interrupt keyboard work.
- **Help me** and Hide are real buttons with labels, reachable with Tab after the parts tray. A shortcut, **?**, asks for help anywhere on the mission page (not while typing in a field).
- `hover_wrong` also fires for keyboard users: in "pick a target" mode, a wrong target **focused** for ≥ 1.2 s counts as hovering.
- The bubble's pointing is also in words: every message names the part.
- Text in the bubble is at least the body size, with the contrast of the `card` style.

## Acceptance criteria

### Server

1. `POST …/coach` with a valid body returns a message. With `COACH_LLM_PROVIDER=none` or no key, it returns `source: "template"` with a template key for that rule and level, in every language.
2. A body with a device not in the case, a `goalIndex` out of range, `level: 3` on a rule other than `asked`, or an unknown enum returns `422`. A stale `attempt` returns `409`.
3. For level 1, level 2 and `warn`, the prompt sent to the model contains no target anchor of the goal fact (checked by a unit test on `context.ts`). An output naming it is replaced by the template.
4. A timeout (> 4 s), an API error, a `refusal` or an output failing a check gives the template, never a `5xx`.
5. The 7th request in a minute and the 41st in an attempt get templates.
6. The second and later calls in the same case and language read the system prompt from the cache (`cache_read_input_tokens > 0` in the log on Claude, checked by hand).
7. No request to the LLM contains the student's nickname, email or id (unit test on the built request).
8. `npm run db:migrate` runs twice; `PATCH /api/practice/settings` saves `coachEnabled`; the session response includes it.

### Page

9. The coach shows in the bottom-right corner at 1440, 1024 and 375px, as in "Placement", without covering the tray, the mission bar, the photo or the action menu.
10. It floats and blinks when idle, turns its head toward a dragged part, points while giving a level 2 or 3 hint, shakes its head on a warning, hops on a cheer. With reduced motion, poses change without movement. Without WebGL, the CSS avatar works the same way.
11. A wrong action shows its error in Pin's bubble (red callout, ✕), not under the board; a refused action shows its warning; fixing shows "Fixed!". With Pin off, they show under the board as before. Making the same wrong cable twice: the second time, the bubble shows the error and then Pin's level 2 warning, which doesn't repeat it word for word.
12. Hovering 1.2 s on a wrong spot does nothing on the first try; after that same mistake was made once, it warns before the drop, once for that part.
13. **Help me** three times on the same missing step gives level 1, 2, then 3. Level 3 names the action and both anchors. Doing the step resets to level 1 for the next.
14. 90 s idle gives a level 1 hint; the timer still counts; switching tabs doesn't count as idle.
15. The coach never speaks twice within 20 s unless asked, never more than 12 times unasked in an attempt, and not during a drag (except `hover_wrong`).
16. With no answer in 1.5 s, the template shows, and a late answer is ignored.
17. Hide collapses it to the avatar, and then it speaks only when asked. "Coach: off" removes it and brings back the Guide pulse after 3 errors; the choice follows the student to another browser.
18. The bubble is read by screen readers once, never steals focus, and the mission can still be done with the keyboard alone. **?** asks for help.
19. Everything works in EN, FR and VI, and the LLM answers in the student's language.
20. The coach doesn't slow the board: with the coach idle, the board still runs at the same frame rate as without it (checked by hand), and its loop stops when hidden or in a background tab.
21. `npm test`, `npm run build` and `npm run lint` pass. three.js stays out of the main bundle. No raw hex outside `tokens.css`.

## Testing

- **Client unit, `coach.ts`:** every rule and its threshold, the order of the rules, the quiet rules (fake clock), hint level steps and reset, picking the goal fact, `hover_wrong` limits, attempt memory reset on **Start again**.
- **Client unit, `useCoach`:** the 1.5 s fallback and ignoring late answers (fake timers, mocked API).
- **Server unit:** `context.ts` by level (no answer leaked below level 3), `check.ts` on good and bad outputs, the built request has no personal data, the rate limits.
- **Server integration:** AC 1, 2, 4, 5, 8 against `TEST_DATABASE_URL`, with `llm.ts` replaced by a fake (no real API calls in tests).
- **Prompt check (by hand, before release):** a small set of 30 fixed coach requests across rules, levels and languages, run against the real model and read by a person for tone, length, language and leaks. Run on Claude Haiku 5.5 and on the OpenAI model being compared, with cost and latency per call noted; the cheapest model that passes becomes the default. Repeated when the prompt or the model changes.
- **By hand in the browser:** AC 9–20.

## Still open

1. **`hover_wrong` strength.** Is warning before the drop (after a first mistake) helpful, or does it make students lean on hovering? To watch in testing with students.
2. **Which model stays.** Claude Haiku 5.5 is the default; the OpenAI comparison on the prompt check set decides.
3. **Voice** comes later: the bubble text and `pose` are already the shape a voice would need.

## Decisions (2026-11-22)

1. **One coach for every case: Pin.** Its first design ([Pin the Coach](https://claude.ai/artifact/1TTPmhngZyh9V1JQA7yn2u), a yellow eared robot) was replaced on 2026-11-23 by the Butter Bot robot design, which also removes the look-alike risk.
2. **Hints don't affect the score** (time, mistakes, best time) and are not shown in the completion dialog, for now.
3. **The cheapest model for testing**, any provider: Claude Haiku 5.5 by default, an OpenAI adapter to compare, switched by env (see "The call").
