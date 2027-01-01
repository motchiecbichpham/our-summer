# Mobile playful redesign: design

Approved in chat on 2027-01-01 ("yes go for it, scalability + reusability"). Source: the Figma file "Our Summer: kid-friendly mobile redesign", page with the 18 mobile screens.

## Why

The app should feel like a playful place for kids, not a form. On mobile only, this replaces the cream, green and JetBrains Mono look of `docs/specs/mobile-splash-login-home.md` and the sideways lab of `docs/specs/mobile-lab-landscape.md`.

## Goals

- Every screen has the Figma look: Baloo 2 titles, Nunito text, white and pale blue sheets, yellow buttons, scenes and Pin.
- Six tabs, icon and label: Home, My labs, Life, AI, Toy box, Me.
- The lab is upright: header, 3D bench, then the shelf as a row under the bench. Dragging, hints, saved progress and the 2D list stay.
- Built from shared parts, so a new screen is mostly composition: tokens, text styles, UI kit, page layouts, art registry.

## Non-goals

- The website, the server and the database don't change. The web keeps its own tokens.
- No new content. Figma's names, numbers and content pictures are examples.

## Rules

- Pictures from the API stay (covers, materials, toys). They are drawn framed, because covers have their own background. Figma's drawings of the same things are not used.
- All text goes through `client/src/i18n/messages.ts` in English, French and Vietnamese.
- Colours, sizes, radii, shadows and fonts come from `mobile/src/theme/`; no hex elsewhere.
- Touch targets stay at least 44 pt; text keeps AA contrast, so coloured text uses the `-ink` tokens.
- Screens Figma doesn't draw (create account, all toys, weekly chart, case studies, Device Hub, empty, loading and error states) use the same parts. The weekly chart opens from Toy box.

## Approaches

1. **Shared kit first, then screens (picked).** Tokens and parts once, screens composed from them. More work up front; later screens are cheap and stay consistent.
2. Screen by screen with local styles. Faster first screen, but the same card and hero would be written many times.
3. Only swap colours and fonts. Cheapest, but keeps the old layouts, so it wouldn't match Figma.

## Structure

- `theme/`: `tokens.ts` (palette, space, radius, type sizes), `fonts.ts`, `text.ts` (text styles), `shadows.ts`, `tabBar.ts`.
- `components/ui/`: controls. `components/layout/`: page shapes (hero and sheet, section, sticky start bar). `components/brand/`: Pin, bubble, scenes.
- `components/brand/sceneArt.ts` is the one list of scenes: adding one is an SVG, a line in `tools/render-art.sh` and a line there.
- Tabs: each has its own stack over the shared detail screens, as today. `/life-science` and `/ai-basics` are the first pages of their tabs. Links from outside still open over Home.

## Left to the builder

Exact spacing on small phones, and how each undrawn screen is composed.
