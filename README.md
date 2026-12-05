# Our Summer

**Hands-on science and tech for students.** Students run kitchen chemistry on a virtual 3D lab bench, explore real electronic parts in 3D, and get help from an AI coach. In English, French and Vietnamese.

![The Chemistry Lab: a grid of kitchen experiments with search and filters](docs/images/readme/lab-list.jpg)

## Highlights

- **3D lab bench.** Pick substances and tools, add real amounts in any order, watch the reaction. Wrong mixes can be fixed by emptying and rinsing; unsafe moves are refused with the safety rule.
- **Pin, the AI coach.** Client rules decide _when_ to speak; Claude writes _what_ to say, from server facts. It guides, never gives the answer away.
- **Device Hub.** 54 real electronic parts plus the lab's ingredients, each in 3D from every side.
- **Summer Stars.** Labs earn stars, stars unlock levels and toys. No leaderboards, no streaks.
- **EN · FR · VI** field by field, with English as fallback. **Light and dark** themes from one set of tokens.

|                                                                                                                                |                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| ![The lab bench for the mini volcano, with the shelf, the steps and Pin the coach](docs/images/readme/lab-bench.jpg)           | ![The elephant toothpaste experiment page](docs/images/readme/experiment.jpg)   |
| **Lab bench:** the shelf, the goal, the steps and Pin                                                                          | **Experiment page:** what you need and safety notes                             |
| ![The Device Hub's chemistry lab materials: baking soda, vinegar, lemon juice and more](docs/images/readme/device-hub-lab.jpg) | ![An Arduino Uno shown in 3D with view controls](docs/images/readme/device.jpg) |
| **Device Hub:** the chemistry lab's 28 materials in 3D                                                                         | **Device view:** spin or jump to any side                                       |
| ![The Achievements page with levels and the toy box](docs/images/readme/achievements.jpg)                                      | ![The Device Hub in dark mode](docs/images/readme/device-hub-dark.jpg)          |
| **Achievements:** stars, levels and the toy box                                                                                | **Dark mode**                                                                   |

## How it teaches and motivates

Every lab and AI Basics lesson follows the same loop, and each step rests on a learning principle:

| Step               | What the student does                                                                     | Principle                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Hook**           | AI Basics lessons open on a small puzzle ("Our fruit sorter calls every apple a tomato!") | Curiosity gap                                                                    |
| **Predict**        | Commits to a recorded guess before seeing the result                                      | Generation effect: a guess makes the answer stick, most of all when it was wrong |
| **Do**             | Runs it on the 3D bench or in a small simulation                                          | Learning by doing (Kolb's experiential cycle)                                    |
| **What happened?** | Sees "You guessed… here's what really happened" and the why                               | Reflection and immediate feedback                                                |
| **What if?**       | Changes one thing (no dish soap) and predicts again                                       | Transfer, one variable at a time                                                 |
| **Remember it?**   | Answers 2 recall questions after 1, then 3, then 7 days                                   | Retrieval practice and spacing                                                   |

**Help that scaffolds, not answers.** Pin, the coach, gives hints in three levels: a _nudge_ (where to look, as a question), the _idea_ (why the part is needed), then the _exact step_. Automatic hints stop at level 2; the step comes only when the student asks. Pin stays quiet most of the time, cheers real progress, and offers the steps after 3 errors. Mistakes are part of learning: a wrong mix can be emptied and rinsed, an unsafe move is refused with the safety rule, and hints never cost anything.

**Getting started (activation).**

- **One easy first step.** Sign-up asks only for an age range; Home then suggests the single easiest lab for that range, with one button to start. No feed, no dashboard, and nothing is hidden by age.
- **A short tour, never in the way.** A 4-step spotlight tour shows that finishing earns Summer Stars and where the toy box lives. Skip is on every step and it never comes back.
- **The reward up front.** The suggestion card says what finishing it earns.

**Coming back (motivation without pressure).**

- **Rewards for getting better, not grinding.** Stars for a first finish, a clean run with no mistakes and a faster time (at least 10% better); a replay without improvement earns nothing. Remember it? rounds add a small bonus.
- **Feedback right after the effort.** The completion dialog counts the stars up, fills the level bar and wakes a new toy on level-up.
- **A close, visible next goal.** Each locked toy has its own progress bar, and everyone starts at level 1 (endowed progress).
- **Return cues, not guilt.** A quiet "Remember it?" chip appears when a recall round is due; skipping costs nothing.
- **Deliberately left out:** leaderboards, public profiles, streaks, countdowns, "you'll lose your progress", and losing stars. Progress is private and mistakes are free, so students can be curious without anxiety.

The full reasoning is in the specs: [learning loop](docs/specs/lab-learning-loop.md), [coach](docs/specs/practice-coach.md), [stars and levels](docs/specs/achievements.md), [onboarding](docs/specs/home-onboarding.md) and [tour](docs/specs/product-tour.md).

## The 3d-object agent

![The 3d-object agent workflow](docs/images/readme/3d-object-agent.jpg)

New Device Hub objects are designed by a Claude agent ([`.claude/agents/3d-object.md`](.claude/agents/3d-object.md)). Name a real part and it:

1. **Reads the real pinout** from the datasheet into `<slug>.sim.json`, flagging anything it can't confirm.
2. **Models and renders it** in the Hub's style, with markers on pins, LEDs and buttons so the simulator can wire them.
3. **Checks its own work** against a photo of the real board, writes the EN/FR/VI catalogue text and dry-runs the seed.
4. **Waits for approval.** Reject with feedback and it reworks; nothing is saved until you approve.
5. **Adds it to the shelf** with an idempotent seed and updated tests.

It runs from Claude Code or from the Device Hub page (Agent SDK, live progress over SSE), where a tool guard keeps it out of the database, seeds and git. **Why it helps:** one person can grow the catalogue in a consistent style, the simulator gets pinouts from real datasheets, and the agent refuses vague or invented parts.

## Engineering notes

- **Rules checked on both sides.** Lab and board rules run on the client for instant feedback and on the server as the authority; contract tests prove they agree.
- **Clear layers:** client → `/api` → routes → db. Input validated at the boundary, parameterized queries, one JSON error handler.
- **Spec first:** every feature has a spec in [`docs/specs/`](docs/specs/) before it's built.

## Finding your way

New to the code? [`docs/codebase-map.md`](docs/codebase-map.md) shows where each part lives, how a request flows from page to database, and how files are named.
