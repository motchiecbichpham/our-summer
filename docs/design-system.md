# Design system

The theme and component patterns are adapted from <https://designed-to-scale.vercel.app/#/sharding/1>, an interactive course where each lesson is a diagram you step through. We take the **theme** and the **component patterns** only and will customize them later. Our simulation devices will be **3D**.

The UI preview is `client/src/pages/DesignPreview.tsx`. Run `npm run dev:client` and open <http://localhost:5173/?preview> to see every component, in light and dark mode.

## Look and feel

- **Warm paper:** a beige page with a faint paper grain, and cards that are a little lighter.
- **Ink outlines:** buttons, tags and icon boxes have a dark 1.3–1.5px border.
- **Pop shadow:** primary buttons have a hard offset shadow (`1.5px 2.5px 0`) and move into it when pressed, like a physical button.
- **Pastel tiles:** green, violet, mint, sand, blue, amber and red fills mark meaning (tip, insight, warning, chapter).
- **One monospace font:** JetBrains Mono for everything (it includes Vietnamese and Cyrillic). Headings are weight 800 with tight letter-spacing. Small labels are uppercase.
- **Dark theme:** the same tokens with warm dark values. It follows the OS until the student picks one with the theme toggle.

## Files

| File | What it holds |
| ---- | ------------- |
| `client/src/styles/tokens.css` | All colours, shadows, radii, type sizes, motion and layout sizes as CSS variables (light and dark) |
| `client/src/styles/components.css` | Styles for each component below |
| `client/src/styles/layout.css` | App shell, stage and responsive rules |
| `client/src/index.css` | Font imports, reset and base styles |
| `client/src/components/ui/` | Reusable components |
| `client/src/components/layout/` | `AppShell`, `Stage`, `Topbar` and the header controls |

Always use tokens (`var(--color-…)`) instead of hex values, so the theme can change in one place.

## Page layout

```
┌──────────────────────────── topbar (54px) ─────────────────────────────┐
│ Our Summer                                          [API] [Theme]      │
├────────────┬──────────────────────────────────────────┬────────────────┤
│ sidebar    │ sheet                                    │ rail           │
│ 296px      │  crumb / title / chapter label           │ 376px          │
│            │  subtitle                                │                │
│ chapter    │ ┌ stage ───────────────────────────────┐ │ Goals card     │
│  ├ lesson  │ │ [chip][chip][chip]      [tool][tool] │ │ Tip callout    │
│  ├ lesson  │ │                                      │ │ Insight callout│
│  └ lesson  │ │        simulation (3D later)         │ │ Warn callout   │
│            │ │ legend                               │ │                │
│            │ └──────────────────────────────────────┘ │                │
│            │ Steps timeline  ①──②──③──④──⑤           │ [Back] [Next →]│
└────────────┴──────────────────────────────────────────┴────────────────┘
```

- **1200px and wider:** three columns.
- **960–1199px:** the sidebar is hidden and the sheet and rail remain.
- **Under 960px:** one column, and the page scrolls.

## Components

| Component | Use it for | Options |
| --------- | ---------- | ------- |
| `Button` | Actions | `variant`: `pop` (primary, green), `ghost` (secondary), `tool` (small toolbar) |
| `Card` | Grouped content in the rail | optional `title` (uppercase eyebrow) |
| `Pill` | Tags and chapter labels | `kind`: `tag` or `label`. `tone`: sand, green, mint, violet, blue, amber, red, ink |
| `StatChip` | Live readings over the stage (sensor values, device state) | `status`: `neutral`, `ok` (green bar), `warn` (rust bar). The value animates in when it changes |
| `Callout` | Story and teaching notes | `tone`: `tip` (green), `insight` (violet, real-world facts), `warn` (red, common mistakes), `plain` |
| `Toast` | Short notifications in the bottom-right corner, such as an admin create, save or delete succeeding or failing | `useToast()({ tone, title, detail? })`. `tone`: `success` (green tick, 4 s) or `error` (red, 8 s, read out as an alert). `ToastProvider` in `main.tsx` holds them; at most 4 show, each with a close button, in a stack at most 300px wide. Classes are `notification*` (`.toast` is the simulation's centred message) |
| `Checklist` | Lesson goals and takeaways | items with `done`. Done items get a green tick and turn dark |
| `Timeline` | Steps in a lesson | `steps`, `current`, `onSelect`. Done steps are filled in, the current step is green |
| `LessonList` | Sidebar course tree | chapters → lessons, with active and done states |
| `Stage` | The simulation area | slots: `hud` (chips), `tools` (buttons), `legend`, `children` (the scene) |
| `AppShell` | Page frame | slots: `topbarActions`, `sidebar`, `rail`, `children` (the sheet) |

## How the patterns map to Our Summer

- **Stage:** the 3D IoT scene (house, sensors, heater) goes inside `Stage`. Dragging, dropping and connecting devices happens there.
- **StatChips:** live sensor and device values, such as outside and inside temperature, heater on or off, and soil moisture.
- **Timeline:** the setup process, for example story → add sensor → connect → set rule → test.
- **Callouts:** the storytelling layer. `insight` holds real facts about the place (Oymyakon, rural Vietnam), `warn` holds common setup mistakes and `tip` holds hints.
- **Goals checklist:** what the student must get working to solve the story's problem.

## Still to decide

- Our own brand colours and logo (the current values match the reference site).
- Icon set (the web components use text symbols for now; the mobile app uses Lucide, through `mobile/src/components/ui/Icon.tsx`).
- Styling for the 3D scene: materials and lighting that match the paper look.

## Mobile app

Since 2027-01-01 the mobile app has its own look, from the user's Figma file; the web keeps the one above. Only the app's own interface changes: covers, lab items and toys are still the API's images.

- **Tokens:** `mobile/src/theme/` (`tokens.ts`, `text.ts`, `shadows.ts`, `fonts.ts`) is the only place with colours, sizes and fonts. Headings are Baloo 2, text is Nunito. A tone (sun, coral, purple, green, sky) has a base, a `-soft` background and an `-ink` text colour that reads on it.
- **Parts:** `components/ui/` (buttons, cards, chips, pills, fields), `components/layout/` (`ScenePage`, `DetailPage`, `CoverCard`, `Grid`, `NumberedList`, `TabBar`), `components/brand/` (scenes, Pin, his bubble) and `components/play/` (what the lab and the AI lessons share).
- **A new page:** a `ScenePage` with a scene from `brand/sceneArt.ts`, or a `DetailPage` when it loads one item. A new tab: a line in `navigation/tabs.ts`. A new section on Home: an entry in `components/home/homeSections.tsx`; Home shows one of its items at random.
- **Art:** SVGs in `mobile/assets/art/`, rendered to PNGs by `mobile/tools/render-art.sh`. Interface art only, never content.
