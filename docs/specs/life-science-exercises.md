# Life Science exercises

Status: built 2027-01-01 · source: `docs/50 life science exercises by age.pdf`

## Goal

Children find many short activities next to the longer Life Science courses: 50 exercises for ages 3 to 12, on the web and in the mobile app, in EN, FR and VI.

Not in this version: dragging or tapping pictures, saving a child's answers, stars and progress, audio, search, filters by category or difficulty, admin editing.

## Approach

- **Their own table** (chosen). An exercise has a task, an answer and a kind; a course has lessons. Storing exercises as one-lesson courses would mix the two lists and leave the answer and credit nowhere to go.
- **Covers drawn by code and stored in the database** (chosen), like every other cover. No image file is kept in the repo or the client.

## Data: `life_science_exercise` (migration `044_life_science_exercises.sql`)

| Column | Description |
| ------ | ----------- |
| `slug`, `position` | `position` is the number in the PDF, and the list order |
| `name`, `task`, `answer`, `cover_image_alt` | English, with FR and VI in `translations` (field-by-field fallback) |
| `topic` | The 4 course topics, or `living_things` |
| `age_range` | `3-5`, `6-8`, `9-10` or `11-12`, as in the PDF (not the app's `age_group`) |
| `difficulty` | 1 to 3, **within the age range**: 3 at ages 3-5 means hard for that age. Our rating, not the PDF's |
| `kind` | `match`, `choose`, `sort`, `investigate`… |
| `duration_minutes` | Only for investigations with a set time (10 minutes to 7 days) |
| `questions` | What the child answers on the page: `{ type: 'choice', prompt, options, correct }` (right options by position; several = tick all that fit) or `{ type: 'text', prompt, accept }`, with FR and VI in each question's `translations` |
| `credit` | `{ title, people, licence, licenceUrl, sourceUrl, adapted }` |
| `cover_image`, `cover_image_type`, `cover_image_sha256` | As in [images.md](../data-model/images.md) |
| `status` | `draft` or `published` |

## Rules

- BR-1: Only published exercises are listed, counted and served.
- BR-2: Every exercise page shows its credit with the licence and source links. Exercises 11, 12, 14, 21 and 23 adapt a book closely (`adapted`), so their licence requires it, with what was changed.
- BR-3: The written answer stays hidden until the child asks for it or gets every question right. A cover, its alt text and the card never give it away.
- BR-4: Investigations show a note to ask an adult.
- BR-5: Every exercise has questions, to pick or to type. Ages 3-5 only pick. Where the task is open (draw, move, go outside), the questions are about what it teaches.
- BR-6: "Check my answers" works once every question is answered. It marks each question and gives the score; the child can change an answer and check again as often as they like.
- BR-7: A typed answer is right whatever its case, accents, punctuation or leading article, if it is one of the accepted answers.
- BR-8: The check runs on the page (`client/src/lib/exerciseQuiz.ts`, shared with mobile) and nothing is saved, so the API sends the right answers with the questions. If exercises ever give stars, move the check to the server.

## API

| Request | Answer |
| ------- | ------ |
| `GET /api/life-science-exercises?age=3-5,6-8&page=1&pageSize=12&lang=en` | A page of exercises, without the answers. 400 for an unknown age range |
| `GET /api/life-science-exercises/:slug?lang=en` | The exercise with `questions`, `answer` and `credit`. 404 if unknown or draft |
| `GET /api/life-science-exercises/:slug/images/cover` | The cover from the database |

## Screens

`/life-science` has two tabs, Courses and Exercises. `/life-science/exercises` has one choice of age (All ages by default; `?age=` in the web address) above the cards, 12 a page. `/life-science/exercises/:slug` has the cover, category, age, difficulty, kind, task, note, questions with a check button, answer and credit. Both lists and the page have loading, empty, error and not-found states. Shared: `client/src/lib/exerciseText.ts` (labels) and `exerciseQuiz.ts` (checking).

## To check before release

- FR and VI texts, questions and accepted answers need a review by a fluent reader.
- Exercise 23: the PDF could not confirm who funded "A Butterfly Smile". If the book's last pages name a funder, add it to `credits.json`.

## Tests

`lifeScienceExercises.integration.test.ts` (50 rows, all with distinct covers, translations and credits; ages, fallback, drafts), `lifeScienceExercises.test.ts` (bad input), `Exercise.test.tsx` and `exerciseText.test.ts`, `exerciseQuiz.test.ts` (web), `LifeExerciseScreens.test.tsx` (mobile).
