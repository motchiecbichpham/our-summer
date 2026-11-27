# Our Summer

**Hands-on science and tech for students aged 11–15, right in the browser.** Students run kitchen chemistry experiments on a virtual 3D lab bench, explore real electronic parts in 3D, and get help from an AI coach that knows when to speak up and when to stay quiet. The app is in English, French and Vietnamese.

![The Chemistry Lab: a grid of kitchen experiments with search and filters](docs/images/readme/lab-list.jpg)

## Highlights

- **A virtual lab bench in 3D.** Students pick substances and tools from a shelf, add real amounts in the order they choose, and watch the reaction play. They can get it wrong: a wrong mix turns the container red, and they fix it by emptying and rinsing it, like in a real kitchen. Unsafe moves are refused with a warning that teaches the safety rule.
- **Pin, an AI coach.** Client-side rules decide *when* to step in (the student is stuck, repeats a mistake, or makes real progress). Claude writes *what* to say, in the student's language, from facts the server provides. It guides; it never gives the answer away.
- **A Device Hub of real parts:** 54 electronic components (Arduino Uno, ESP32, Raspberry Pi, sensors…) plus the chemistry lab's ingredients and equipment, each modelled in 3D and viewable from every side. The six still views are drawn as SVG on the server from the same model data.
- **Summer Stars and a toy box.** Finishing a lab earns stars, stars add up to levels, and each level wakes a toy. It rewards getting better rather than grinding, and never takes stars away. There are no leaderboards and no streaks.
- **Three languages, field by field.** Interface text and content come in EN, FR and VI, with English as the fallback for any field that isn't translated yet.
- **Light and dark themes** from a single set of design tokens.

## Screenshots

| | |
|---|---|
| ![The lab bench for the mini volcano, with the shelf, the steps and Pin the coach](docs/images/readme/lab-bench.jpg) | ![The elephant toothpaste experiment page](docs/images/readme/experiment.jpg) |
| **Lab bench:** the shelf, the goal, the steps and Pin, the coach | **Experiment page:** what you need, safety notes and a link to the virtual lab |
| ![The Device Hub grid of IoT components](docs/images/readme/device-hub.jpg) | ![An Arduino Uno shown in 3D with view controls](docs/images/readme/device.jpg) |
| **Device Hub:** 54 electronic parts, each modelled in 3D | **Device view:** spin or jump to any of the six sides |
| ![The Achievements page with levels and the toy box](docs/images/readme/achievements.jpg) | ![The Device Hub in dark mode](docs/images/readme/device-hub-dark.jpg) |
| **Achievements:** Summer Stars, levels and the toy box | **Dark mode** |

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 19, React Router 7, Vite, TypeScript, three.js (loaded as a lazy chunk), plain CSS with BEM and design tokens |
| Server | Node 22, Express 5, TypeScript (`nodenext`) |
| Database | PostgreSQL: SQL migrations and seeds that are safe to run twice, `jsonb` translation maps |
| AI | Claude via the Anthropic SDK for the coach (OpenAI provider supported); Claude Agent SDK for an in-app 3D design agent |
| Testing | Vitest: 78 test files, with server integration tests on a real Postgres |
| Deploy | Render (blueprint), Neon Postgres; `master` → production, `develop` → staging |

## Engineering notes

- **One source of truth, checked on both sides.** The lab and board rules run on the client (for instant feedback) and on the server (as the authority). Contract tests run both on shared fixtures to prove they agree. The API types are mirrored on the client and checked by the TypeScript compiler.
- **Content rules the database can't enforce** (slugs inside `jsonb`, translated text lengths, practice facts) are validated in code, and a test runs them against the real seed data.
- **Clear layers:** client → `/api` → routes → db, never the reverse. Requests are validated at the route boundary, every query is parameterized, and a single JSON error handler means route handlers don't need try/catch.
- **Lean main bundle:** all three.js code lives in one folder that is only loaded when a 3D view opens.
- **Spec-first workflow:** each feature has a written spec in [`docs/specs/`](docs/specs/) (goals, anti-goals, decisions) before it is built.

## The 3d-object agent

![The 3d-object agent workflow: name a real part, read its real pinout, build and render it in 3D, review it, approve the preview, add it to the Device Hub](docs/images/readme/3d-object-agent.jpg)

New Device Hub objects are designed by a Claude agent (`.claude/agents/3d-object.md`) built on the `figma-3d-object` skill. You name a real part, such as "DHT22 temperature sensor" or "baking soda", and the agent designs it. A person still approves every object before it reaches students.

### How it works

1. **Simulation first.** For an IoT part, the agent finds the datasheet and writes `<slug>.sim.json` before modelling anything. It lists the pins in the order printed on the board, the voltages, and what the part does (lights, buttons, sensors), and it cites its source. Any fact it can't confirm is flagged `unverified` instead of guessed.
2. **Model and render.** It writes a 3D spec (`<slug>.mjs`) that matches the sim file. It uses the Hub's toy-scale style and the `--color-3d-*` design tokens. It then renders the six views as SVG. Pins, LEDs and buttons are separate parts with markers, so the simulator can wire them and make them light up or react to a press. The back and the bottom get as much detail as the front, because students turn every object 360°.
3. **Self-check.** It reviews every view against a checklist and compares the marker positions with a photo of the real board. It writes the catalogue entry (name, role, what it's modelled on) in English, French and Vietnamese, then dry-runs the seed to catch problems early.
4. **Your call.** It stops and shows the preview, the markers and every assumption it made. **Reject** with feedback and it reworks the design in the same session, remembering earlier rounds, then asks again. Nothing is saved until you press **Approve**.
5. **On the shelf.** After approval it generates an idempotent seed (`014_hub-<slug>.sql`), inserts the row into `hub_device` on the right shelf, updates the shelf-count test and runs the tests. It leaves the changes uncommitted for you to review.

It runs from two places: a Claude Code chat, or the Device Hub page itself, where an admin fills in a short form and watches the design arrive live (Claude Agent SDK, progress over Server-Sent Events). In the app, the agent runs behind a tool guard: it can write only to its design folder and a scratch folder, and it can't touch the database, the seeds or git. The backend inserts the row only when the admin confirms.

### Why it helps

- **One person can grow the catalogue.** Adding a part means reviewing a design instead of modelling it by hand, and every part comes out in the same style as the rest of the Hub.
- **The simulator can trust the data.** Pinouts come from real datasheets, and the geometry is built to match them, so a wire plugged into "GND" in 3D really is on the GND pin.
- **No filler.** The agent refuses vague or made-up requests ("which soil sensor, capacitive or resistive?") and never invents a part, a pinout or a category to fill a gap.
- **Three languages from the start.** Each object arrives with natural French and Vietnamese text, not a word-for-word translation.
- **A human stays in charge.** The approval gate is enforced in the workflow and in the backend, not only described in a prompt.

Details: the agent definition in [`.claude/agents/3d-object.md`](.claude/agents/3d-object.md) and the in-app design in [`docs/superpowers/specs/2026-11-27-hub-agent-design-design.md`](docs/superpowers/specs/2026-11-27-hub-agent-design-design.md).
