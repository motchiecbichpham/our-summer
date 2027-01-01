import { type TextStyle } from 'react-native'

import { fontFamily } from './fonts'
import { tokens } from './tokens'

const { color, font } = tokens

const style = (family: keyof typeof fontFamily, size: number, lineHeight: number, textColor: string) =>
  ({ fontFamily: fontFamily[family], fontSize: size, lineHeight, color: textColor }) satisfies TextStyle

/** The app's text styles. Spread one into a StyleSheet entry and override only its colour or alignment. */
export const text = {
  /** A page's own title. */
  display: style('title', font.display, 40, color.ink),
  title: style('title', font.title, 36, color.ink),
  /** A question, or the line a moment turns on (a new level). */
  lead: style('title', font.lead, 31, color.ink),
  /** A section's title. */
  heading: style('title', font.heading, 28, color.ink),
  button: style('title', font.button, 26, color.ink),
  cardTitle: style('title', font.card, 23, color.ink),
  body: style('body', font.body, 23, color.body),
  strong: style('strong', font.body, 23, color.ink),
  label: style('strong', font.label, 20, color.ink),
  small: style('body', font.small, 19, color.muted),
  smallStrong: style('strong', font.small, 19, color.ink),
  tiny: style('strong', font.tiny, 17, color.ink),
} as const

/** The title font's own line height (Baloo 2: 1.078 above the baseline, 0.524 below), as a share of its size. */
const TITLE_LINE_RATIO = 1.602

/**
 * A title style for a short text that must sit in the middle of something: a button, a circle, a row with an icon.
 * In a line lower than the font's own, iOS cuts the space above the letters and they sit too high.
 */
export const centred = <T extends { fontSize: number; lineHeight: number }>(titleStyle: T): T => ({
  ...titleStyle,
  lineHeight: Math.ceil(titleStyle.fontSize * TITLE_LINE_RATIO),
})
