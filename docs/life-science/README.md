# Life Science courses

The courses of the Life Science tab ([spec](../specs/life-science-list.md), [data model](../data-model/life-science-course.md)). Each file holds one course's text in EN, FR and VI; the seed `server/db/seeds/040_life-science-courses.sql` (local, gitignored; a copy is in [sql/](sql/)) is built from them. **FR and VI to review.**

| # | Course | Topic | Cover |
| - | ------ | ----- | ----- |
| 1 | [How a seed grows](001-how-a-seed-grows.md) | `plants` | [covers/how-a-seed-grows.svg](covers/how-a-seed-grows.svg) |
| 2 | [Where animals live](002-where-animals-live.md) | `animals` | [covers/where-animals-live.svg](covers/where-animals-live.svg) |
| 3 | [How your heart pumps](003-how-your-heart-pumps.md) | `human_body` | [covers/how-your-heart-pumps.svg](covers/how-your-heart-pumps.svg) |
| 4 | [From caterpillar to butterfly](004-caterpillar-to-butterfly.md) | `ecosystems_life_cycles` | [covers/caterpillar-to-butterfly.svg](covers/caterpillar-to-butterfly.svg) |

Covers are drawn with the 3D object pipeline (`.claude/skills/figma-3d-object`) as a scene seen from straight in front (yaw 0°, pitch 0°), so they read as flat 2D. The scene specs are the `covers/*.mjs` files; the SVGs are their rendered front views.
