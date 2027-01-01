# Design system

Since 2027-01-01 the website and the mobile app share one look, from the user's Figma file ("Our Summer, kid-friendly redesign": pages for mobile and web). The web design is in `docs/superpowers/specs/2027-01-01-web-playful-redesign-design.md`.

See every web component, in light and dark: run `npm run dev:client` and open <http://localhost:5173/?preview> (`client/src/pages/DesignPreview.tsx`).

## Look and feel

- **Sky page, white cards:** rounded (22 to 30px), a soft shadow, no outline.
- **Yellow main button:** a solid edge under it that it presses into. The second choice is white with a grey edge (`ghost`).
- **Tones carry meaning:** sun, coral, purple, green and sky. Each has a base, a `-soft` background and an `-ink` text colour that reads on it (`tokens.test.ts` checks the contrast in both themes).
- **Two fonts:** Baloo 2 for titles and buttons, Nunito for the rest. Both cover Vietnamese.
- **Scenes and Pin:** drawn backgrounds on Welcome, Sign in, Home, the subject banners, the lab bench and the done screen, with Pin and a speech bubble.
- **Night palette:** navy surfaces with the same accents. It follows the OS until the student picks a theme. Scenes stay the same in both themes.
- **Content images are never redrawn:** covers, materials and toys are the API's images.

## Files

| File | What it holds |
| ---- | ------------- |
| `client/src/styles/tokens.css` | Colours (light and night), shadows, spacing, radii, type and layout sizes |
| `client/src/styles/tokens-3d.css` | The colours of the 3D scenes (`--color-3d-*`), also loaded by the page the mobile app embeds |
| `client/src/styles/components.css` | The shared components |
| `client/src/styles/layout.css` | The shell: side bar, header row, drawer, and the responsive rules |
| `client/src/styles/scenes.css` | Scenes, Pin, his bubble and the subject banner |
| `client/src/styles/play.css` | The bar of a mission, lab or AI game, and the done screen |
| The other files in `client/src/styles/` | One page or area each (`start`, `signin`, `detail`, `objects`, `lab`, `aiBasics`, `stars`, `profile`, `hub`, `admin`, ...) |
| `client/src/assets/art/` | Interface art. The `scene-*.svg` files are written by `client/tools/make-scenes.mjs`: edit the script, not the files |

Always use tokens (`var(--color-...)`), never hex values, in the other stylesheets and components.

## Page layout

`PageShell` frames every page:

- `frame="nav"` (default): the side bar (248px: brand, nav, level card), then a header row and the scrolling page.
- `frame="full"`: no side bar (Welcome, and the loading and error states of play pages).
- `frame="bare"`: nothing around the page (Sign in, labs, missions, AI games): the page brings its own bar.

Its header takes `title` (a heading, or the count on list pages) or `back` (a chip to the list). Under 1200px the side bar becomes the menu drawer; on phones the columns stack.

## Components

| Component | Use it for | Options |
| --------- | ---------- | ------- |
| `Button` | Actions | `variant`: `pop` (yellow), `ghost` (white), `tool`. `btn--big` for the one main action, `btn--small` in rows |
| `Card`, `Callout`, `Pill` | Grouped content, notes, tags | `Callout` `tone`: `tip`, `insight`, `warn`, `plain`; `Pill` `tone`: green, mint, violet, blue, amber, red, sand, ink |
| `FactTiles` | Two to four facts with an icon (time, steps, age) | a `tone` per fact |
| `ProgressBar` | How far along | `tone`: green, sun, coral |
| `Icon` | Line icons | `name` |
| `Toast` | Bottom-right notifications, such as an admin save | `useToast()({ tone, title, detail? })`, `tone`: `success` or `error`; at most 4 show. Classes are `notification*` (`.toast` is the play pages' centred message) |
| `Scene`, `SceneBanner`, `Pin`, `PinHead`, `PinSays` (`components/brand/`) | The drawn backgrounds and Pin | `PinSays` is a line from Pin with an optional action; use it for empty states and footers |
| `PlayExit`, `PlayProgress`, `PlayTimer`, `PlayTool`, `DoneDialog` (`components/play/`) | What labs, missions and AI games share | `PlayProgress` draws a segment per step, or one bar over 8 steps |
| `LevelCard`, `StarChip` (`components/stars/`) | The level in the side bar and the stars in the header | read `useStars()`, filled by `StarsProvider` |

## Mobile app

The mobile app follows the same Figma file, with its own token files. Only the app's own interface changes: covers, lab items and toys are still the API's images.

- **Tokens:** `mobile/src/theme/` (`tokens.ts`, `text.ts`, `shadows.ts`, `fonts.ts`) is the only place with colours, sizes and fonts. Headings are Baloo 2, text is Nunito. A tone (sun, coral, purple, green, sky) has a base, a `-soft` background and an `-ink` text colour that reads on it.
- **Parts:** `components/ui/` (buttons, cards, chips, pills, fields), `components/layout/` (`ScenePage`, `DetailPage`, `CoverCard`, `Grid`, `NumberedList`, `TabBar`), `components/brand/` (scenes, Pin, his bubble) and `components/play/` (what the lab and the AI lessons share).
- **A new page:** a `ScenePage` with a scene from `brand/sceneArt.ts`, or a `DetailPage` when it loads one item. A new tab: a line in `navigation/tabs.ts`. A new section on Home: an entry in `components/home/homeSections.tsx`; Home shows one of its items at random.
- **Art:** SVGs in `mobile/assets/art/`, rendered to PNGs by `mobile/tools/render-art.sh`. Interface art only, never content.
