# Experiment 4: Rainbow milk

Status: **published 2026-11-23**, seeded in `server/db/seeds/021_rainbow-milk.sql`. The seed is the source of the EN, FR and VI text (name, short description, phenomenon, cover alt, amounts, steps, safety). **FR and VI to review.**

| Field | Value |
| ----- | ----- |
| `slug` | `rainbow-milk` |
| Name EN / VI | Rainbow milk / Sữa cầu vồng |
| `topic` | `mixtures` |
| `age_group` / `difficulty` | `primary` / 1 |
| `estimated_minutes` | 10 |
| cover image | Illustrated SVG `covers/rainbow-milk.svg`, seeded as `experiment_image` key `cover` in the same file |
| `needs_adult` | false |

## Materials (in order)

shallow-plate, whole-milk, food-colouring, dish-soap, cotton-swab

New materials: `whole-milk` (already a Device Hub model), `shallow-plate` and `cotton-swab` (equipment, no hub model).

## Virtual lab

Seeded by `server/db/seeds/024_rainbow-milk-lab.sql` (FR and VI tooltips **to review**).

The shallow plate (`plate`, capacity 14) and the cotton swab (a stirrer: touching the milk is the `stir`) are built in code. Step 3 (dipping the swab in soap) ticks on its own; the soap goes in at step 4.

| Step | Goal | Units |
| ---- | ---- | ----- |
| 1 | Plate on the table, milk in it | 2–5 splashes |
| 2 | Food colouring | 2–6 drops |
| 4 | Dish soap, then touch the milk (stir) | 1 squirt |

The milk goes in first, so the mix keeps `--color-3d-milk` under the drops. The goal reaction, milk + colouring + soap, is the new `swirl` effect.

## Still to do

- Material views (`material/<slug>/<view>` images).
- Check the bench in the browser (the 3D effect and the new models).
