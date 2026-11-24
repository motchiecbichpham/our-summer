# Experiment 2: Red cabbage colour change

Status: **published 2026-11-23**, seeded in `server/db/seeds/019_red-cabbage-indicator.sql`. The seed is the source of the EN, FR and VI text (name, short description, phenomenon, cover alt, amounts, steps, safety). **FR and VI to review.**

| Field | Value |
| ----- | ----- |
| `slug` | `red-cabbage-indicator` |
| Name EN / VI | Red cabbage colour change / Bắp cải tím đổi màu |
| `topic` | `colour_change` |
| `age_group` / `difficulty` | `primary` / 1 |
| `estimated_minutes` | 20 |
| cover image | Illustrated SVG `covers/red-cabbage-indicator.svg`, seeded as `experiment_image` key `cover` in the same file |
| `needs_adult` | true |

## Materials (in order)

red-cabbage-juice, bottle-or-cup (4 clear cups), water, vinegar, lemon-juice, baking-soda

New materials: `red-cabbage-juice`, `lemon-juice`, `water` (all already Device Hub models on the lab shelf).

## Virtual lab

Seeded by `server/db/seeds/022_red-cabbage-indicator-lab.sql` (FR and VI tooltips **to review**).

Four cups (`bottle-or-cup`, quantity 4) and the tablespoon (the measure for baking soda) fill the five table spots. Goal rows pin each cup with `instance`. Steps 1 (soaking the cabbage, with an adult) and 4 (comparing) happen off the bench and tick on their own.

| Step | Goal | Units |
| ---- | ---- | ----- |
| 2 | Cups on the table; cabbage juice into each of the 4 cups | 2–4 splashes each |
| 3 | Water → cup 1, vinegar → cup 2, lemon juice → cup 3, baking soda → cup 4 | 1–3 splashes; 1 tablespoon |

Reactions (`colour`): juice + vinegar and juice + lemon juice turn `--color-3d-acid` (pink); the goal, juice + baking soda, turns `--color-3d-base` (green). Cup 1 stays the juice's own `--color-3d-cabbage` (purple). Adding to the wrong cup is an `extra` error.

## Still to do

- Material views (`material/<slug>/<view>` images).
- Check the bench in the browser (the 3D effect and the new models).
