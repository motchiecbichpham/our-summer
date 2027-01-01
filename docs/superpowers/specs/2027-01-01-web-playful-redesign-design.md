# Web playful redesign: design

Approved in chat on 2027-01-01. Source: the Figma file "Our Summer: kid-friendly mobile redesign", page "Our Summer web" (16 screens and a component sheet).

## Why

The website should feel like the same playful product as the mobile app. This replaces the web's cream paper look and JetBrains Mono.

## Goals

- The 16 drawn screens follow Figma's layout: Welcome, Sign in, Home, Life Science list and course, Chemistry Lab list, experiment, lab bench, experiment done, AI Basics list and lesson, the Train and Sort games, My labs, Toy box, Me.
- App pages have a white sidebar (brand, six links, level card) and a page header (title or back link; stars, language, theme, avatar).
- The web and mobile share one palette and the same Pin and scene drawings.
- Dark mode stays, with a new night palette: navy surfaces, the same accents.

## Non-goals

- The mobile app, the server and the database don't change. The lab bench that mobile embeds keeps its look.
- No password reset: "Forgot it?" stays a "coming soon" placeholder.
- No new content. Figma's names, numbers and content pictures are examples.

## Rules

- Covers, materials and toys are still the API's images.
- Everything that works today keeps working: 3D bench, hints, saved progress, tour, age question, recent stars, what-ifs, recall, admin.
- All text goes through `client/src/i18n/messages.ts` in English, French and Vietnamese.
- Colours and sizes only through `tokens.css`; text keeps AA contrast in both themes, so coloured text uses the `-ink` tokens.

## Approaches

1. **Shared parts first, then pages (picked).** Tokens, kit and shell once, pages composed from them.
2. Page by page with local styles. Faster first page, but the same card and hero would be written many times.
3. Only swap colours and fonts. Cheapest, but the layouts wouldn't match Figma.

## Builder's calls

- Pages Figma doesn't draw (case studies, Device Hub, admin, simulation, the other AI games, loading, empty and error states) use the same parts.
- Small screens: the sidebar becomes the existing menu drawer and columns stack.
- A signed-out visitor sees no level card or star count.
- Exact spacing between Figma's sizes.
