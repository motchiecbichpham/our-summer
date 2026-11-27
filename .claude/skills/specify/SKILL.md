---
name: specify
description: Write a feature spec with 9 fixed sections (problem, scope, stories and flows, UX/UI design and states, requirements, API contracts, edge cases, acceptance criteria, test plan), clarify remaining gaps with the user in the same run (up to 5 questions with recommended options), record decisions, get approval, then save the approved spec to spec.local.md. Use right after a clarification step (with or without a clarification file) when the user wants a spec before building.
model: opus
effort: medium
---

# Specify (draft + clarify)

The user owns every decision: you draft and propose, they decide. Invoking this skill counts as asking for a spec: it overrides any "no spec files" rule in `CLAUDE.md` and the spec length cap in working-mode rules. The draft is shown in chat; the file `spec.local.md` is written only after approval (section 5).

## 1. Input

This skill normally runs right after a clarification step. A clarification file is NOT required. Use the first source available:

1. A clarification file in the conversation or repo.
2. The clarification output in the conversation (questions asked, answers given, assumptions).
3. The user's feature description.

- Map clarification content into the draft: Goal and Users go to section 1, Scope in/out to section 2, Decisions are copied to Decisions, Unknowns become markers, Assumptions stay labelled as assumptions. Never re-ask anything already answered.
- Read `CLAUDE.md` if present. Skim only existing behaviour and API contracts directly related to the feature.
- Only if there is no clarification and no feature description: ask for a short description and STOP.

## 2. Draft (show in chat, no file yet)

Keep all 9 sections in this order, plain language, numbers instead of "fast", "many", "easy". Aim for about one page, plus the design block in section 4 and the test list in section 9 when they apply. A section that does not apply gets one line: `N/A: <reason>`. Never invent facts: anything unknown becomes `[NEEDS CLARIFICATION: <question>]`.

````markdown
# <Title>

Status: Draft · <YYYY-MM-DD>

## 1. Overview, problem and goals

Problem: who has it, what it is, why it matters. Goal: one sentence.

## 2. Scope and out of scope

In: ... Out: things a reader might assume are included but are not.

## 3. User stories and flows

- US-1: As a <user>, I want <goal>, so that <benefit>.
- Flow (main path): numbered steps from the user's point of view.

## 4. UX/UI design and states

Proposed design (open to change by the user). If the requirements involve any UI, give a detailed plain-text design that a designer can build from later. If there is no UI: `N/A: no UI in this feature`.

Per screen or component:

- Purpose and where it sits in the flow.
- Layout: text wireframe, at most ~60 columns wide:
  ```text
  +------------------------------+
  | Header                       |
  +------------------------------+
  | ...                          |
  +------------------------------+
  ```
- Elements: each with type, exact label or copy, data shown, behaviour on click/submit.
- States: default, loading, empty, error, success, and any other that matters.
- Interactions: transitions, navigation, feedback messages (exact text for key messages).
- Responsive and accessibility notes: only if relevant.

## 5. Functional requirements and business rules

- FR-1: The system <does X>.
- BR-1: <rule with numbers, e.g. limits, ordering, visibility>.

## 6. API contracts and dependencies

Per endpoint: method and path (mark `proposed` if new), purpose, request fields, response fields with types, error cases. Dependencies: existing data, services or screens this relies on.

## 7. Edge cases and non-functional requirements

- E-1: <situation> -> <expected behaviour>. Max 6 (bad input, failure, permissions, concurrency, limits, repeats).
- NFR: only relevant ones (performance, security and privacy, accessibility), each with a number or a clear rule.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1): GIVEN <state> WHEN <action> THEN <observable result>.
- Success metric: only if the user gave one, otherwise `none defined`.

## 9. Test plan

- T-1 (AC-1): <level: unit | API | UI manual> · Given <fake data/setup> -> <expected result>.
- Business-logic tests come first (they are written before the code).
- Data: fake data only, name the seeded or fixture values to use.
- Non-functional checks: only for NFRs that have a number.

## Open questions

## Decisions
````

Rules for the content:

- Every US has at least one AC. Every FR and every E has an AC or is covered by one. Each AC is provable by one concrete test with an observable THEN. Every AC has at least one T in section 9, and every E is covered by a T or an AC.
- Section 4 describes what the user sees and does, not how it is built: no frameworks, CSS, component libraries or code.
- Section 6 stays at interface level: names, types, status codes. No frameworks, libraries, databases, languages, or file, function or table names. Existing endpoints may be cited by path, as read from the code.
- Section 9 names test levels and cases, not test tools or code.
- No plan, tasks or code.

## 3. Clarify (max 5 questions, ONE message)

Ask only about gaps still open after reading the input, and only when the answer would change scope, user-visible behaviour (including UI design choices), data, permissions or an AC. For anything else, pick a sensible default and record it in Decisions as `Default: <choice>`.

- Look for: markers, vague words, untestable ACs, edge cases without expected behaviour, contradictions between sections, missing states or error cases in section 6, UI choices the requirements leave open.
- Order: scope, then user experience, then data, then security, then the rest.
- Each question: one sentence, 2-4 options, the recommended one marked with a one-line reason.
- Use the multiple-choice tool only if it accepts all questions in one call (some tools cap at 4); otherwise plain text, all in one message, and STOP.
- Never answer your own questions. If the user is unavailable, list your assumptions in Open questions.

## 4. Record

- Add each answer to Decisions as `Q: ... · A: ... · Impact: <sections>`. Replace the matching markers with the decided content.
- Ask a second round (max 5 questions) only if the answers expose a critical new ambiguity. Two rounds maximum.

## 5. Approve and deliver

Ready means no `[NEEDS CLARIFICATION]` remains, or the user explicitly deferred it (move it to Open questions as `Deferred: <reason>`). Show a summary of at most 8 lines: scope in/out, counts of US, FR, AC and T, decisions, deferred items. Set `Status: Approved` only after the user explicitly confirms.

After approval:

- Write the full approved spec to `spec.local.md` at the project root (overwrite if it exists). Write nothing before approval.
- Run `git check-ignore spec.local.md`. If it is not ignored, tell the user and suggest adding `*.local.md` to `.git/info/exclude`. Do not change git config or ignore files yourself.

Do not invoke other skills. Report the file path and status. **STOP.**
