# Life Science tab

Status: Approved · 2026-11-28 · built 2026-11-28

## 1. Overview, problem and goals

Problem: children aged 6 to 15 using Our Summer can learn IoT (Case Studies) and chemistry (Chemistry Lab), but have nowhere to learn how living things work: plants, animals, the human body, ecosystems and life cycles. Goal: add a **Life Science** menu tab that lists life-science courses, like the Chemistry Lab lists experiments.

## 2. Scope and out of scope

In: a new nav item (second, right after Home) and route `/life-science`; the course list page (card grid with covers, loading, empty and error states, pagination); 4 real starter courses with 2D covers; EN, FR and VI text.

Out: the course detail page (a card opens the existing "Coming soon" page at `/life-science/:slug`); search and filters; practice, 3D or simulation; progress and achievements; admin editing.

## 3. User stories and flows

- US-1: As a child, I want a Life Science tab in the menu, so that I can find lessons about living things.
- US-2: As a child, I want to see each course's cover, name, topic, age, difficulty and length, so that I can pick one that suits me.
- US-3: As a parent or teacher using FR or VI, I want the tab and courses in my language, so that the child can follow without English.
- Flow (main path):
  1. The child opens the menu.
  2. Taps "Life Science" (second item, after Home).
  3. Sees the title, an intro line and the course cards.
  4. Taps a card and lands on "Coming soon".

## 4. UX/UI design and states

### Nav item

Second item, after Home: Home, Life Science, Case Studies, Chemistry Lab, Device hub, Practice, Achievements, Guides. Leaf icon in the same stroke style as the other icons. Active on `/life-science` and `/life-science/:slug`.

| Key | EN | FR | VI |
| --- | -- | -- | -- |
| `nav.life` | Life Science | Sciences de la vie | Khoa học sự sống |

### List page

```text
+------------------------------------------------+
| header (same as other tabs)                    |
+------------------------------------------------+
| LIFE SCIENCE                                   |
| Discover how plants, animals and you work.     |
| 4 courses                                      |
| +----------+ +----------+ +----------+         |
| | cover    | | cover    | | cover    |         |
| | [Plants] | | [Animals]| | [Body]   |         |
| | Name     | | Name     | | Name     |         |
| | 2 lines  | | 2 lines  | | 2 lines  |         |
| | Ages 6-10| | ...      | | ...      |         |
| | ★☆☆ 20min| |          | |          |         |
| | 4 lessons| |          | |          |         |
| +----------+ +----------+ +----------+         |
|            < 1 2 >                             |
+------------------------------------------------+
```

- Card: cover image with alt text, topic pill (`plants`, `animals`, `human_body`, `ecosystems_life_cycles`), name, short description (2 lines max), age group, difficulty as 1–3 stars, minutes, "N lessons". The whole card links to `/life-science/:slug`.
- States: loading (6 skeleton cards); empty ("No courses yet. Check back soon!"); error ("We couldn't load the courses." with a "Try again" button that refetches); success (the grid).
- Responsive: 1, 2 or 3 columns, the same breakpoints as the Chemistry Lab. The count line is announced politely (`aria-live`).

### Card cover

- 16:9 (1280×720), flat 2D, the same look as the Chemistry Lab covers: outlined shapes, token colours only, dotted background.
- Each cover tells its course's story in one picture:
  1. **How a seed grows**: a row of pots (seed, sprout, seedling, young plant) under a sun, with a watering can.
  2. **Where animals live**: a scene split into forest, pond and desert, one animal in each (fox, frog, camel).
  3. **How your heart pumps**: a friendly heart pushing red and blue flow arrows through simple vessels.
  4. **From caterpillar to butterfly**: egg on a leaf, caterpillar, chrysalis and butterfly, linked by arrows in a circle.
- Alt text in EN, FR and VI describes the picture (e.g. "Four pots showing a seed growing into a small plant").
- While loading, a light placeholder fills the cover area; if the image fails, the alt text shows (E-4).

## 5. Functional requirements and business rules

- FR-1: The menu shows a "Life Science" item, second after Home, that opens `/life-science`.
- FR-2: The page lists published courses, 12 per page, with the page in the URL (`?page=2`).
- FR-3: All interface text and course text exist in EN, FR and VI; missing course fields fall back to English field by field.
- FR-4: Every course card shows its cover image with alt text.
- BR-1: Only `published` courses are shown and counted, ordered oldest first, then by id.
- BR-2: Name 1–80 characters, short description 1–240, topic one of `plants`, `animals`, `human_body`, `ecosystems_life_cycles`, age group `primary`, `secondary` or `high_school`, difficulty 1–3, minutes > 0, at least 1 lesson.
- BR-3: The content is real, accurate and age-appropriate: 4 starter courses (How a seed grows, Where animals live, How your heart pumps, From caterpillar to butterfly), written in `docs/life-science/` and reviewed before seeding. No filler or fake courses.
- BR-4: Each cover is a flat 2D SVG drawn in the Chemistry Lab cover style (cream dotted background, centred objects on a tray with a soft shadow, 3px ink outlines, white highlights, 2–3 accents, mono labels), generated by `docs/life-science/covers/draw.py`. It shows its course's content and is stored and served like experiment covers.

## 6. API contracts and dependencies

`GET /api/life-science-courses?page=&pageSize=&lang=` (proposed)

- Request: `page` ≥ 1 (default 1), `pageSize` 1–48 (default 12), `lang` `en`, `fr` or `vi` (default `en`).
- 200: `{ items: [{ id: number, slug: string, name: string, shortDescription: string, coverImage: { url: string, alt: string }, topic: string, ageGroup: string, difficulty: number, estimatedMinutes: number, lessonCount: number }], page, pageSize, total, totalPages }`.
- Errors: `400` for a bad parameter, `500` with "Could not load courses" (the details are only logged).

`GET /api/life-science-courses/:slug/images/cover` (proposed): the cover image, cached like experiment covers; `404` for an unknown slug.

Dependencies: the existing header, nav, card grid, pagination, image serving and the translation fallback rules.

## 7. Edge cases and non-functional requirements

- E-1: `?page=99` past the last page -> the last page is shown.
- E-2: `?page=abc` -> page 1.
- E-3: A course without an FR translation -> English fields.
- E-4: A cover fails to load -> the alt text shows on a neutral background.
- E-5: The API is down -> the error state; "Try again" refetches.
- E-6: The nav order changes -> the product tour and nav tests still find their items (they use ids, not positions).
- NFR: at most 2 queries per list request; keyboard-focusable cards with a visible focus ring.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1, E-6): GIVEN any page WHEN the child taps "Life Science" (second item) THEN `/life-science` opens and that nav item is active.
- AC-2 (US-2, FR-2, BR-1, BR-2): GIVEN the seeded courses WHEN the list loads THEN only published courses appear, oldest first, each with name, topic, age, stars, minutes and lessons.
- AC-3 (US-3, FR-3, E-3): GIVEN `lang=vi` and a course missing a VI field WHEN the list loads THEN the VI fields show and the missing one falls back to English.
- AC-4 (E-1, E-2): GIVEN more courses than one page WHEN `?page=99` or `?page=abc` is opened THEN the last page or page 1 shows.
- AC-5 (E-5): GIVEN the API returns 500 WHEN the page loads THEN the error message and "Try again" show.
- AC-6: GIVEN no published courses WHEN the page loads THEN the empty message shows.
- AC-7 (E-4): GIVEN a broken cover WHEN the card renders THEN the alt text is visible.
- AC-8 (FR-4, BR-4): GIVEN the 4 seeded courses WHEN the list loads THEN each card shows its own cover and its alt text in the chosen language.
- Success metric: none defined.

## 9. Test plan

- T-1 (AC-2): API · the 4 seeded courses -> all published, oldest first, `lessonCount` matches the seeded lessons.
- T-2 (AC-3): API · `lang=vi` and `lang=fr` -> translated fields; a field missing in a translation falls back to English.
- T-3 (AC-4): API · `pageSize=1&page=99` -> clamped to the last page; UI · `?page=abc` -> page 1.
- T-4: API · `pageSize=0`, `lang=de` -> 400.
- T-5 (AC-1): UI · the nav shows Life Science second and active on `/life-science`.
- T-6 (AC-5, AC-6, AC-7): UI · a mocked 500, an empty list and a broken image -> the matching states.
- T-7 (FR-3): unit · every new message key exists in `en`, `fr` and `vi`.
- T-8 (AC-8): API · each seeded course's `coverImage.url` returns an SVG, `alt` in the requested language; unknown slug -> 404.
- T-9 (BR-4): UI manual · each cover matches the Chemistry Lab cover style and shows its course's story.
- Data: the 4 real seeded courses (no fake data); UI tests use those courses' values as fixtures.

## Open questions

None.

## Decisions

- Q: Course data · A: 4 real starter courses, written in `docs/life-science/` and seeded in EN, FR and VI · Impact: §5 BR-3, §9 data
- Q: Menu spot · A: second, right after Home · Impact: §3, §4, §7 E-6
- Q: Topics · A: plants, animals, human body, ecosystems & life cycles · Impact: §4, §5 BR-2
- Q: Card click · A: "Coming soon" page · Impact: §2, §3
- Q: Covers · A: one flat 2D cover per course, made with the design-object skill and rendered from the front · Impact: §4, §5, §8, §9
- Q: Cover style (2026-11-28, after review) · A: the pipeline's boxy look did not match the app, so the covers are hand-drawn SVG in the Chemistry Lab cover style instead · Impact: §4, §5 BR-4, §9 T-9
- Default: list page only; detail page in a later spec.
- Default: no search or filters in v1.
- Default: 12 per page, oldest first, as the Chemistry Lab.
