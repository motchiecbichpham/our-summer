# Experiment 3: Elephant toothpaste

Status: **published 2026-11-23**, seeded in `server/db/seeds/020_elephant-toothpaste.sql`. The seed is the source of the EN, FR and VI text (name, short description, phenomenon, cover alt, amounts, steps, safety). **FR and VI to review.**

| Field | Value |
| ----- | ----- |
| `slug` | `elephant-toothpaste` |
| Name EN / VI | Elephant toothpaste / Kem đánh răng voi |
| `topic` | `gases` |
| `age_group` / `difficulty` | `primary` / 2 |
| `estimated_minutes` | 20 |
| cover image | Illustrated SVG `covers/elephant-toothpaste.svg`, seeded as `experiment_image` key `cover` in the same file |
| `needs_adult` | true |

## Materials (in order)

safety-goggles, tray, bottle-or-cup, hydrogen-peroxide (3% only), dish-soap, food-colouring, dry-yeast, water

New materials: `hydrogen-peroxide` (its Device Hub model is designed by the 3d-object agent, pending approval), `dry-yeast`, `safety-goggles` (equipment, no hub model).

## Virtual lab

Seeded by `server/db/seeds/023_elephant-toothpaste-lab.sql` (FR and VI tooltips **to review**).

The bench has no "pour one cup into another" action, so the warm water and the yeast go straight into the bottle at step 4, and step 3 (mixing them in a cup) ticks on its own. Goggles stay off the bench (no role there). Until the hydrogen peroxide's Device Hub model is approved, its shelf thumbnail is the plain jar.

| Step | Goal | Units |
| ---- | ---- | ----- |
| 1 | Tray on the table, bottle on the tray | – |
| 2 | Hydrogen peroxide, dish soap and food colouring, in any order | 3–6 splashes, 1–2 squirts, 1–5 drops |
| 4 | Warm water and dry yeast (with the tablespoon on the table) | 1–2 splashes, 1 tablespoon |

Reactions: peroxide + yeast give bubbles; the goal, with dish soap too, is the foam, tinted by the food colouring.

## Still to do

- Material views (`material/<slug>/<view>` images).
- Check the bench in the browser (the 3D effect and the new models).
