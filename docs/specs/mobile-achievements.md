# Mobile Achievements: weekly progress

Status: Approved and built · 2026-12-27

> Since 2027-01-01 this page is "Your week" (`/week`), opened from the Toy box tab (`/achievements`), which holds the level, the toys and the star rules. The badge row (AC-5) and `/badges` are gone. Look: `docs/superpowers/specs/2027-01-01-mobile-playful-redesign-design.md`.

## 1. Overview, problem and goals

Problem: the mobile Achievements page is one long page of stars, toys and rules. It doesn't show students (11-15) what they did this week.
Goal: a student sees this week's effort, their daily study time and their next badge on one screen.

## 2. Scope and out of scope

In: the mobile Achievements tab, a Badges screen behind "See all", daily study time recording, EN/FR/VI.
Out: the web Achievements page, star and level rules, new badges, streaks, goals, reminders, comparing students, the calendar icon (the period menu does its job).

## 3. User stories and flows

- US-1: As a student, I want a weekly summary, so that I see what my effort added up to.
- US-2: As a student, I want my study time per day, so that I see when I learned.
- US-3: As a student, I want my badges and the next one, so that I have a goal.
- US-4: As a student, I want an encouraging message, so that I feel like continuing.
- Flow: 1. Open the Achievements tab. 2. Read the week. 3. Tap a day for its minutes. 4. Switch to last week. 5. Tap "See all" for all badges, the rules and recent stars.

## 4. UX/UI design and states

Layout follows the inspiration (a "Progress" screen: weekly card, bar chart, badge row, banner); fonts, colours, header, buttons and tab bar stay Our Summer's.

### Achievements (tab page)

```text
+--------------------------------------+
|             Achievements             |
+--------------------------------------+
| +-- green card --------------------+ |
| | Weekly overview     This week v  | |
| | Study time   Earned    Finished  | |
| | 135          150       2         | |
| | min          stars     missions  | |
| +----------------------------------+ |
| Study time                           |
|               [42 min]               |
|  #              #               60 m |
|  #    #    #    #    #          30 m |
|  #    #    #    #    #    #      0 m |
| Mon  Tue  Wed  Thu  Fri  Sat  Sun    |
|                                      |
| Badges                       See all |
| Level 2 · 150 stars                  |
| +--------+ +--------+ +--------+ +-- |
| | (ring) | | (ring) | | (ring) | |   |
| |  toy   | |  toy   | |  toy   | |   |
| | Duck   | | Top    | | Mouse  | |   |
| | 100 to | | Awake  | | Awake  | |   |
| | go     | |        | |        | |   |
| +--------+ +--------+ +--------+ +-- |
| +-- green card --------------------+ |
| | Keep it up!               [toy]  | |
| | 100 stars to wake Rubber         | |
| | Duck Captain.                    | |
| +----------------------------------+ |
+--------------------------------------+
| Learn  Practice  Achievements  Profile|
+--------------------------------------+
```

- Weekly overview: 3 figures and a period menu, "This week" / "Last week". The choice updates the card and the chart.
- Study time: 7 bars, Monday to Sunday. One bar is highlighted with its minutes in a bubble: today in this week, the busiest day in last week. Tapping a day moves the highlight.
- Badges: a sideways row of the 8 toys: the next one, then earned (newest first), then the rest. The ring shows progress; a full ring is earned, a silhouette is locked. A tile or "See all" opens Badges.
- Banner: the next toy and the text for the state:
  - Studied this week: "Keep it up!" / "{n} stars to wake {name}."
  - Nothing yet this week: "Ready when you are" / "{n} stars to wake {name}."
  - Level 8: "The whole toy box is awake!"
- States:
  - Loading: spinner, "Loading your progress…"
  - Error: "We couldn't load your progress." + "Try again"
  - Offline: the existing offline message + "Try again"
  - Empty week: zeros, flat bars, "No study time this week yet."
  - New student: the same, plus "Open the Chemistry Lab →" in the banner.
- Accessibility: touch targets of at least 44 pt; each bar reads "Thursday, 42 minutes"; each ring reads "{name}: 150 of 250 stars"; highlight never relies on colour alone.

### Badges (new screen)

Header "Badges" with a back button, then today's content unchanged: current level, toy shelf with details, How to earn stars, Recent stars. Same states as today.

## 5. Functional requirements and business rules

- FR-1: The system shows study time, stars earned and missions finished for the chosen week.
- FR-2: The system records active study time per day for labs, AI lessons and case studies.
- FR-3: The system shows study time per day and the minutes of the selected day.
- FR-4: The system shows the 8 badges with progress and opens the Badges screen.
- FR-5: The system shows the banner text matching the student's state.
- BR-1: A week is Monday to Sunday in the phone's time zone. Only this week and last week are offered.
- BR-2: Study time is the existing active timer, with its cap. Reading pages doesn't count. Restarting an attempt never removes recorded time.
- BR-3: Time counts on the day it is saved. Minutes round down; 1-59 seconds shows "< 1 min". The weekly total rounds the sum of seconds, not of days.
- BR-4: Recording starts at release. Earlier days can't be recovered and show 0.
- BR-5: "Finished" counts missions finished for the first time that week; replays don't count.
- BR-6: The chart's top is the busiest day rounded up to the next 30 minutes, at least 30.
- BR-7: No streak or count of consecutive days is shown.

## 6. API contracts and dependencies

- `GET /api/stars/weekly`, signed in.
  - Request: `week` = `this` | `last` (default `this`), `tz` = IANA time zone name (required).
  - 200: `{ data: { weekStart: date, studySeconds: integer, starsEarned: integer, missionsFinished: integer, days: [{ date: date, seconds: integer }] } }`, always 7 days.
  - Errors: 400 bad `week` or `tz`; 401 signed out.
- `GET /api/stars` (existing, unchanged): total, level, 8 levels, recent stars.
- The existing practice time and save requests keep their contracts; they also record daily time.
- Dependencies: the active timer, star awards, toy images, the session.

## 7. Edge cases and non-functional requirements

- E-1: One of the two requests fails -> the error state with "Try again" for the whole page.
- E-2: A session crosses midnight -> each save counts on the day it arrives.
- E-3: The same finished attempt is saved again -> no extra time, stars or missions.
- E-4: The student changes time zone -> weeks are recalculated in the new zone.
- E-5: A finished mission is later removed -> its time, stars and count stay.
- E-6: The student returns to the tab after a mission -> the figures refresh.
- NFR-1: Private: a student can only read their own data. Deleting the account deletes the daily time.
- NFR-2: At a 320 pt width, nothing is cut off except the badge row, which scrolls.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1): GIVEN 135 min, 150 stars and 2 first finishes this week WHEN the page opens THEN it shows 135, 150 and 2.
- AC-2 (US-1, BR-1): GIVEN data in both weeks WHEN "Last week" is chosen THEN the card and chart show only last week.
- AC-3 (US-2, FR-3): GIVEN 42 min on Thursday WHEN Thursday is tapped THEN the bubble shows "42 min".
- AC-4 (FR-2, BR-2): GIVEN 10 min recorded today WHEN the attempt is restarted THEN today still shows 10 min.
- AC-5 (US-3, FR-4): GIVEN 150 stars WHEN the page opens THEN the first badge is Rubber Duck Captain with 100 stars to go, and "See all" opens Badges.
- AC-6 (US-4, FR-5): GIVEN each banner state WHEN the page opens THEN its exact text shows.
- AC-7 (E-1): GIVEN a failed request WHEN "Try again" succeeds THEN the page shows.
- AC-8 (E-2, E-4): GIVEN time saved either side of local midnight WHEN the week is read THEN each part is on its local day.
- AC-9 (E-3, E-5): GIVEN a repeated save or a removed mission WHEN the week is read THEN the figures are unchanged.
- AC-10 (E-6): GIVEN the tab was open before a mission WHEN the student returns THEN the new figures show.
- AC-11 (NFR-1): GIVEN two students WHEN one reads their week THEN none of the other's data is included.
- AC-12 (NFR-2): GIVEN a 320 pt screen WHEN the page opens THEN all 7 days and 3 figures are fully visible.
- Success metric: none defined.

## 9. Test plan

- T-1 (AC-8, BR-1): unit · saves at 23:59 and 00:01, Europe/Paris and Asia/Ho_Chi_Minh -> correct day and week.
- T-2 (BR-3, BR-6): unit · 0 s, 59 s, 42 min, 61 min -> "0 min", "< 1 min", "42 min", chart top 90.
- T-3 (AC-1, AC-2): API · fake student with time and awards in two weeks -> exact totals, 7 days each.
- T-4 (AC-4, AC-9): API · seeded Mini volcano: save, repeat the save, restart, remove -> figures unchanged.
- T-5 (AC-11): API · two fake students -> own data only; signed out -> 401; bad `tz` -> 400.
- T-6 (AC-3, AC-5, AC-6): UI automated · star fixtures at 0, 150 and 1700 stars -> bubble, badge order, banner texts.
- T-7 (AC-7, AC-10): UI automated · fail then succeed; leave and return -> page shows, figures refresh.
- T-8 (AC-12): UI manual · 320 pt phone in EN, FR and VI -> nothing cut off.

## Open questions

None.

## Decisions

- Q: Show a streak, as in the inspiration? · A: No, keep the no-streak rule of `achievements.md` · Impact: 4, 5
- Q: What does the bar chart show? · A: Study time, recorded per day from release · Impact: 2, 5, 6
- Q: Where do the level card, toy details, star rules and recent stars go? · A: On a Badges screen behind "See all" · Impact: 2, 4
- Q: What is the page called? · A: Achievements, as on the web · Impact: 4
- Default: mobile only; the web page is unchanged.
- Default: 7 days, not the 6 in the inspiration.
- Default: "Stars earned" replaces "Words", which the app doesn't have.
- Default: the banner uses the next toy, not new plant and book art.
- Default: no calendar icon; two periods only.
