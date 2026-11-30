# Life Science course detail page

Status: Approved · 2026-11-28 · built 2026-11-28

Builds on the [Life Science list spec](life-science-list.md) (cards link to `/life-science/:slug`, today a "Coming soon" page), the [Life Science course data model](../data-model/life-science-course.md) and the [course texts](../life-science/README.md).

## 1. Overview, problem and goals

Problem: a child who taps a Life Science card lands on "Coming soon". They can't see what the course covers, and parents and teachers can't judge if it suits the child. Goal: a page at `/life-science/:slug` that shows the course and its lessons.

## 2. Scope and out of scope

In: the detail page for the 4 seeded courses (header, lesson list, loading, not-found and error states); EN, FR and VI; one new read endpoint.

Out: lesson pages and their content; a start button or lesson links; sign-in gate; progress tracking; social proof; a "Did you know?" facts section; quizzes, 3D and simulations; search; admin editing.

## 3. User stories and flows

- US-1: As a child, I want to see what a course is about and what its lessons are, so that I know what I'll learn.
- US-2: As a parent or teacher, I want the age, difficulty and length shown, so that I can tell if the course suits the child.
- US-3: As a FR or VI user, I want the whole page in my language, so that the child can follow without English.
- Flow (main path):
  1. The child taps a course card on `/life-science`.
  2. The detail page opens with the cover, name, description, meta line and lessons.
  3. "← Back to Life Science" returns to the list, on the same page number.

## 4. UX/UI design and states

One centred column, up to 760px wide. No CTA side bar and no sticky bottom bar.

```text
+--------------------------------------------------+
| header                                           |
+--------------------------------------------------+
| ← Back to Life Science                           |
|   +-- main (max 760) --------------------------+ |
|   | [cover 16:9]                    [Plants]   | |
|   | 20 min · 4 lessons · Primary · ★☆☆         | |
|   | How a seed grows                     (h1)  | |
|   | Follow a bean seed from a tiny seed to a   | |
|   | young plant, and find out what it needs... | |
|   |                                            | |
|   | WHAT YOU'LL LEARN                          | |
|   | ① What is inside a seed                    | |
|   | ② Water wakes the seed up                  | |
|   | ③ Roots go down, the shoot goes up         | |
|   | ④ Leaves make food from sunlight           | |
|   | Lessons are coming soon.          (muted)  | |
|   +--------------------------------------------+ |
+--------------------------------------------------+
```

- Nav: "Life Science" active.
- Back link: "← Back to Life Science" (`life.backToList`). It goes back to the list on the page number the child came from (router state), otherwise to `/life-science`.
- Header: cover with alt text (the alt text shows on a neutral background if the image fails), topic pill, meta line "{n} min · {n} lessons · {age group} · {stars}" (the stars have a hidden text label, as on the card), name as `h1`, short description. `document.title` = "<name> · Our Summer".
- What you'll learn: a section title ("What you'll learn") and an ordered list of lesson titles with numbered circles. The rows are text only, not links or buttons.
- Below the list, the muted line "Lessons are coming soon." (`life.lessonsSoon`).
- States:
  - Loading: a header skeleton and 4 lesson-row skeletons, `aria-busy`.
  - Not found: "We couldn't find this course." plus the back link.
  - Error: "We couldn't load the course." with a "Try again" button that refetches.
  - Success: the page as above.
- New text keys (EN, FR, VI): the section title, `life.lessonsSoon`, the not-found message, the error message.

## 5. Functional requirements and business rules

- FR-1: `/life-science/:slug` shows a published course's header and lessons in the chosen language.
- FR-2: The lesson titles are shown as text, not links. The page has no start button.
- FR-3: All new interface text exists in EN, FR and VI. Course fields and each lesson title fall back to English one by one.
- BR-1: Draft, unknown and malformed slugs all show "not found". A draft is never shown.
- BR-2: Lessons are shown in seed order, numbered from 1. The lesson count on the page equals the count on the card.

## 6. API contracts and dependencies

`GET /api/life-science-courses/:slug?lang=` (proposed)

- Request: `slug` (path, lowercase words joined by `-`), `lang` `en`, `fr` or `vi` (default `en`).
- 200: `{ id: number, slug: string, name: string, shortDescription: string, coverImage: { url: string, alt: string }, topic: string, ageGroup: string, difficulty: number, estimatedMinutes: number, lessons: [{ position: number, title: string }] }`.
- 400: bad `lang`.
- 404: `{ error: "Course not found" }` for an unknown, draft or malformed slug.
- 500: `{ error: "Could not load the course" }`. The details are only logged.

Dependencies: the existing cover endpoint `GET /api/life-science-courses/:slug/images/cover`, the shared detail header, the translation fallback rules and the 4 seeded courses.

## 7. Edge cases and non-functional requirements

- E-1: A draft or unknown slug -> not found.
- E-2: `lang=vi` with a lesson title missing in VI -> that title shows in English, the others in VI.
- E-3: The API is down -> error state; "Try again" refetches.
- E-4: The cover fails to load -> the alt text shows on a neutral background.
- E-5: The page is opened directly (no list state) -> the back link goes to `/life-science`.
- NFR: 1 query per detail request. The back link and "Try again" are keyboard-focusable with a visible focus ring. The lesson list is a real ordered list.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, US-2, FR-1, BR-2): GIVEN `how-a-seed-grows` WHEN the page loads THEN the name, topic pill, "20 min · 4 lessons · Primary · ★☆☆" and the 4 lesson titles in seed order show.
- AC-2 (FR-2): GIVEN the page WHEN it renders THEN the lesson list contains no links or buttons, and "Lessons are coming soon." shows.
- AC-3 (US-3, FR-3, E-2): GIVEN `lang=vi` and one lesson title missing in VI WHEN the page loads THEN the VI text shows and that title is in English.
- AC-4 (BR-1, E-1): GIVEN a draft or unknown slug WHEN it is opened THEN the API returns 404 and "We couldn't find this course." shows.
- AC-5 (E-3): GIVEN the API returns 500 WHEN the page loads THEN "We couldn't load the course." and "Try again" show, and "Try again" calls the API again.
- AC-6 (E-4): GIVEN a broken cover WHEN the header renders THEN the alt text is visible.
- AC-7 (E-5): GIVEN a direct visit WHEN "← Back to Life Science" is tapped THEN `/life-science` opens; GIVEN a visit from list page 2 THEN page 2 opens.
- Success metric: none defined.

## 9. Test plan

- T-1 (AC-1): API · `how-a-seed-grows` -> 4 lessons in seed order, positions 1–4, fields matching the list item.
- T-2 (AC-3): API · `lang=fr` and `lang=vi` -> translated fields; a lesson title missing in a translation -> English.
- T-3 (AC-4): API · a seeded course set to `draft` inside the test, `unknown-slug` and `Bad_Slug` -> 404; `lang=de` -> 400.
- T-4 (AC-1, AC-2): UI · the seeded `how-a-seed-grows` values as a fixture -> meta line, an ordered list of 4 titles with no links or buttons, the coming-soon line, no CTA.
- T-5 (AC-4, AC-5, AC-6): UI · a mocked 404, a 500 and a broken image -> the matching states; "Try again" refetches.
- T-6 (AC-7): UI · the back link with and without router state.
- T-7 (FR-3): unit · every new message key exists in `en`, `fr` and `vi`.
- Data: the 4 real seeded courses only (no fake data); T-3 sets a real seeded course to `draft` in the test database rather than adding a fake one.

## Open questions

None.

## Decisions

- Q: What do "Start the course" and the lesson rows open? · A: no CTA yet; lessons are plain text with "Lessons are coming soon." · Impact: §2, §3, §4, §5 FR-2, §8 AC-2, §9 T-4
- Q: "Did you know?" facts section? · A: not yet · Impact: §2
- Q: Sign-in gate and progress? · A: first answered "sign-in gate, no progress"; since there is no CTA to gate, the gate is deferred to the lesson spec together with the button · Impact: §2
- Q: Social proof in a CTA? · A: no · Impact: §2, §4
- Default: header and states reuse the Experiment detail page; one column, since there is no side bar.
- Default: no new database columns; lessons come from `life_science_course.lessons`.
