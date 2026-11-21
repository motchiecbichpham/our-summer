# Feature spec: Home page (header bar, empty body)

Status: built, 2026-11-21. Updated 2026-11-21: nav moved from the header to a side bar, search twice as wide.

## Goal

Build the home page shell: a header bar that matches the reference site's header pattern (<https://designed-to-scale.vercel.app>), with an empty body below it. Later features fill the body.

## Out of scope

- Any body content (lesson list, stage, rail). The body is an empty area with the page background.
- Real search results, translations, routing to other pages, real sign-in (the button is built, the account system is not). The header controls are built, but most of what they do comes later (see each control below).

## Reference: what the header looks like

From left to right, 54px tall, full width:

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ [logo] Our Summer           [🔍 Search lessons & devices…                 ⌘K] [🌐 EN ▾] [☾] [Sign in] │
├──────────────────┬───────────────────────────────────────────────────────────────────┤
│ [📖 Case Studies] │                                                                   │
│  ⚙ Practice       │   page body                                                       │
│  ▣ Device Lab     │                                                                   │
│  ▤ Guides         │                                                                   │
└──────────────────┴───────────────────────────────────────────────────────────────────┘
```

- **Brand:** an ink-coloured logo (an SVG icon with a hard offset drop-shadow) and the name in weight 800, 19px. Part of the name has a green highlighter-pen underline (we use "**Summer**").
- **Main nav (side bar, not in the header):** 4 items stacked in a 220px left side bar under the header, each an icon (17px) and a label. The active item uses the green "pop" button style (ink border, offset shadow). The others have no border.
- **Search button:** 660px wide (twice the reference), aligned right next to the language button, 34px tall. It shrinks when space runs short. It has a search icon, grey hint text and a keyboard hint (`⌘K` on Mac, `Ctrl K` elsewhere).
- **Language button:** a globe icon, the language code and a down arrow. It opens a menu.
- **Theme button:** a 34×34 square with a moon or sun icon. On hover the icon tilts a little.
- **Sign-in button (ours, not on the reference site):** last on the right, in the secondary `ghost` style.
- **Bottom edge:** a 1px strong line and a soft shadow, as in the existing `.topbar` style.

Search, language and theme share one quiet style: a 1.3px warm-grey border, a translucent light fill, 9px corners, and a darker border on hover.

The reference site also shows a "designed by" credit on the far right. We leave it out.

## Requirements

### R1. Layout

- The page is the existing `.shell` frame: a 54px header, and the body fills the rest of the screen height.
- The body is empty: it has no content and shows the paper background with its grain.
- The page has no scrollbar on desktop.

### R2. Brand

- Shows the logo and "Our **Summer**", with the highlighter underline on "Summer".
- Clicking it goes to `/` (the home page).
- The logo is a placeholder SVG (a simple device or house icon in `currentColor`) until we have our own. (Confirmed 2026-11-21.)

### R3. Main nav

- Shown in a 220px side bar on the left, below the header, on screens 1200px and wider. Narrower screens use the ☰ drawer.
- Items, in order: **Case Studies** (active on the home page; renamed from "Learn" by the case study list spec), **Practice**, **Device Lab**, **Guides**. (Confirmed 2026-11-21.)
- The active item uses the `pop` style and has `aria-current="page"`.
- Clicking an item that isn't active does nothing for now. Each one says "Coming soon" in its tooltip (`title`).
- Keyboard: every item can be reached with Tab and has a visible focus ring.

### R4. Search button

- Shows the hint "Search lessons & devices…" and the shortcut (`⌘K` or `Ctrl K`, based on the platform).
- Clicking it or pressing the shortcut opens an empty search dialog with a text field and a "No results yet" message. Esc or clicking outside closes it, and focus returns to the button.
- Real search is out of scope.

### R5. Language button

- Shows the current language code. The default is **EN**.
- Opens a menu with **English** (EN), **Français** (FR) and **Tiếng Việt** (VI). (Confirmed 2026-11-21.) Picking one updates the code shown and saves it in `localStorage` (`our-summer:lang`).
- Translating the interface is out of scope. Picking a language only changes the stored choice.
- The menu closes with Esc, a click outside, or after a choice. It uses `aria-haspopup="menu"` and `aria-expanded`.

### R6. Theme button

- An icon-only button: the moon in light mode and the sun in dark mode, with `aria-label` "Switch to dark theme" or "Switch to light theme".
- Uses the existing behaviour of `ThemeToggle`: follow the OS by default, save the choice in `localStorage` (`our-summer:theme`) and apply it with `data-theme` on `<html>`.
- No flash of the wrong theme on load: a small inline script in `index.html` sets `data-theme` from storage before React renders.

### R7. Sign-in slot

- A "Sign in" button with a user icon, last on the right, in the `ghost` style (34px tall to match the other controls).
- The space is reserved now. Later it becomes the student's profile menu (avatar and name) once accounts exist.
- Clicking it does nothing for now and its tooltip says "Coming soon".
- Under 960px it shows only the user icon, with `aria-label` "Sign in".

### R8. Responsive

| Width | Header |
| ----- | ------ |
| 1200px or more | Everything shown as above |
| 960–1199px | The side bar is hidden and a menu button (☰, 36×36) appears to the left of the brand. Search narrows to 420px |
| Under 960px | Like tablet, but search is just an icon button (34×34) and the language button shows only the globe |

- The menu button opens a drawer from the left (up to 330px wide, 88% of the screen at most), with the main nav items stacked in a 2-column grid. It has a backdrop, closes with Esc, a click on the backdrop or a close button, and keeps focus inside while open.

### R9. Styling rules

- Use only tokens from `client/src/styles/tokens.css`. Add new tokens there if needed (for example `--color-control-line: #b6ac9f`, `--color-control-line-hover: #8f8478`, `--color-control-bg`), with values for dark mode too.
- Works in light and dark themes.
- Respects `prefers-reduced-motion`, as the base styles already do.

## Components

| Component | Location | Notes |
| --------- | -------- | ----- |
| `Topbar` | `components/layout/Topbar.tsx` | New. Takes the header out of `AppShell` |
| `Brand` | `components/layout/Brand.tsx` | Logo and name |
| `MainNav` | `components/layout/MainNav.tsx` | Takes `items` and `activeId`. Used in both the header and the drawer |
| `SearchButton` + `SearchDialog` | `components/layout/` | Uses the native `<dialog>` |
| `LanguageMenu` | `components/layout/LanguageMenu.tsx` | |
| `ThemeToggle` | existing | Change it to an icon-only button styled like the quiet header controls |
| `SignInButton` | `components/layout/SignInButton.tsx` | Placeholder now; becomes the profile menu later |
| `NavDrawer` | `components/layout/NavDrawer.tsx` | Tablet and mobile only |
| `HomePage` | `client/src/pages/HomePage.tsx` | `Topbar` and an empty body. `App.tsx` renders it |

- Icons: use a small inline SVG set in `components/ui/Icon.tsx` (book, settings, window, sheets, search, globe, chevron-down, moon, sun, menu, close, user), 1.8–2px stroke in `currentColor`. No icon library for now.
- The current design-system preview in `App.tsx` moves to `client/src/pages/DesignPreview.tsx` so it isn't lost. Until we add routing, it is reached with `?preview`.

## Acceptance criteria

1. At 1440×900, the home page shows the header exactly as in "Reference" and an empty body, with no scrollbar.
2. Learn is highlighted in the pop style. The other nav items show "Coming soon" on hover.
3. `⌘K` or `Ctrl K` opens the search dialog, and Esc closes it and puts focus back on the search button.
4. After switching the language to Tiếng Việt, the button shows **VI**, and it still shows VI after reloading the page.
5. The theme button switches light and dark, the choice survives a reload, and the page never flashes the wrong theme.
6. At 1024px wide, the side bar is hidden, a menu button appears, and the drawer opens and closes as described in R8.
7. At 375px wide, the header fits on one line without scrolling sideways.
8. The Sign in button is last on the right, shows "Coming soon" on hover, and shrinks to an icon under 960px.
9. Every control can be used with the keyboard alone and has a visible focus ring.
10. `npm run build` and `npm run lint` pass. No raw hex values appear outside `tokens.css`.
