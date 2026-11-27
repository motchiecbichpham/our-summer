# Our Summer

**Hands-on science and tech for students aged 11–15, in the browser.** Students run kitchen chemistry on a virtual 3D lab bench, explore real electronic parts in 3D, and get help from an AI coach. In English, French and Vietnamese.

![The Chemistry Lab: a grid of kitchen experiments with search and filters](docs/images/readme/lab-list.jpg)

## Highlights

- **3D lab bench.** Pick substances and tools, add real amounts in any order, watch the reaction. Wrong mixes can be fixed by emptying and rinsing; unsafe moves are refused with the safety rule.
- **Pin, the AI coach.** Client rules decide *when* to speak; Claude writes *what* to say, from server facts. It guides, never gives the answer away.
- **Device Hub.** 54 real electronic parts plus the lab's ingredients, each in 3D from every side.
- **Summer Stars.** Labs earn stars, stars unlock levels and toys. No leaderboards, no streaks.
- **EN · FR · VI** field by field, with English as fallback. **Light and dark** themes from one set of tokens.

| | |
|---|---|
| ![Lab bench](docs/images/readme/lab-bench.jpg) | ![Device view](docs/images/readme/device.jpg) |
| **Lab bench** with the shelf, steps and Pin | **Device view:** spin or jump to any side |

## The 3d-object agent

![The 3d-object agent workflow](docs/images/readme/3d-object-agent.jpg)

New Device Hub objects are designed by a Claude agent ([`.claude/agents/3d-object.md`](.claude/agents/3d-object.md)). Name a real part and it:

1. **Reads the real pinout** from the datasheet into `<slug>.sim.json`, flagging anything it can't confirm.
2. **Models and renders it** in the Hub's style, with markers on pins, LEDs and buttons so the simulator can wire them.
3. **Checks its own work** against a photo of the real board, writes the EN/FR/VI catalogue text and dry-runs the seed.
4. **Waits for approval.** Reject with feedback and it reworks; nothing is saved until you approve.
5. **Adds it to the shelf** with an idempotent seed and updated tests.

It runs from Claude Code or from the Device Hub page (Agent SDK, live progress over SSE), where a tool guard keeps it out of the database, seeds and git. **Why it helps:** one person can grow the catalogue in a consistent style, the simulator gets pinouts from real datasheets, and the agent refuses vague or invented parts.

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 19, Vite, TypeScript, three.js (lazy chunk), plain CSS with BEM and tokens |
| Server | Node 22, Express 5, TypeScript |
| Data | PostgreSQL, rerunnable SQL migrations and seeds, `jsonb` translations |
| AI | Anthropic SDK (coach), Claude Agent SDK (3D design agent) |
| Tests | Vitest, with integration tests on a real Postgres |
| Deploy | Render + Neon; `master` → production, `develop` → staging |

## Engineering notes

- **Rules checked on both sides.** Lab and board rules run on the client for instant feedback and on the server as the authority; contract tests prove they agree.
- **Clear layers:** client → `/api` → routes → db. Input validated at the boundary, parameterized queries, one JSON error handler.
- **Spec first:** every feature has a spec in [`docs/specs/`](docs/specs/) before it's built.
