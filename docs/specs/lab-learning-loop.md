# Lab learning loop: predict, what if, remember

Status: **Approved 2026-11-30**, built 2026-11-30. The user asked Claude to take the five open calls; the answers are under "Decisions".

Builds on:
- [Experiment detail spec](experiment-detail.md): "What happens and why" and its "Show the answer" fold, which this spec replaces.
- [Experiment practice spec](experiment-practice.md): the bench rules, reactions, "What happened?" and the completion dialog.
- [Achievements spec](achievements.md): `star_award`, `StarResult`, the celebration and the anti-goals (no streaks, no losing stars, no comparing).
- [Translations](../data-model/translations.md): English in the main field, FR and VI in each object's `translations`.

## 1. Overview, problem and goals

Problem: in the Chemistry Lab, students aged 11–15 follow the steps, watch the reaction and read why, but never have to think for themselves. The detail page says "Guess first" but never records a guess, and one click shows the answer. After finishing, the only option is to replay the same goal. Once finished, the answer stays open for good, and nothing brings the idea back later. Students learn the recipe, not the cause, and forget it within days.

Goal: around each lab, students commit to a guess, test what changes the result, and recall the idea after a gap, privately and with nothing to lose.

The learning science, in short: the **generation effect** and the curiosity gap (a committed guess makes the answer stick, most of all when it was wrong), **Kolb's apply step** and transfer (change one thing, see what follows), **retrieval practice** and **spacing** (recall after 1, 3 and 7 days).

## 2. Scope and out of scope

In:
1. **Predict**: a recorded multiple-choice guess, on the detail page and in the lab before the last goal step. "What happened?" compares the guess with the result.
2. **What if?**: 2 challenges per experiment after finishing. Each removes or swaps one shelf item, asks for a guess, runs on the bench and explains the result in one line.
3. **Remember it?**: 2 recall questions on the detail page of a finished experiment, at growing gaps (1, then 3, then 7 days), 10 stars for a round with both right. A quiet "Remember it?" chip on the lab's card in Practice when a round is due.
4. Content for the 4 experiments (mini volcano, red cabbage, elephant toothpaste, rainbow milk) in EN, FR and VI.

Out:
- Case studies and Life Science courses.
- Typed answers marked by an LLM (tap to choose only).
- Notifications, emails or reminders outside the app.
- Streaks, "you'll forget" warnings, anything that takes stars away.
- Teacher or parent views of the answers.
- New effects or new shelf items for What if?.
- Editing the questions in the admin editor (seeded content only, for now).
- Any change to the attempt's time, mistakes, best time or the existing awards.

## 3. User stories and flows

- US-1: As a student, I want to commit to a guess before I see the answer, so that I find out whether I really understood.
- US-2: As a student, I want to see my guess next to what happened, so that the surprise sticks.
- US-3: As a student who finished a lab, I want to change one thing and see what happens, so that I learn what each ingredient does.
- US-4: As a student, I want a quick recall check some days later, so that I keep what I learned.
- US-5: As a student, I want to skip any of this without losing anything, so that it never feels like a test.

Flow A, predict on the detail page:
1. A signed-in student opens an experiment they haven't finished or guessed.
2. "What happens and why" shows the question and its options.
3. They pick one and press **Lock in my guess**.
4. Their pick is marked "Your guess", the right one ✓, and the phenomenon appears.

Flow B, predict in the lab:
1. The student's next add belongs to the last goal step, and they have no guess in this attempt.
2. The guess card covers the bench (the timer pauses). A guess from the detail page is already picked: **Keep it →**. Otherwise **That's my guess →**.
3. The add they were making goes ahead. When the reaction has played, "What happened?" opens with "You guessed it: …" or "You guessed: …. Here's what really happened:".

Flow C, What if?:
1. The completion dialog lists the challenges under **Try a "What if?"**, ✓ on those done.
2. The student picks one, picks a guess, and presses **Try it →**.
3. A fresh bench opens with the change: a removed item is not on the shelf; a swapped item takes the other's place in the steps. A banner ("Trying: <label>", and "Not in this What if: <item>") names the challenge, with **Stop**. No timer, no mistakes, no Pin.
4. When the changed steps are all done, the result card shows their guess, what happened and why. **Back to the results** returns to the dialog.

Flow D, Remember it?:
1. The student finished the experiment at least a day ago and opens its detail page.
2. "Remember it?" shows 2 questions above "What happens and why", and the answer is folded under it.
3. **Check** marks each answer (✓, or the right one and its why). Both right: "+10 Summer Stars". The next check is in 3 days, then 7. **Skip for now** hides the card until tomorrow.

## 4. UX/UI design and states

### 4.1 Detail page: "What happens and why"

```text
+------------------------------------------+
| What happens and why                     |
| Guess first: what will happen when you   |
| pour in the vinegar?                     |
|  ( ) Nothing, it just gets wet           |
|  ( ) Foam rises and pours out            |
|  ( ) It turns hard like a stone          |
|                    [ Lock in my guess ]  |
+------------------------------------------+
```

- Options: a radio group in a `fieldset`, in the seed's order.
- **Lock in my guess** (`pop`): disabled until a pick. Signed out: it becomes **Sign in to guess**, going to the existing sign-in gate.
- Guessed: read-only options, "Your guess" on the pick, ✓ "Right answer" on the right one, then the phenomenon in the `insight` callout. The result line is announced (`aria-live="polite"`).
- Finished with no guess: the options read-only with the right one ✓, the phenomenon open (as today).
- Saving: the button reads "Saving…". Error: "We couldn't save your guess. Try again." with the pick kept.

### 4.2 Lab: the guess card and "What happened?"

```text
+------------------------------------+
| Before you go on…                  |
| What will happen when you pour in  |
| the vinegar?                       |
|  (•) Foam rises and pours out      |
|      Your guess from before        |
|  ( ) Nothing, it just gets wet     |
|  ( ) It turns hard like a stone    |
|                     [ Keep it → ]  |
+------------------------------------+
```

- Covers the bench like the intro card; the timer is paused. Picking another option turns the button into **That's my guess →**.
- Asked once per attempt; **Try it again** asks again with the latest guess picked.
- "What happened?" opens with one line before the phenomenon: "You guessed it: <option> ✓" (`ok` tone) or "You guessed: <option>. Here's what really happened:".

### 4.3 Completion dialog: What if?

```text
| Try a "What if?"                         |
| Change one thing and see what happens.   |
| [ What if there's no dish soap?   ✓ ]    |
| [ What if you use salt instead?     ]    |
```

- Each challenge is a `ghost` button; a done one shows ✓ "Done".
- Picking one shows its question and options inside the dialog, then **Try it →** (disabled until a pick) and **Back**.
- On the what-if bench: a banner "Trying: <label>" with "Not in this What if: <item>", and **Stop**. The lab bar hides the timer, Reset and the coach toggle. The removed item is not on the shelf.
- Result card (over the steps column): the label, "You guessed: <option> ✓/✗", "What happened: <option text of the right answer>", the why, **Back to the results**.
- Saving fails: the result is still shown, with "We couldn't save this one." The card stays not done.

### 4.4 Detail page: Remember it?

```text
+------------------------------------------+
| Remember it?                Check 1 of 3 |
| 1. Which gas makes the bubbles?          |
|    ( ) Oxygen ( ) Carbon dioxide ( ) Air |
| 2. What does the dish soap do?           |
|    ( ) ... ( ) ... ( ) ...               |
|            [ Skip for now ]  [ Check ]   |
+------------------------------------------+
```

- Sits above "What happens and why"; while it shows, that section stays folded ("Answer the check first, or skip it.").
- **Check** (`pop`): disabled until both are answered. Result: ✓ or ✗ per question with "Right answer: …" and the why; then "+10 Summer Stars · Next check in 3 days" or "Next check in 3 days. You'll get there."; after the 3rd: "That was the last check for this lab." Then the answer section opens.
- **Skip for now** (`ghost`): hides the card until the next day (local date, per browser) and opens the answer section. The round doesn't move on.
- Error: "We couldn't check your answers. Try again."

### 4.5 Practice: the chip

On the lab's card in Practice, when a round is due: a small `mint` pill "Remember it?" next to the status. No count, no colour of alarm.

## 5. Functional requirements and business rules

- FR-1: Each experiment can have learning content: 1 prediction question, 2–3 What ifs, 2 recall questions. Every question has 3–4 options and exactly 1 right one, with EN, FR and VI text.
- FR-2: The server keeps one guess per student per experiment (the latest, and whether it was right). A new guess replaces it.
- FR-3: The detail page shows the phenomenon only once the student has a guess, has finished, or has no learning content.
- FR-4: In the lab, the guess is asked once per attempt, before the first add of the last goal step, with the saved guess picked.
- FR-5: "What happened?" opens with the comparison line.
- FR-6: A What if? changes the lab rules with `remove` (items taken off the shelf, and their goal rows) and `swap` (an item replaced by another shelf item in the goal rows). It finishes when every changed goal row is met with no error, and its result is the leading reaction in its `watch` container (the goal reaction if it plays, else the first that plays, else none).
- FR-7: A What if? run touches nothing in the attempt (bench, time, mistakes, best, status, stars). Only "done" and the guess are saved.
- FR-8: The server checks recall answers and guesses; no response carries a right answer before the student has answered.
- BR-1: Round 1 is due 24 h after the first finish; round 2 3 days after round 1 is checked; round 3 7 days after round 2. 3 rounds at most.
- BR-2: A round moves on when it is checked, right or wrong. A skip doesn't move it on. A due round never expires.
- BR-3: A round with both answers right earns 10 stars (`recall-1`, `recall-2`, `recall-3`), at most 30 per lab. Guesses and What ifs earn none.
- BR-4: Replaying the lab doesn't touch the rounds.
- BR-5: Guesses, recall rounds and What-if results are private and are deleted with the account.
- BR-6: Content rules, checked on the seeds: exactly 1 right option per question, unique ids, FR and VI for every text, `remove`/`swap`/`watch` naming items on that experiment's shelf (a swap's target must be a substance), and each What if's `answer` matching what the bench rules give on its reference bench.

## 6. API contracts and dependencies

All errors use `{ error: { code, message, details } }`. `lang=en|fr|vi` (400 otherwise). Unknown experiment: 404.

`GET /api/experiments/:slug` (existing, extended) adds:
- `prediction: { question: string, options: { id: string, text: string }[], myGuess: { optionId: string, correct: boolean } | null, correctOptionId: string | null } | null`. `correctOptionId` only once the student has guessed or finished. `null` when the experiment has no learning content.
- `recall: { round: 1 | 2 | 3, questions: { id, text, options: { id, text }[] }[] } | null`: only when signed in and a round is due.

`POST /api/experiments/:slug/prediction` (proposed, sign-in: 401): body `{ optionId: string, attempt?: number }` (`attempt`: the lab attempt it was asked in). `200 { myGuess: { optionId, correct }, correctOptionId, phenomenon }`. 422 for an unknown option or a bad attempt; 404 when there is no prediction.

`POST /api/experiments/:slug/recall` (proposed, sign-in): body `{ round: 1|2|3, answers: { questionId, optionId }[] }`, every question once. `200 { results: { questionId, correct, correctOptionId, why }[], stars: StarResult | null, nextDueAt: string | null }`. 409 when that round isn't due; 422 for missing, repeated or unknown answers.

`GET /api/lab-practice/:slug/session` (existing, extended; replaces the separate `GET …/what-ifs` of the draft) adds `learning: { prediction: { question, options, myGuess, guessedInAttempt: number | null } | null, whatIfs: { id, label, question, options, remove: string[], swap: { from, to }[], watch: { item, instance }, done: boolean, myGuess: string | null }[] }`.

`POST /api/lab-practice/:slug/what-ifs/:id` (proposed): body `{ guessOptionId, bench }`. The server runs the changed rules on the bench. `200 { correct: boolean, correctOptionId, why }`. 409 when the experiment isn't finished; 422 for an unknown option, a bad bench, or a bench that doesn't finish the What if.

`GET /api/practice` (existing, extended): each experiment entry adds `recallDue: boolean`.

Dependencies: the lab bench rules on both sides and their contract test; the star award insert and `StarResult`; the sign-in gate; the completion dialog; the 4 lab seeds; the content validator.

## 7. Edge cases and non-functional requirements

- E-1: Two tabs guess at once → the last save wins.
- E-2: The same recall round posted twice → the second gets 409; the stars are given once (the award's primary key).
- E-3: Students who finished before this shipped → round 1 is due on 2026-12-01 at the earliest (a fixed date, so running the migration again changes nothing), not at once.
- E-4: A guess whose option no longer exists (content changed) → treated as no guess.
- E-5: Leaving a What-if bench (Stop, or closing the page) → nothing saved; the challenge stays not done.
- E-6: Reduced motion → the What-if reaction shows its end state at once, as the lab does.
- NFR: the extended detail request adds at most 2 queries; no response holds a right answer before the answer (API test); every new control works with the keyboard and announces its result.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1, FR-3): GIVEN a signed-in student with no guess and no finish WHEN they get the mini volcano THEN `prediction` has 3 options, no `correctOptionId`, and the page shows **Lock in my guess** without the phenomenon.
- AC-2 (US-1, FR-2, FR-8): GIVEN that student WHEN they post a wrong option THEN the reply has `correct: false` and the right id, the page marks both, and a reload shows the same.
- AC-3 (US-2, FR-4): GIVEN a saved guess WHEN the student's next add is in the last goal step THEN the guess card opens with that guess picked and **Keep it →**, and the add happens after it.
- AC-4 (US-2, FR-5): GIVEN a wrong guess in the lab WHEN the goal reaction has played THEN "What happened?" starts with "You guessed: <option>. Here's what really happened:".
- AC-5 (US-3, FR-6, FR-7): GIVEN a finished mini volcano WHEN the student runs "no dish soap" to the end THEN the bench plays bubbles, the result shows the guess and the why, and the attempt's time, mistakes and star total don't change.
- AC-6 (US-4, BR-1, BR-3): GIVEN a first finish 25 h ago WHEN the student answers round 1 both right THEN each is ✓, they get +10 stars, and round 2 is due in 3 days.
- AC-7 (US-5, BR-2): GIVEN a due round WHEN the student skips THEN the answer opens, no stars change, and the round is still due.
- AC-8 (BR-1): GIVEN round 3 checked THEN `recall` is null on every later request.
- AC-9 (FR-8): GIVEN no guess and no recall answer THEN no GET response has a `correct` flag, a `correctOptionId` or a `why`.
- AC-10 (BR-6): GIVEN the seeds WHEN the validator runs THEN every experiment's learning content passes, and each What if's reference bench gives its `answer`.

Success metric: none defined. Suggested: the share of finished students who answer round 2 fully right.

## 9. Test plan

- T-1 (AC-9): API · seed user, mini volcano, no guess → no right answer anywhere in the detail or session response.
- T-2 (AC-2, FR-2): API · post a wrong then the right option → `correct` false then true; the detail returns the latest.
- T-3 (BR-1): unit · due rule: round 1 at finish + 24 h; round n+1 at check + 3 d / 7 d; none after 3.
- T-4 (AC-6, BR-3): API · finished 25 h ago (moved back in the test) → round 1 due; both right → 10 stars, next due ≈ 3 d.
- T-5 (E-2): API · the same round twice → 200 then 409; the star total rises once.
- T-6 (AC-7): UI · Skip for now hides the card and opens the answer.
- T-7 (FR-6, AC-5): unit, both sides · each What if's reference bench on the changed rules: the outcome, and that client and server agree (contract test).
- T-8 (FR-7): API · a What-if post leaves the attempt's mistakes, seconds and star total unchanged, and marks it done.
- T-9 (AC-10, BR-6): integration · the validator passes on the seeds; a learning object with 2 right options fails.
- T-10 (AC-1, AC-3, AC-4): UI · the guess on the detail page, the lab guess card, the "What happened?" line.
- T-11 (E-3): integration · the migration gives existing finishers a stored round 1 date (checked by the migration test's schema run).

Data: the 4 real experiment seeds and test users the tests create. No fake content.

## Data (as built)

- `experiment.learning jsonb` (null: none): `{ prediction, what_ifs, recall }`. Each question has `id`, `question`, `options: [{ id, text, correct, translations }]`, `translations`; a What if adds `label`, `remove`, `swap`, `watch`, `answer` (the right option's `effect`), `why`; a recall question adds `why`. Seeded by `server/db/seeds/041_lab-learning.sql`.
- `experiment_learning` (one row per student and experiment): the guess (`guess_option`, `guess_correct`, `guess_attempt`, `guessed_at`), the recall state (`recall_round` 0–3, `recall_due_at`), and `what_ifs` (`{ <id>: { guess, done_at } }`). Migration `041_lab_learning.sql`, which also adds `recall-1..3` to `star_award.award`.

## Content (EN; FR and VI in the seed, **FR and VI to review**)

| Experiment | Prediction | What if? (result) | Recall |
| ---------- | ---------- | ----------------- | ------ |
| Mini volcano | What happens when you pour in the vinegar? | No dish soap (bubbles, no foam) · Salt instead of baking soda (nothing) | Which gas makes the bubbles? · What does the dish soap do? |
| Red cabbage | What colour does cup 4 turn with baking soda? | Vinegar instead of baking soda in cup 4 (pink) · Water instead of baking soda (stays purple) | What makes the juice change colour? · Pink means… |
| Elephant toothpaste | What happens when the yeast goes in? | No dish soap (bubbles, no foam) · No yeast (nothing yet) | What does the yeast do? · Which gas fills the foam? |
| Rainbow milk | What happens when the soapy swab touches the milk? | No dish soap (the colours stay still) · No food colouring (you can't see anything move) | What does the soap break? · Why do the colours keep moving? |

## Open questions

- FR and VI wording, to review with a native speaker (as for the other lab text).
- Should the admin editor edit the learning content? Not in this version.

## Decisions

- Q1: Explain answers, typed (marked by Claude) or tap to choose? · A: tap to choose only: no token cost, no moderation for 11–15 year olds, fully testable · Impact: 2, 4, 5.
- Q2: The recall bonus? · A: 10 stars per fully right round, 30 per lab at most: small next to the 225 per lab, and it doesn't change which levels are reachable · Impact: 5 (BR-3), 8.
- Q3: Where a due recall shows? · A: the detail page, plus a quiet chip on the lab's card in Practice · Impact: 4.5, 6.
- Q4: What-if changes? · A: only what the shelf and the engine already have (remove or swap an item); 2 per lab · Impact: 2, 5 (FR-6), Content.
- Q5: Who writes the questions? · A: Claude drafts EN from each experiment's text and phenomenon; FR and VI marked "to review" · Impact: Content.
- Default: What-if runs are a sandbox (no timer, mistakes, coach or stars), and their bench isn't saved.
- Default: "Skip for now" is remembered in the browser only (a per-viewer convenience) until the next local day.
- Default: the guess's lab attempt is saved, so the lab asks once per attempt across reloads.
- Default: finished before the migration → round 1 due 24 h after it runs.
