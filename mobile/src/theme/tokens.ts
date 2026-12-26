// Light-theme values from client/src/styles/tokens.css, checked by tokens.contract.test.ts.
// Keys are the CSS names without `--` and the group prefix (`--color-surface` is `color.surface`;
// the `--text-*` sizes are `font.*`, bare `--radius` is `radius.default`). Pixels are numbers; rem would convert with a base of 16
// (none is used yet). `space` is `--space-1`..`--space-6`. Only what lists, cards, buttons, pills, forms, states and tab bars need:
// of the `--color-3d-*` only the scenes' sky (the WebView reads the rest from CSS); no shadows or motion. Add more with a screen.
export const tokens = {
  color: {
    bg: '#f4ebe0',
    'bg-2': '#f7efe4',
    sheet: '#f9f2e8',
    card: '#f8f0e6',
    raised: '#fbf7f1',
    line: '#ddd3c5',
    'line-soft': '#e6ddd0',
    'line-strong': '#c6bbac',
    ink: '#1d1b18',
    'ink-2': '#34302b',
    muted: '#6f6961',
    'muted-2': '#8b847a',
    green: '#cfe3b2',
    'green-2': '#b2d491',
    violet: '#e7ddf5',
    amber: '#fbe5bd',
    blue: '#d6e5f6',
    red: '#f8d5cf',
    'red-tile': '#fbebe7',
    'red-tile-line': '#ebbcb3',
    'red-ink': '#8f2a22',
    danger: '#8f2a22',
    success: '#2f8a43',
    'success-ink': '#1f3b1c',
    track: '#b9b0a3',
    // The scenes' sky (docs/specs/mobile-splash-login-home.md): the top of the gradient, behind the art where it ends.
    '3d-liquid': '#a9c9e0',
  },
  space: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32 },
  radius: { sm: 8, default: 12, lg: 14 } as Record<string, number>,
  font: { xs: 10, sm: 12, base: 13, md: 15, lg: 19, xl: 30 },
}

// Not design tokens (tokens.css has neither), so outside the groups the contract test compares.
/** The platform minimum touch target (Apple's 44pt; Android's guideline is 48dp): a platform rule, not a design token. */
export const MIN_TOUCH_TARGET = 44
/** A disabled control's opacity: the web's `.btn:disabled` in components.css. */
export const DISABLED_OPACITY = 0.4
/** What a popup dims the screen behind it with: the web's `--backdrop` (see-through, so not one of the hex colours). */
export const BACKDROP = '#3a2c1c3d'
