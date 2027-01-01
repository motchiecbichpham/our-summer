# AI Basics

Status: Approved · 2027-01-01 (replaces the 9 lessons of 2026-12-02)

## 1. Overview

**Goal:** a curriculum of 27 lessons, 9 for each age level, that teaches children how AI works and how to live with it well. Each lesson is a small game followed by practice. No camera, nothing personal uploaded, no real chatbot: the "AI" is a small, predictable rule set on authored examples.

**Source:** the 8 units follow the chapters of "My child, the AI and I" (ai4family.eu, CC BY-SA 4.0). The text is our own; the list page credits the book. Its unsourced figures and its pictures are not used.

## 2. Curriculum

The same 8 units come back at every level and go deeper. Unit 1 has two lessons. Levels are the student's age range (`age_group`); AI Basics opens at it (Secondary when unknown) and never locks the others.

| Unit | Primary | Secondary | High school |
|---|---|---|---|
| 1. What is AI? | Tool or friend? (sort) | Can, can’t, partly (sort) | Trust it or check it? (sort) |
| 1. What is AI? | Teach the parrot machine (train) | Feed the machine (train) | Why chatbots make things up (next-word) |
| 2. Learning with AI | Try first, then ask (story) | The perfect essay (story) | Study partner (sequence) |
| 3. Real or not? | Who told you that? (sort) | Stuck in the feed (train) | Investigate a deepfake (story) |
| 4. My data | Keep it or share it? (sort) | The curious chatbot (story) | The data puzzle (sort) |
| 5. Is it fair? | The picky robot (train) | The unfair game (train) | Should AI decide? (sort) |
| 6. Creating with AI | My idea, AI’s help (story) | Whose story is it? (sort) | Credit and copyright (story) |
| 7. Balance and rules | My evening plan (sequence) | My AI rules (sort) | Designed to keep you there (sort) |
| 8. Shaping the future | Invent a kind AI (sort) | Build it in order (sequence) | The design brief (story) |

## 3. Method

| | Primary | Secondary and High school |
|---|---|---|
| Order | A worked example ("Watch one first"), then the activity | A guess before the key moment, the activity, then why |
| Answers in practice | 2 choices | 3 choices |

After the activity, at every level: 2 What ifs, the big idea, practice, "Remember it?" after 1, 3 and 7 days, and a real-life mission away from the app. Lesson lengths are estimates, to test with children.

**To measure:** the share of practice questions right the first time (`ai_practice_answer.first_correct`) and the 7-day recall, per lesson. Weak lessons get rewritten.

## 4. Activities

| Mode | The student | Mistake | Done |
|---|---|---|---|
| sort | puts cards in bins | a card in a wrong bin | every card is in its right bin |
| train | chooses the examples, then tests the machine (nearest example) | none | the score reaches the target |
| sequence | orders steps and runs them | a failed run | a run reaches the goal |
| next-word | builds sentences from a word table | none | every sentence is complete |
| story | chooses what happens in each scene | a choice that isn't `good` | every scene has its good choice |

The rules are in `server/src/ai/check.ts` and `client/src/components/aiBasics/aiRules.ts` (shared with mobile); `aiRules.contract.test.ts` checks they agree. Red and green always come with ✕ and ✓, and everything works by tap or keyboard. The guess comes before the last card, the first test, the first run, the last word or the last scene.

## 5. Practice

- **Every lesson says what it is for.** `goal` ("What you'll learn") and `task` ("Your task": what to do and when it is done) are on the lesson page and the intro; the task stays above the work area; the big idea is on the done screen and at the end of a practice
- **Every practice item answers a written `question`,** the same one for the whole set, shown above the item (also in the mix). Each answer, and each Sort bin, has a `means` line saying when it is the right one. Write it so that two careful readers would pick the same answer; if they wouldn't, replace the item
- **A lesson's practice** opens when the lesson is finished: 8 new questions, 3 with a hint, then 5 alone. The reason is shown after each answer. A question missed the first time comes back once at the end.
- **The mix** opens when 2 lessons of a level are finished: 8 questions from them, the missed ones first, neighbours from different lessons, no hints.
- Practice never locks a lesson and never gives or takes stars.

## 6. Rules kept from the lab learning loop

- The list and lesson pages are public; the activity, guess, What ifs, recall and practice need sign-in.
- Stars come only with the save that finishes an attempt, by the existing award rules. A What if never changes the attempt.
- Recall: 3 rounds, 24 h after the first finish, then 3 and 7 days; both answers right earns 10 stars.
- Content is in English with FR and VI translations, and falls back to English field by field. `validateAi.ts` checks the seeds.

## 7. API

Errors follow `api-errors.md`. Types: `server/src/types/aiBasics.ts`.

- `GET /api/ai-lessons?lang=`: every level's lessons, with `level`, `unit`, `number`, status and `recallDue`
- `GET /api/ai-lessons/:slug?lang=`: the lesson, with `goal`, `task`, `workedExample` (Primary), `mission`, `prediction` (null for Primary), `recall`, `next` (in its level)
- `POST /api/ai-lessons/:slug/prediction` `{ optionId }`; `POST /api/ai-lessons/:slug/recall` `{ round, answers }`
- `POST /api/ai-practice/:slug/start`; `GET …/session`; `POST …/session/tick`, `…/session/state`, `…/session/restart`; `POST …/what-ifs/:id` `{ guessOptionId }`
- `GET /api/ai-practice/:slug/items?lang=`: `{ bigIdea, items }`, the practice questions (`bigIdea` is null in the mix), never saying which option is right; 409 until the lesson is finished
- `POST /api/ai-practice/:slug/answers?lang=` `{ itemId, optionId }` → `{ correct, correctOptionId, why }`
- `GET /api/ai-practice/mix?level=&lang=`: `items` is empty until 2 lessons of the level are finished; 400 for an unknown level

## 8. Data

Migration `044_ai_levels.sql` deletes the 9 lessons of 2026-12 with their progress (stars stay in `star_award`) and adds `level`, `unit`, `goal`, `task`, `worked_example`, `mission`, `practice` and the `ai_practice_answer` table. Seeds: `044_ai-primary.sql`, `045_ai-secondary.sql`, `046_ai-high-school.sql`.

## 9. Out of scope

Teacher and parent views, editing lessons in the admin editor, the Pin coach inside lessons, and parental consent for young children, which a public launch needs first.
