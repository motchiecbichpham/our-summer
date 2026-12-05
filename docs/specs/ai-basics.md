# AI Basics

Status: Approved · 2026-12-02

## 1. Overview, problem and goals

**Problem:** students aged 11–15 use AI every day (video feeds, chatbots, photo filters) but have nowhere in Our Summer to learn how it works. Many think it is magic or alive. They also trust what it says without checking, and can't spot AI-made content. The app teaches science through hands-on practice, but has nothing on AI.

**Goal:** a new **AI Basics** tab with 9 short lessons. In each one the student guesses, tries the idea in a small simulation, sees what really happened, changes one thing, and recalls the idea days later. No IoT, no camera, nothing personal uploaded.

**Learning approach:** the same loop as the Chemistry Lab (`lab-learning-loop.md`): hook (curiosity gap) → **Predict** (generation effect) → **Do** (Kolb, learning by doing) → **What happened?** (reflection) → **What if?** (transfer, one variable at a time) → **Remember it?** (retrieval practice and spacing). Stars follow the anti-goals in `achievements.md`: no streaks, no losing stars, no comparing.

## 2. Scope and out of scope

**In:**
1. A new main-menu tab **AI Basics** with a lesson list, a lesson page and a lesson activity page. All 9 lessons and all 5 modes are released together.
2. 9 lessons, each with a mode:

| # | Lesson | Mode | Activity |
|---|---|---|---|
| 1 | Is it AI or not? | Sort | Sort 8 everyday things into "Follows fixed rules" / "Learned from examples" |
| 2 | Robots need exact instructions | Sequence | Order step cards so the robot makes a sandwich; it does exactly what the cards say |
| 3 | Learning from examples | Train | Teach the machine "blips" vs "blops" from examples, then test it on new shapes |
| 4 | Data is food for AI | Train | Train a fruit sorter with 3, then more examples; compare the test scores |
| 5 | When AI gets it wrong | Train | Train with only orange cats; watch it fail on a black cat; fix the data |
| 6 | Patterns everywhere | Pixels | Paint a picture from 0/1 numbers, then turn your own picture into numbers |
| 7 | Guess the next word | Next word | Build a sentence from the machine's top-3 next words, then a "least likely" one |
| 8 | Is it real? | Sort | Sort illustrated clue cards (drawn, short text, clues such as extra fingers, garbled text, no source; no real photos) into "Made by a person" / "Made by AI" |
| 9 | AI and me | Sort | Sort situations into "OK to share" / "Never share" / "Ask an adult first" |

3. A new AI activity engine with 5 modes: **Sort, Train, Sequence, Pixels, Next word**. The rules live on the server and the client, and a contract check keeps them in agreement, as for the lab bench.
4. Reuse of: the mission bar, the feedback box, the intro card, the completion dialog with the stars celebration, the active timer, attempt progress (start, finish, best time), the Practice list, the stars and levels, EN/FR/VI.
5. Predict, 2 What ifs per lesson, and 3 recall rounds per lesson, with the same rules as the lab.
6. Real content for all 9 lessons in EN, FR and VI.

**Out:**
- IoT, sensors and anything on the Device Hub.
- Camera, microphone, uploading photos, or real machine-learning models. The "AI" is a small, predictable rule set that runs on authored examples.
- A real chatbot or LLM inside the lessons (lesson 7 uses an authored word table).
- Teacher or parent views, leaderboards, streaks.
- Editing lessons in the admin editor (seeded content only, for now).
- The Pin coach inside lessons (v1 has only the written one-line explanations and feedback).
- Notifications outside the app.

## 3. User stories and flows

- **US-1:** As a student, I want an AI Basics tab in the menu, so that I can find the lessons.
- **US-2:** As a student, I want to see all 9 lessons with my progress, so that I can choose what to do next.
- **US-3:** As a student, I want to guess before I try, so that I find out whether I really understood.
- **US-4:** As a student, I want to try the idea myself in a small simulation, with feedback on my mistakes, so that I learn by doing.
- **US-5:** As a student who finished a lesson, I want to change one thing and see what happens, so that I learn what causes the result.
- **US-6:** As a student, I want a quick recall check some days later, so that I keep what I learned.
- **US-7:** As a student, I want stars and a celebration when I finish, without losing anything when I'm wrong.

**Flow A, main path:**
1. The student opens **AI Basics** in the menu and sees 9 lesson cards in order.
2. They open lesson 4. The lesson page shows the hook ("Our fruit sorter calls every apple a tomato!"), the big idea, about 10 minutes, and **Start the lesson →** (sign-in gate if signed out).
3. The activity page opens on the intro card. They press **Let's go**. The timer starts.
4. They pick 3 example photos for training. Before the first test run, the guess card asks: "Will 3 examples be enough?" They lock in a guess.
5. They press **Test it**. The machine labels 10 new fruits, with a confidence bar on each: "Score: 4/10".
6. **What happened?** shows "You guessed: yes. It got 4 of 10. Three examples is too little food for a model."
7. They add more examples and test again until the score reaches the target (8/10). The completion dialog opens with stars.
8. The dialog offers **Try a "What if?"**: "What if all 30 examples are red apples?" They guess, run it, and read the why.
9. A day later, a **Remember it?** chip appears on the lesson card. They answer 2 questions and get +10 stars when both are right.

**Flow B, Sort mode (lessons 1, 8, 9):** drag or tap a card, then choose a bin. A wrong bin turns the card red with a one-line why. **Take it out** puts it back on the tray. The lesson is done when every card is in its right bin.

**Flow C, Sequence mode (lesson 2):** put step cards in order and press **Run**. The robot plays the steps literally and stops at the first broken one ("I can't spread butter: the knife is still in the drawer."). Each failed run counts as 1 mistake. The lesson is done when the run reaches the goal.

## 4. UX/UI design and states

**Menu:** a new item **AI Basics** (robot icon) placed after **Chemistry Lab** in the side bar and in the mobile drawer. It is active on every `/ai-basics…` page.

**Lesson list `/ai-basics`:**
```text
+--------------------------------------------------+
| AI BASICS                                        |
| How machines learn, and how to use them wisely   |
| 3 of 9 finished  [▓▓▓░░░░░░]                     |
+--------------------------------------------------+
| [1 cover] Is it AI or not?      ✓ Finished       |
| [2 cover] Exact instructions    ● In progress    |
| [3 cover] Learning from examples  Remember it?   |
| [4 cover] Data is food for AI   ~10 min          |
| ...                                              |
+--------------------------------------------------+
```
- Cards are in lesson order. Each shows the number, cover, title, one-line summary, minutes, and the status (Not started / In progress / Finished), plus the "Remember it?" chip when a round is due.
- Every lesson is open. Order is only suggested, through the "Next lesson" link.
- Signed out: the cards show no status, and the progress line reads "Sign in to save your progress".
- States: loading (card skeletons), error ("We couldn't load the lessons. Try again" + **Try again**). The list is never empty because the 9 lessons are seeded.

**Lesson page `/ai-basics/:slug`:**
```text
+--------------------------------------------------+
| ← AI Basics        Lesson 4 of 9 · ~10 min       |
| Data is food for AI                [cover]       |
| Hook: "Our fruit sorter calls every apple..."    |
| THE BIG IDEA (folded until finished)             |
| [ Start the lesson → ]  /  [ Continue → ]        |
| REMEMBER IT? (when due)                          |
| Next: Lesson 5 →                                 |
+--------------------------------------------------+
```
- The big idea stays folded until the lesson is finished or the guess is locked, so the guess isn't spoiled. Recall works as in the lab.

**Activity page `/ai-basics/:slug/play`:** a focus page like the case mission, with no side bar.
```text
+--------------------------------------------------+
| ← Exit  Data is food for AI  Step 2/4  ⏱ 03:12   |
+--------------------------------------------------+
| WORK AREA (by mode)                              |
|  Train: [example tray] → [Train] → [Test it]     |
|         test results: 🍎 apple 72% ▓▓▓▓▓▓▓░░░     |
+--------------------------------------------------+
| feedback: ✕ / ! / ✓ one line                     |
+--------------------------------------------------+
```
What the work area shows in each mode:
- **Sort:** a tray of cards and 2–3 labelled bins.
- **Train:** a choice of examples, the training set (count shown), **Train**, then **Test it** with a confidence bar per test item and a score.
- **Sequence:** step cards, a program slot and **Run**, with the robot playing step by step.
- **Pixels:** a grid of up to 12×12 with the number grid beside it. Tapping a cell flips 0/1 in both.
- **Next word:** the sentence so far and 3 word buttons with their likelihood in %.

The guess card covers the work area before the key moment (for each mode: the last card, the first **Test it**, the first **Run**, the last row, the last word). The timer pauses while it's open.

- **States:** loading, error (with **Try again**), "Coming soon" for a lesson whose activity isn't seeded, restart ("Start again?" with the best time), and done (completion dialog).
- **Accessibility:** everything works by tap or keyboard, as an alternative to dragging. Confidence and scores are shown in text, not only as bars. Red and green always come with ✕ and ✓.
- **Under 640px:** the work area fills the screen, and trays become horizontal strips.

## 5. Functional requirements and business rules

- **FR-1:** The menu shows **AI Basics** for everyone, signed in or not.
- **FR-2:** The list and lesson pages are public. The activity, guess, What if and recall need sign-in (same gate as the lab).
- **FR-3:** The engine decides each mode's errors and when it's done, on the server and on the client, with the same results on the same input.
- **FR-4:** Train mode: the machine labels each test item by the nearest training example, using the authored features of each item (colour, shape, size…). Same training set in, same labels and score out. The score is the number of right labels out of the test set.
- **FR-5:** Saving the state returns progress, done, and stars only on the save that finishes the attempt (as in the lab).
- **FR-6:** Finishing an attempt gives stars through the existing award rules (first finish, improved time or mistakes). Replays without improvement earn none.
- **FR-7:** Predict, What if and Remember it? work as in the lab learning loop. A What if never changes the attempt's state, time, mistakes or stars.
- **FR-8:** The Practice list shows AI lessons that were started or finished, with **Continue →**, **Practice again** and the recall chip.
- **FR-9:** All interface text is in EN, FR and VI. Lesson content is in English in the main fields with FR and VI translations, and falls back to English field by field.
- **BR-1:** Mistakes: Sort counts a card put in a wrong bin. Sequence counts a failed run. Pixels counts a check with wrong cells. Train and Next word have no mistakes.
- **BR-2:** Done: Sort when every card is in its right bin. Sequence when a run reaches the goal. Pixels when the grid matches the target. Train when the score reaches the lesson's target (for example 8/10). Next word when both sentences are complete.
- **BR-3:** Recall: due 24 h after the first finish, then 3 days, then 7 days. 3 rounds at most. Both answers right earns 10 stars per round, so 30 at most per lesson.
- **BR-4:** Each lesson has exactly 1 prediction, 2 What ifs and 2 recall questions per round, all real authored content. No filler or placeholder items. Lesson 8 uses illustrated clue cards, never real photos.
- **BR-5:** A lesson with no seeded activity shows "Coming soon" on its activity page and is not counted in "x of 9".

## 6. API contracts and dependencies

Built (see "As built" below). Sign-in errors are 401. Error bodies follow `api-errors.md`: 400 for bad query or path, 422 for bad body, 404 for an unknown slug.

- **`GET /api/ai-lessons?lang=`** (public): `{ data: { slug, number, title, summary, mode, minutes, coverUrl, status: 'not_started'|'in_progress'|'finished'|null, recallDue: boolean }[] }`
- **`GET /api/ai-lessons/:slug?lang=`** (public): `{ slug, number, title, hook, bigIdea, minutes, coverUrl, hasActivity, prediction: { question, options, myGuess } | null, recall: { round, questions } | null, next: { slug, title } | null }`
- **`POST /api/ai-lessons/:slug/prediction`**: body `{ optionId, attempt? }` → `200 { myGuess: { optionId, correct }, correctOptionId, why }`. Returns 422 for an unknown option.
- **`POST /api/ai-lessons/:slug/recall`**: body `{ round, answers: { questionId, optionId }[] }` → `200 { results[], stars: StarResult | null, nextDueAt }`. Returns 409 when the round is not due.
- **`GET /api/ai-practice/:slug/session?lang=`**: `{ activity: { mode, items, bins?, steps?, grid?, words?, target }, state, progress, seconds, mistakes, best, learning: { prediction, whatIfs[] } }`
- **`POST /api/ai-practice/:slug/session/tick`**: adds active seconds, as in the lab.
- **`POST /api/ai-practice/:slug/session/state`**: body `{ state }` → `{ progress, done, stars?: StarResult }`. Returns 422 for an invalid state (an unknown item, bin, step or cell).
- **`POST /api/ai-practice/:slug/session/restart`**: starts a new attempt.
- **`POST /api/ai-practice/:slug/what-ifs/:id`**: body `{ guessOptionId, state }` → `{ correct, correctOptionId, why }`. Returns 409 when the lesson isn't finished.
- **`GET /api/ai-lessons/:slug/images/:item`**: cover and item images.
- **`GET /api/practice`** (existing, extended): adds the AI lessons.
- **Dependencies:** sign-in sessions, the stars award and levels, the Practice list, the learning-loop rules, translations, the image serving pattern.

**As built** (differences from the contracts above, kept on purpose):
- No cover or item images: lesson cards and items show emoji, so there is no `coverUrl` and no `/images/` route. Lesson 8's clue cards are illustrated with emoji, never photos (BR-4).
- `POST /api/ai-practice/:slug/start` opens the progress before the session is read, as in the lab.
- The session is `{ lesson, activity, progress, learning }`: the state, time, mistakes and best time are inside `progress` (`AiProgress`), with `stateVersion`.
- `POST …/session/state` takes `{ stateVersion, state, seconds }` and returns 409 with the saved `progress` when another tab saved first; `…/tick` returns `{ activeSeconds, stateVersion }`.
- `POST …/what-ifs/:id` takes `{ guessOptionId }` only: each What if has an authored `state` (the changed run the student watches, or null for a question to think about), sent in the session's `learning.whatIfs`.
- `POST /api/ai-lessons/:slug/prediction` takes `{ optionId }`; the guess is asked again (prefilled) once per attempt on the activity page, and the latest guess wins.
- The rules live in `server/src/ai/check.ts` and `client/src/components/aiBasics/aiRules.ts`; `aiRules.contract.test.ts` checks they agree on `server/src/ai/fixtures.ts`.

## 7. Edge cases and non-functional requirements

- **E-1:** The same lesson is open in two tabs → the last save wins, and the finishing save celebrates once (as in the lab).
- **E-2:** The state names an item, bin or cell not in the lesson → 422, and nothing is saved.
- **E-3:** The same recall round is posted twice → 409 the second time, and the stars are given once.
- **E-4:** The student leaves in the middle of an activity → the state and time are kept. **Continue →** brings them back.
- **E-5:** A FR or VI text is missing → the English text is shown for that field only.
- **E-6:** Train mode with an empty training set → **Test it** is disabled, with "Add at least 1 example first".
- **NFR-1:** Each mode's rules give the same result on the server and the client for every shared fixture.
- **NFR-2:** No camera, microphone or uploads. No personal data in lesson state beyond the user id.
- **NFR-3:** Every activity works by keyboard alone. Colour is never the only signal.
- **NFR-4:** The activity page is interactive in under 2 s on a mid-range phone. It needs no 3D chunk.

## 8. Acceptance criteria and success metrics

- **AC-1** (US-1, FR-1): GIVEN any visitor WHEN they open the menu THEN **AI Basics** shows after Chemistry Lab and leads to `/ai-basics`.
- **AC-2** (US-2, FR-2): GIVEN a signed-in student with lesson 1 finished WHEN they open `/ai-basics` THEN they see 9 cards in order, lesson 1 marked Finished, and "1 of 9 finished".
- **AC-3** (FR-2): GIVEN a signed-out visitor WHEN they press **Start the lesson →** THEN the sign-in gate shows.
- **AC-4** (US-3, FR-7): GIVEN a Train lesson with no guess yet WHEN the student presses **Test it** the first time THEN the guess card opens and the timer pauses until they lock in.
- **AC-5** (US-4, FR-4, BR-2): GIVEN lesson 4 trained on its 3 seeded examples WHEN tested THEN the score is the authored low score (e.g. 4/10) and the lesson is not done. GIVEN a training set that reaches 8/10 THEN the lesson is done.
- **AC-6** (US-4, BR-1): GIVEN lesson 1 WHEN a card goes into a wrong bin THEN it turns red with its why, and mistakes go up by 1.
- **AC-7** (US-4, BR-1, BR-2): GIVEN lesson 2 WHEN a run fails at step 3 THEN the robot stops there with that step's message, and mistakes go up by 1.
- **AC-8** (US-7, FR-5, FR-6): GIVEN a first finish WHEN the finishing state is saved THEN the response has stars and the dialog celebrates. A second save of the same state has none.
- **AC-9** (US-5, FR-7): GIVEN a finished lesson WHEN a What if is run THEN the result shows guess vs real and the why, and the attempt's time, mistakes and stars are unchanged.
- **AC-10** (US-6, BR-3): GIVEN a first finish 25 h ago WHEN both round-1 answers are right THEN +10 stars and round 2 is due in 3 days.
- **AC-11** (FR-8): GIVEN a started AI lesson WHEN the student opens Practice THEN it is listed with **Continue →**.
- **AC-12** (FR-9): GIVEN lang=vi with one missing VI field WHEN the lesson loads THEN that field is in English and the rest is in Vietnamese.
- **Success metric:** none defined.

## 9. Test plan

Business logic first:
- **T-1** (AC-5, NFR-1): unit · seeded lesson-4 examples, training sets of 3 and of the target size → exact labels and scores, equal on server and client.
- **T-2** (AC-6, BR-1, BR-2): unit · lesson-1 cards in right and wrong bins → errors, mistakes, done.
- **T-3** (AC-7): unit · lesson-2 programs (correct, missing step, wrong order) → stop step and message.
- **T-4** (BR-2): unit · lesson-6 grid matching and not matching the target; lesson-7 sentences complete and incomplete.
- **T-5** (NFR-1): contract · every mode on the shared fixtures → the server and client rules agree.
- **T-6** (BR-4): content · seeds → 9 lessons, each with 1 prediction, 2 What ifs, recall questions, FR and VI present, and every item and bin slug valid.
- **T-7** (AC-8, E-1): API · finish lesson 1 → stars once; a repeated save → no stars.
- **T-8** (E-2): API · state with an unknown bin → 422.
- **T-9** (AC-9): API · What if on a finished lesson → result, attempt unchanged; on an unfinished lesson → 409.
- **T-10** (AC-10, E-3): API · recall round 1 at 25 h → +10, next due in 3 days; posted again → 409.
- **T-11** (AC-3): API · session routes signed out → 401.
- **T-12** (AC-2, AC-11): API · list and Practice with a seeded user's progress.
- **T-13** (AC-12, E-5): API · lang=vi with a missing field → English fallback.
- **T-14** (AC-1, AC-4, E-6): UI · menu item, guess card before the first test, **Test it** disabled when empty.
- **T-15** (NFR-3): UI manual · lessons 1, 2, 4, 6 and 7 done by keyboard only.
- **T-16** (NFR-4): UI manual · activity page interactive in under 2 s on a throttled mid-range phone.
- **Data:** only the real seeded lessons. No fake examples.

## Open questions
None.

## Decisions
- Q: Release in phases or all at once? · A: All 9 lessons and all 5 modes at once · Impact: sections 2, 9 (all modes are tested before release)
- Q: Lesson order? · A: Every lesson is open; the order is only suggested ("Next lesson" link) · Impact: sections 4, 5
- Q: Pin coach in lessons? · A: Not in v1; only the written one-line explanations and feedback · Impact: sections 2, 4
- Q: Lesson 8 content? · A: Illustrated clue cards, no real photos · Impact: sections 2, 5 (BR-4)
- Default: ages 11–15, the same as the Chemistry Lab.
- Default: the menu item is called **AI Basics** and placed after Chemistry Lab.
- Default: the "AI" is a nearest-example rule on authored features, not a real model, so it's predictable, testable and private.
- Default: stars, recall and What if follow the lab learning loop rules unchanged.
- Default: lessons 1, 8 and 9 use Sort, lessons 3–5 use Train, lesson 2 uses Sequence, lesson 6 uses Pixels and lesson 7 uses Next word.
