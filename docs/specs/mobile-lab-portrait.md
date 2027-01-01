# Mobile lab: upright bench

Status: Approved and built · 2027-01-01. Replaces [the landscape bench](mobile-lab-landscape.md). Design: `docs/superpowers/specs/2027-01-01-mobile-playful-redesign-design.md`.

## Screen

The phone stays upright. The lab takes the whole screen (no tab bar) and the page itself never scrolls. From top to bottom:

1. **Top** (`play/PlayTop`): ✕ (read out as "Exit", goes to the previous screen), the experiment's name, the timer, one piece per step (green done, yellow current) and "Step n of m". A What if shows its banner here, with Stop in place of the timer.
2. **Bench**: the 3D bench in a white frame. Short notices sit at its bottom left.
3. **Tools**: Steps, Safety, Start over, Pin on/off. Steps and Safety open a centred popup (✕, a tap outside or Android back closes it).
4. **Sheet** (`LabPanel`): what Pin says, the shelf in one sideways row, and "Help me, Pin". Pin's line is the last move's feedback, a hint, or what to do.

The intro, the guess, "What happened?" and the end each cover the whole screen (`play/PlayCover`, `play/DoneCover`). "Start again?" is a small card over the bench. The AI lessons use the same parts.

## Rules

- With 3D and no screen reader, items are used by hold and drag. Tapping a filled container offers only "Empty and rinse"; tapping anything else does nothing.
- With a screen reader, or without 3D, tapping an item shows its full actions in the shelf's place. Pin's line stays above them, so a warning is never hidden.
- A bench item dropped anywhere on the sheet goes back to the shelf.
- The timer keeps running while a popup is open.
- Leaving by any way brings the tab bar back and keeps the saved bench.
- A lab that is loading, failed or not ready keeps the shared header and the tab bar.
- Large system text: the top stops growing at 1.3 times, the other texts wrap, and the bench gives up height.

Tests: `LabPortrait`, `LabPracticeScreen`, `LabPracticeDrag` and `LabPracticeLearning` in `mobile/src/__tests__/`, and `components/play/play.test.tsx`.
