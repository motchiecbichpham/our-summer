# Mobile: splash, sign-in and Home redesign

Status: Approved · 2026-12-25

> The look (fonts, colours, scenes, Home's layout) was replaced on 2027-01-01: `docs/superpowers/specs/2027-01-01-mobile-playful-redesign-design.md`. The flows and rules here still hold.

Source: [mobile review 2026-12-25](../reviews/2026-12-25-mobile-review.md) (reference images `image.png`, `image-1.png` there). Mobile only; UI only.

## 1. Overview, problem and goals

Problem: on a phone, the app opens on a plain blue native splash, then a text-only welcome. Sign-in is a long tabbed form, and Home is one card plus a plain list of sections. A learner aged 8–14 sees no character and no pictures, so the app feels like a form, not a place to play. Pin, the coach, exists on the web as a 3D robot but never appears on mobile except as text in the lab chat.

Goal: give the mobile app a friendly first impression with Pin as its face, and turn Home into a picture grid of learning sections. Today's colours, fonts and tokens stay as they are.

## 2. Scope and out of scope

In:

- A splash with a 2D Pin while the app loads.
- Sign-in and create account redesigned: a Pin hero, then a form sheet, with links in the reference's order.
- Home redesigned: a greeting header, the suggestion as a banner, and a 2-column "Categories" grid with a cover per section.

Out:

- The web app.
- Any API or server change.
- New colours or fonts: the reference's orange, purple and blue are not adopted.
- Guest mode.
- Password reset: still not built (`accounts-sign-in.md`).
- An intro carousel.
- Notifications (the bell).
- XP: Our Summer uses stars.
- The hidden Case Studies and Device Hub sections.

## 3. User stories and flows

- US-1: As a learner opening the app, I want a friendly screen with Pin while it loads, so that I know it's working and who will help me.
- US-2: As a returning learner, I want a short, clear sign-in, so that I get back to learning in a few taps.
- US-3: As a new learner, I want to create an account from the same screen, so that I don't have to hunt for it.
- US-4: As a signed-in learner, I want Home to show today's suggestion and a picture for each section, so that I can pick what to learn by sight.

Flow (main path):

1. The app opens; the splash shows Pin and the app name.
2. Signed out → the welcome screen. Signed in → Home.
3. The learner taps "Sign in"; the sign-in screen opens with Pin at the top.
4. The learner enters an email and password and taps "Sign in"; Home opens.
5. On Home, they tap the banner's button to start the suggestion, or a category card to open that section.

## 4. UX/UI design and states

Colours, radii, spacing and fonts all come from the existing mobile tokens: cream `bg`, green buttons, ink text, the current fonts. The reference images guide only the layout and the order of elements.

**Art (designed first, previewed locally and approved in chat):** one static 2D drawing of Pin, built from the Butter Bot shapes (box head, one big camera eye in a ring, two antennas, blue neck and arms, tread base) with an open smile, and 3 section covers (Life Science, Chemistry Lab, AI Basics) in the same style. Following the second reference (approved 2026-12-25), Pin stands in illustrated scenes: a meadow (sky with rays, clouds, a windmill, hills, trees), a rainbow meadow for sign-in, and a full-screen splash meadow with a path up to Pin, plus 4 floating icon tiles (flask, bolt, atom, magnet). Every colour in the art is an existing token, so the sky is paler than the reference's. The art is interface art shipped with the app, not content: SVG sources in `mobile/assets/art/`, the scenes drawn by `mobile/tools/draw-scenes.py`, all rendered to PNGs by `mobile/tools/render-art.sh`.

### Splash

```text
+------------------------------+
|  sky, rays, clouds           |
|  [flask]            [bolt]   |
|         [ Pin, 2D ]          |
|  windmill, hills    [atom]   |
|        path to Pin           |
|   [■■■■■■□□□□] (busy bar)    |
+------------------------------+
```

- The native splash uses the `blue` colour (the scene's sky behind Pin) and the Pin picture, replacing today's blue background and generic icon.
- An in-app splash takes over with Pin in the same place, so Pin doesn't jump, and draws the splash meadow and tiles around it. It shows no words: a busy bar that slides without counting (real progress can't be measured) sits at the bottom, named "Getting your lab ready…" for screen readers.
- It stays until the fonts are loaded and the session is known. There is no forced minimum time. It fades out in 200 ms, or at once with reduced motion.
- States: loading (as drawn). If the session check finds no network, today's "Can't reach Our Summer" offline screen.

### Welcome (signed out)

The meadow scene fills the top half, with Pin standing on the hills and the 4 tiles around it. Below, a raised sheet (`sheet` colour, top corners `lg`) holds the existing title and body (centred), the "Create an account" button and the link "I already have an account" (new text), which opens sign-in.

### Sign-in and create account

```text
+------------------------------+
| [<]                          |
|  ("Hi again!")   [ Pin ]     |
| +--------------------------+ |
| |     Welcome back!        | |
| | Sign in to keep learning | |
| | EMAIL                    | |
| | [✉  you@example.com    ] | |
| | PASSWORD                 | |
| | [🔒 ••••••••        👁 ] | |
| |                [Forgot?] | |
| | [        Sign in       ] | |
| | New here? Create account | |
| +--------------------------+ |
+------------------------------+
```

- **Order:**
  1. Back button, below the status bar, over the scene.
  2. Pin hero with a speech bubble (its tail points at Pin), in the rainbow scene for sign-in or a shorter meadow for create account; the scene runs under the status bar.
  3. A raised sheet (`sheet` colour, top corners `lg`).
  4. Title.
  5. Subtitle.
  6. Fields, with small uppercase labels and a leading icon.
  7. Password eye toggle.
  8. "Forgot?" link.
  9. Green primary button.
  10. A bottom link that switches mode.
- **The Sign in / Create account tabs go away.** The bottom link switches mode instead: "New here? Create an account" or "Have an account? Sign in".
- **Create-account mode:**
  - Bubble "Hi, I'm Pin!".
  - Title and subtitle are today's `signin.startTitle` and `signin.startBody`.
  - Fields: nickname (with hint), age range (radio chips), email, password (with hint).
  - The privacy line sits under the button.
- **"Forgot?"** shows the "coming soon" note, as on the web.
- **States:**
  - Default.
  - Pending: button reads "Signing in…", fields locked.
  - Field error: red border and message under the field, as today.
  - Notice error: red tile above the button, as today.
  - Email taken: "Sign in instead" link, as today.
- **Accessibility:** the eye toggle keeps its Show/Hide label, Pin is decorative, and the bubble is read once as plain text.

### Home (Learn tab)

```text
+------------------------------+
| (N)  Hi, Mai!                |
|      Let's learn something!  |
| +--------------------------+ |
| | Today's mission    [img] | |
| | Mini volcano             | |
| | ★ 20 stars  ~15 min      | |
| | [ Start ]                | |
| +--------------------------+ |
| Categories                   |
| +-----------+ +-----------+  |
| | [cover]   | | [cover]   |  |
| | Life      | | Chemistry |  |
| | Science   | | Lab       |  |
| +-----------+ +-----------+  |
| +-----------+                |
| | [cover]   |                |
| | AI Basics |                |
| +-----------+                |
+------------------------------+
```

- **Header:** a round badge with the nickname's first letter, then "Hi, {name}!" and one subtitle line. No bell.
- **Banner:** today's suggestion, restyled from the current card, on a `violet` tile.
  - Eyebrow "Today's mission", the title, and the cover on the right.
  - Difficulty and minutes pills, then the stars line.
  - The Start / Continue / Do it again button.
  - The coach marks still ring the banner and its stars line.
- **What do you want to explore?** (2027-01-01; was "Categories"): the heading, then a 2-column grid with one item picked at random from each section.
  - The section's name sits above the card and opens the section's whole list.
  - The card is the one from the section's own list (an experiment, a course); an AI lesson, a row in its list, stands up as a card here. Tapping it opens the item.
  - The pick stays while the app is open and changes at the next launch. Today's mission is not picked again unless it is the section's only item.
  - A section whose list is empty or can't load shows its own cover and subtitle, and opens its list.
  - The "explore" coach mark rings the whole grid.
- **States:**
  - Loading: spinner.
  - Error: error state with retry.
  - No age range yet: the age question replaces the banner; the grid still shows.
  - No suggestion: the "nothing new" text replaces the banner.

## 5. Functional requirements and business rules

- FR-1: The app shows the splash from launch until the fonts are loaded and the session status is known.
- FR-2: The native and in-app splash share the same Pin picture at the same size and place; the native splash's background is the sky colour the in-app scene shows behind Pin.
- FR-3: Sign-in and create account share one screen. The bottom link switches mode and clears errors, as mode switching does today.
- FR-4: Sign-in validation, errors, the pending lock and the redirect to `next` behave as today.
- FR-5: Home shows, in order, the header; then the banner (or the age question, or the empty text); then the explore grid.
- FR-6: The grid shows one random item from each visible section, in this order: Chemistry Lab, Life Science, AI Basics, each under its section's name.
- BR-1: The grid has 2 columns at every phone width from 320 pt up.
- BR-2: All new text goes through `t()`, in EN, FR and VI.
- BR-3: No new colours: every colour is an existing token.

## 6. API contracts and dependencies

N/A: UI only. Home keeps using the existing `GET /api/home` and sign-in keeps the existing auth calls; nothing is added or changed. The only dependency is the approved art (Pin and the 3 covers).

## 7. Edge cases and non-functional requirements

- E-1: The session check takes more than 10 s → the splash keeps its busy bar; the existing request timeout then leads to the offline screen.
- E-2: The keyboard opens on sign-in → the sheet scrolls so the focused field and the button stay visible. The Pin hero may scroll away.
- E-3: A long FR or VI name → the greeting wraps to 2 lines. A card name wraps to 2 lines, then ends with "…".
- E-4: A cover can't be shown → the tinted tile without a picture; the name still shows.
- E-5: Reduced motion is on → no fade, a still busy bar, no Pin movement.
- E-6: Text size is set to 200% → cards grow taller, the grid stays at 2 columns, and no text is clipped.
- NFR:
  - The splash adds no wait: welcome or Home shows within 100 ms of the session being known.
  - Touch targets are at least 44 pt.
  - Text meets AA contrast with the existing tokens.

## 8. Acceptance criteria and success metrics

- AC-1 (US-1, FR-1, FR-2): GIVEN a cold start WHEN the app opens THEN Pin in the splash meadow and the busy bar (named "Getting your lab ready…" for screen readers) show until the session is known, then welcome or Home shows.
- AC-2 (US-2, FR-3, FR-4): GIVEN the sign-in screen WHEN a valid email and password are submitted THEN the button reads "Signing in…", the fields lock and Home opens.
- AC-3 (US-2, FR-4): GIVEN a wrong password WHEN it is submitted THEN the red notice shows above the button and the password is cleared, as today.
- AC-4 (US-3, FR-3): GIVEN sign-in mode WHEN "Create an account" is tapped THEN the nickname and age fields appear, the bubble reads "Hi, I'm Pin!" and earlier errors are cleared.
- AC-5 (US-4, FR-5): GIVEN a signed-in learner with an age range and a suggestion WHEN Home opens THEN the greeting, the "Today's mission" banner and the "What do you want to explore?" heading show in that order.
- AC-6 (US-4, FR-6, BR-1): GIVEN Home WHEN it renders on 320 pt and 430 pt wide screens THEN 3 cards, one item per section, show in 2 columns, and tapping the name "Chemistry Lab" opens the Chemistry Lab list.
- AC-7 (E-4): GIVEN a section whose list is empty or can't load WHEN Home renders THEN its card shows the section's cover and subtitle and opens its list.
- AC-8 (E-5): GIVEN reduced motion WHEN the splash shows THEN nothing animates.
- AC-9 (BR-2): GIVEN FR or VI WHEN each new screen shows THEN no English text appears.
- Success metric: none defined.

## 9. Test plan

- T-1 (AC-4, FR-3): unit · switching mode clears errors and sets the create-account fields and bubble text.
- T-2 (AC-6, FR-6): unit · the category list has the 3 visible sections in order, each with a name, a destination and a fallback cover; the random pick reaches every item and leaves out today's mission.
- T-3 (AC-5): UI component · Home with the "mini volcano" suggestion shows the greeting, the banner, then the grid. With no age range: the age question and the grid.
- T-4 (AC-2, AC-3): UI component · sign-in with mocked auth: success goes to `next`; a wrong password shows the notice and clears the password.
- T-5 (AC-7): UI component · an empty or failing list shows the section's own card.
- T-6 (AC-1, AC-8): UI manual on the iOS simulator and an Android emulator · cold start, then again with reduced motion on.
- T-7 (AC-6, E-2, E-3, E-6): UI manual · 320 pt and 430 pt widths, VI language, 200% text, keyboard open on sign-in.
- T-8 (AC-9): unit · the messages test passes with the new keys in EN, FR and VI.

## Open questions

None.

## Decisions

- Q: How does Pin appear on mobile? · A: One static 2D drawing of Pin, previewed locally and approved in chat before use · Impact: 4, 5, 7
- Q: Guest mode and "Forgot password"? · A: "Forgot?" shows a "coming soon" note; no guest mode · Impact: 2, 4
- Q: Where do the category covers come from? · A: 3 new section illustrations approved in chat. They ship with the app as interface art, because the change is UI only (it replaces the earlier "served by the API" answer) · Impact: 4, 6
- Q: Intro carousel? · A: Not now · Impact: 2
- Q: API changes? · A: None; the spec is UI only · Impact: 6
- Default: the suggestion becomes the banner (the reference's "Daily Challenge"), with stars instead of XP.
- Default: the avatar is a first-letter badge, since accounts have no picture. Home and Profile draw the same `Avatar` (amber, ink ring, upper-cased letter); only the size differs (48 on Home, 104 on Profile).
- Default: no bell or notifications.
- Q: How close to follow the second reference (splash, welcome, sign-in, create account)? · A: Follow its layout and scenes; keep today's font, button border, field style and ink links; scene colours are existing tokens; the splash shows no words · Impact: 4, 5, 8
- Default: the welcome screen keeps its title and body, in a sheet under Pin's scene; "I already have an account" replaces "I already have one → Sign in".
