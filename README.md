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

![How Our Summer teaches and motivates](docs/images/readme/how-it-teaches.jpg)

Every lab and AI Basics lesson runs the same loop: **predict, do, see what happened, try a What if, then remember it** 1, 3 and 7 days later. Pin, the coach, gives hints in three levels and keeps the exact step for when the student asks. Stars reward getting better (a first finish, a clean run, a faster time), never grinding, and there are no leaderboards, streaks or lost stars. Progress is private and mistakes are free.

The reasoning behind each part is in the specs: [learning loop](docs/specs/lab-learning-loop.md), [coach](docs/specs/practice-coach.md), [stars and levels](docs/specs/achievements.md), [onboarding](docs/specs/home-onboarding.md) and [tour](docs/specs/product-tour.md).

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
