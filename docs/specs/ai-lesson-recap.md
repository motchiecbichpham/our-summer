# Pin's Recap: a recap video for each AI lesson

Status: Approved · 2026-12-04

Builds on:
- [AI Basics spec](ai-basics.md): the 9 lessons, their seeded `recall` questions and the recall rounds.
- [Lab learning loop spec](lab-learning-loop.md): the recall rules (1, 3 and 7 days, 10 stars per fully right round, no answer before the student answers).
- [Mission coach spec](practice-coach.md): Pin, the 3D coach. It listed voice as out of scope; this spec adds narration only inside the recap, not in the coach bubble.
- [Images](../data-model/images.md): media is served by the API, never from `client/public/`.

## 1. Overview, problem and goals

**Problem:** the "Remember it?" recall for AI Basics is 2 text questions on the lesson page. Students aged 11–15 get it after 1, 3 and 7 days, so they are answering cold, with nothing to bring the lesson back first. Reading questions is also the least engaging format in an app built on doing things.

**Goal:** each AI Basics lesson gets a narrated recap of about 60 seconds. Pin tells the lesson's story again and stops twice for the student to answer that lesson's recall questions. The recap is a second way to do a recall round, alongside the text form.

**Learning approach:**
- Retrieval practice and spacing: the recap uses the same 1, 3 and 7 day rounds as text recall.
- Generation effect: the student answers before the story continues.
- Dual coding: picture and narration together.

## 2. Scope and out of scope

**In:**
1. One recap for each of the 9 AI Basics lessons, in EN, FR and VI.
2. The recap is a scene the app draws live: Pin, the existing 3D coach, animated in time with narration audio and captions. It is not a recorded video file.
3. Each recap stops at 2 points, and each stop asks one of the lesson's 2 seeded recall questions.
4. Answers are checked and rewarded exactly like text recall: 10 stars for a round with both answers right, 3 rounds at most.
5. Captions are always available, and a full transcript can be opened.
6. A recap can be watched again after the lesson is finished, with no stars.
7. An authoring step:
   - A script is drafted with an AI tool from the lesson's seeded hook, big idea, What ifs and recall.
   - A person reviews it, and a native speaker reviews the FR and VI text.
   - The narration is generated with an AI voice and reviewed.
   - Only then is the recap seeded.

**Out:**
- Generating scripts, voice or video while a student is watching.
- Any chat, or the student talking to Pin.
- Microphone, camera, or recording the student.
- Avatars of real people (no HeyGen-style presenters).
- Students making their own videos.
- Downloading or sharing recaps.
- Recaps for Chemistry Lab experiments or cases. That would be a later spec.
- Voice in Pin's coach bubble during missions.

## 3. User stories and flows

- **US-1:** As a student with a recall round due, I want to watch a short recap that asks me the questions along the way, so that I remember the lesson before I answer.
- **US-2:** As a student who prefers reading, or who has no sound, I want captions, a transcript and the text form, so that I can still do the round.
- **US-3:** As a student who already finished a lesson, I want to watch the recap again, so that I can refresh the idea.

**Flow A, main path:**
1. A "Remember it?" chip shows on lesson 4's card, because round 1 is due.
2. The student opens the lesson page. The "Remember it?" block offers **▶ Watch Pin's recap** and **Answer as text**.
3. They press **Watch**. The recap plays with captions on: "Remember our fruit sorter? It called every apple a tomato…"
4. At stop 1 the recap pauses and recall question 1 appears over it. The student picks an answer and presses **Continue**. No right or wrong is shown yet.
5. The narration goes on. At stop 2, question 2 appears and the student answers.
6. The recap ends with the big idea. Both answers are sent, and the results show, with each one's why and the stars ("+10 ⭐" when both are right).
7. The chip disappears. The next round is due in 3 days.

**Flow B, replay:** on a finished lesson with no round due, the lesson page shows **▶ Watch again**. The stops still ask the questions, the answers are checked on the student's device with the same rules, and no stars are given.

## 4. UX/UI design and states

The design follows `docs/design-system.md`: paper card, ink outlines, a pop button, and a Callout for the results.

**Lesson page, "Remember it?" block, when a round is due:**
```text
+--------------------------------------------------+
| REMEMBER IT?                       Round 1 of 3  |
| A 60-second recap with 2 questions.              |
| [ ▶ Watch Pin's recap ]   ( Answer as text )     |
+--------------------------------------------------+
```
On a finished lesson with no round due, the block shows only `( ▶ Watch again )`.

**Recap player:** inside the lesson page, under the block. It is not a separate page.
```text
+--------------------------------------------------+
| Pin's recap · Data is food for AI  [AI voice] ✕ |
| +----------------------------------------------+ |
| |                 [ Pin scene ]                | |
| |                                              | |
| | “Remember our fruit sorter? It called...”    | |  <- captions
| +----------------------------------------------+ |
| ▶ ❚❚  ●───────○───────○──── 0:24 / 1:02   CC  ⧉  |
|        stop 1   stop 2               captions/transcript
+--------------------------------------------------+
```

**At a stop**, the scene dims and the question card covers its lower half:
```text
| QUESTION 1 OF 2                                  |
| Why did the sorter call every apple a tomato?    |
| ( It had never seen an apple )                   |
| ( Apples really are tomatoes )                   |
| ( Its screen was broken )                        |
|                               [ Continue → ]     |
```
- **Continue** is turned off until an option is picked.
- The timeline shows the 2 stops as dots. A dot is filled once its question is answered.
- **Results** (end of the recap): the same callouts as text recall, with ✓ or ✕, the why, and "+10 ⭐ Both right!" or "No stars this time. You'll get another chance in 3 days." A replay shows ✓/✕ and the why only.
- **Controls:**
  - Play/pause, a seek bar, CC on or off (on by default), the transcript (⧉ opens it as a panel under the player), and Close.
  - Seeking past a stop that hasn't been answered jumps back to that stop.
- **Pin:** the existing 3D coach, posed and animated to the narration (nod, point, think). It follows the light or dark theme. There is no real person's face or voice likeness.
- **"AI voice":** a small Pill in the player header. This is transparency, and it matches lesson 8, *Is it real?*.

**States:**
- Loading: the scene placeholder with "Loading the recap…".
- Media error: "We couldn't play the recap. Answer as text instead." with an **Answer as text** button. The round is not used up.
- Closed mid-way: answers already given are kept for this round on this device only. Reopening resumes at the last unanswered stop.
- Signed out: the block shows "Sign in to do the recap", as text recall does today.
- No recap for the lesson in the student's language: only the text form shows.

**Accessibility:**
- Everything works from the keyboard. Space toggles play and pause, ←/→ seek 5 s, and C toggles captions.
- The question card takes focus when it opens, and the options are a radio group.
- The recap is fully usable muted, through captions and on-screen text.
- With reduced motion, Pin stays still and only the narration and captions play.

**Under 640px:** the player is full width. The question card fills the scene, and the controls wrap onto 2 rows.

All interface text above is new message keys in EN, FR and VI.

## 5. Functional requirements and business rules

- **FR-1:** A lesson can have one recap. For each language it stores the narration text, the caption timings, the 2 stop times, Pin's pose cues and the narration audio.
- **FR-2:** The recap is offered in a language only when that language's narration audio exists. With no audio in the student's language, only text recall shows. The English audio is never a fallback.
- **FR-3:** Stop N asks recall question N of the lesson (2 questions, in seeded order). It uses the same text and options as text recall.
- **FR-4:** Answers from a recap are sent through the existing recall check, and the server sees no difference from text recall. Stars, the next due date and the 409 for a round that isn't due all behave as they do today.
- **FR-5:** No right answer, `correct` flag or why reaches the student before both questions are answered (same rule as lab FR-8).
- **FR-6:** Replay on a finished lesson checks the answers on the device with the same rules and sends nothing.
- **FR-7:** Captions and the transcript come from the same stored text as the narration.
- **BR-1:** Stars are given only for a due round: 10 for both right, at most 30 per lesson, shared with text recall. A round done once, in either form, can't be done again.
- **BR-2:** Every recap is real authored content made from the lesson's seeded text and reviewed by a person. Native speakers review FR and VI. No placeholder recaps (CLAUDE.md content rule).
- **BR-3:** The narration voice is an AI voice and is labelled "AI voice" in the player.
- **BR-4:** A recap is about 60 seconds: at least 45 and at most 90 seconds of narration per language.

## 6. API contracts and dependencies

- **`GET /api/ai-lessons/:slug?lang=`** (existing, extended): adds `recap: { durationSeconds: number, stops: number[] (seconds, length 2), cues: { at: number, pose: 'talk'|'nod'|'point'|'think' }[], captionsUrl: string, audioUrl: string, transcript: string, voice: 'ai' } | null`. It is null when the lesson has no recap in that language.
- **`GET /api/ai-lessons/:slug/recap/:lang/audio`** (proposed, public): the narration audio. 404 when there is none. 400 for an unknown `lang`.
- **`GET /api/ai-lessons/:slug/recap/:lang/captions`** (proposed, public): timed captions. Same errors as the audio route.
- **`POST /api/ai-lessons/:slug/recall`** (existing, unchanged): the recap's answers go here.
- **Dependencies:** the AI lesson recall rounds and stars, the "Remember it?" chip in Practice, the Pin 3D coach, translations, and the images rule (media served by the API, nothing in the public folder).

**As built** (differences from the contracts above, kept on purpose):
- Stored in `ai_lesson_recap` (migration `043_ai_lesson_recap.sql`), one row per lesson and language with the audio as `bytea`; the captions are the narration (`[{ start, end, text }]`), and the transcript is joined from them (FR-7).
- `GET /api/ai-lessons/:slug` also returns `replay`: the recall questions with `correctOptionId` and `why`, only when the student finished the lesson, no round is due, and a recap exists. A replay marks answers on the device with `recallMarks`, the same rule the server uses for a due round (`server/src/ai/check.ts`, `client/src/components/aiBasics/aiRules.ts`, checked by `aiRules.contract.test.ts`).
- The media URLs carry `?v=` (the audio's hash) and are cached for a year; captions are served as WebVTT. The client fetches the audio whole, so seeking needs no range requests.
- No recap is seeded yet: the scripts and narration wait for their reviews (see "Open questions"). Authoring and the seed script are in [`docs/recaps/`](../recaps/README.md).

## 7. Edge cases and non-functional requirements

- **E-1:** The audio fails to load → the error state with **Answer as text**, and the round is still due.
- **E-2:** The student closes the recap after stop 1 → nothing is sent and the round stays due.
- **E-3:** The same round is sent twice (two tabs) → the second gets 409, and stars are given once.
- **E-4:** The round stops being due while the recap is open (done as text in another tab) → sending gets 409, and the player shows "This round is already done".
- **E-5:** The student seeks past an unanswered stop → playback jumps back to that stop.
- **E-6:** The interface language is changed mid-recap → the recap restarts in the new language, and answers already given are kept. With no recap in the new language, the player closes and the text form shows the kept answers.
- **NFR-1 (performance):** a recap starts playing within 3 s on a 4G connection. Audio is at most 1.5 MB per language.
- **NFR-2 (accessibility):** captions match the narration word for word, keyboard control is complete, and the WCAG 2.1 AA contrast of the existing tokens is kept.
- **NFR-3 (privacy):** no microphone or camera access is ever requested. Recap viewing is not stored. Only the recall answers are stored, as today.

## 8. Acceptance criteria and success metrics

- **AC-1 (US-1, FR-3, FR-4):** GIVEN round 1 of lesson 4 is due WHEN the student answers both stops correctly in the recap THEN the results show both ✓, +10 stars are given, and the next round is due in 3 days.
- **AC-2 (FR-5):** GIVEN the recap is at stop 1 THEN no response received so far contains `correct`, `correctOptionId` or `why`.
- **AC-3 (US-2, FR-7, NFR-2):** GIVEN sound is muted WHEN the recap plays THEN the captions show the narration text and both stops can be answered.
- **AC-4 (US-3, FR-6, BR-1):** GIVEN lesson 4 is finished and no round is due WHEN the student watches again and answers THEN they see ✓ or ✕ and the why, no request is sent, and their stars don't change.
- **AC-5 (FR-2):** GIVEN a lesson has EN and FR audio but no VI audio WHEN a VI student opens it THEN `recap` is null and only text recall shows.
- **AC-6 (E-1):** GIVEN the audio route fails THEN "We couldn't play the recap. Answer as text instead." shows, and the text form still lets the student finish the round.
- **AC-7 (E-2, E-3, E-4):** GIVEN the round was done as text in another tab WHEN the recap sends its answers THEN it gets 409, shows "This round is already done", and gives no second stars.
- **AC-8 (E-5):** GIVEN stop 1 is unanswered WHEN the student seeks to 0:50 THEN playback returns to stop 1.
- **AC-9 (E-6):** GIVEN stop 1 is answered WHEN the language changes THEN the recap restarts in the new language with stop 1 still answered.
- **AC-10 (FR-1, BR-2, BR-4):** GIVEN the seeds THEN each of the 9 lessons has a recap with EN, FR and VI text, exactly 2 stops, 45–90 seconds long, and no empty or placeholder text.
- **AC-11 (BR-3):** GIVEN any recap THEN the "AI voice" pill is visible while it plays.
- **AC-12 (NFR-3):** GIVEN a full recap THEN the browser never requests microphone or camera permission.
- **Success metric:** none defined.

## 9. Test plan

- **T-1 (AC-10):** unit, content validation · seeds → 9 recaps, each with EN/FR/VI text, 2 increasing stop times shorter than the duration, a duration of 45–90 s, and captions covering the whole narration.
- **T-2 (AC-1):** API · lesson `data-is-food-for-ai`, round 1 due, both seeded right options → 200, 10 stars, `nextDueAt` in 3 days.
- **T-3 (AC-2):** API · `GET /api/ai-lessons/:slug` with a round due → `recap` and `recall` hold no `correct`, `correctOptionId` or `why`.
- **T-4 (AC-5):** API · a lesson with no VI audio, `lang=vi` → `recap` is null; `lang=en` → `recap` is set.
- **T-5 (AC-7):** API · send round 1 twice → the second returns 409, and one star award row exists.
- **T-6:** API · audio and captions routes → 200 with media for `en|fr|vi`, 400 for `lang=de`, 404 for an unknown slug.
- **T-7 (AC-4):** unit, client · the replay checker gives the same results as the server's recall check on the seeded questions.
- **T-8 (AC-8, AC-9):** unit, client · player state: seeking past an unanswered stop returns to it, and a language change keeps answered stops.
- **T-9 (AC-3, AC-11, AC-12):** UI manual · muted playback with captions, the "AI voice" pill, keyboard-only run, no permission prompts.
- **T-10 (AC-6):** UI manual · block the audio route → the error state, then finish the round as text.
- **T-11 (NFR-1):** UI manual · throttled 4G → playback starts in 3 s or less, and audio files are 1.5 MB or less.

## Open questions

- Deferred: who the native FR and VI reviewers are for the scripts and voice. Needed before seeding, not before building.
- Deferred: the voice provider (ElevenLabs, or Azure / Google TTS for Vietnamese) and its account key. The choice is made in the authoring step; the app only stores the reviewed audio.

## Decisions

- Q: What is the recap made of? · A: a scene the app draws live (Pin, animated with the existing 3D code, scripted as a timed composition, e.g. with Remotion) plus narration audio and captions; no recorded video file and no real-person avatar · Impact: 2, 4, 5 (FR-1), 6, 7 (NFR-1).
- Q: Fallback when a language has no narration? · A: text recall only; English audio is never used as a fallback · Impact: 4, 5 (FR-2), 8 (AC-5), 9 (T-4).
- Q: AI voice or human voices? · A: an AI voice, reviewed, labelled "AI voice" in the player · Impact: 2, 4, 5 (BR-3), 8 (AC-11).
- Q: Replay outside a due round? · A: yes, on a finished lesson, checked on the device, no stars, nothing saved · Impact: 3 (US-3), 4, 5 (FR-6), 8 (AC-4).
- Default: the recap is an alternative to text recall, not a replacement. Both use the same round.
- Default: one recap per lesson. The 2 stops use the lesson's 2 seeded recall questions, which are the same for all 3 rounds.
- Default: viewing is not tracked. Only recall answers are stored.
- Default: v1 covers the 9 AI Basics lessons only.
