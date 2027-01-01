// The mobile app's design tokens: the "Colours" variables and sizes of the Figma file "Our Summer: kid-friendly mobile
// redesign" (docs/superpowers/specs/2027-01-01-mobile-playful-redesign-design.md). The web has its own (tokens.css).
//
// Each accent comes in up to four steps: the plain colour (fills), `-deep` (the edge under a solid button), `-soft`
// (a tile behind it) and `-ink` (text and icons on the soft tile or on white; tokens.test.ts checks the contrast).
export const tokens = {
  color: {
    bg: '#f3f9ff',
    surface: '#ffffff',
    line: '#cddcec',
    track: '#e3ebf5',
    ink: '#22304a',
    body: '#43536e',
    muted: '#5a6b86',
    sun: '#ffc93c',
    'sun-deep': '#e39a0b',
    'sun-soft': '#fff0c4',
    'sun-ink': '#7a4d00',
    coral: '#ff7a59',
    'coral-soft': '#ffe1d4',
    'coral-ink': '#a13a1c',
    purple: '#7b5ce0',
    'purple-soft': '#eee8ff',
    'purple-ink': '#6a4bd0',
    green: '#4fbf67',
    'green-soft': '#e0f7d6',
    'green-ink': '#2a6b1d',
    sky: '#cfeeff',
    'sky-soft': '#e4f3ff',
    'sky-ink': '#14568a',
    danger: '#b3261e',
  },
  space: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 32 },
  /** `tile`: icon tiles; `input`: fields; `button`: buttons, bubbles, small tiles; `card`; `sheet`: page sheets; `panel`: the taller sheets. */
  radius: { tile: 14, input: 18, button: 20, card: 24, sheet: 28, panel: 32 },
  /** The type sizes; use them through the text styles in text.ts. */
  font: { tiny: 13, small: 14, label: 15, body: 16, card: 18, button: 20, heading: 22, lead: 25, title: 30, display: 34 },
  shadow: '#21304a',
} as const

export type ColorName = keyof typeof tokens.color

/** The platform minimum touch target (Apple's 44pt; Android's guideline is 48dp): a platform rule, not a design token. */
export const MIN_TOUCH_TARGET = 44
export const DISABLED_OPACITY = 0.45
/** What a popup dims the screen behind it with. */
export const BACKDROP = '#22304a73'
