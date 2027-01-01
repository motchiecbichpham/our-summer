import { type ViewStyle } from 'react-native'

import { tokens } from './tokens'

const shadow = (y: number, blur: number, opacity: string): ViewStyle => ({ boxShadow: `0px ${y}px ${blur}px 0px ${tokens.shadow}${opacity}` })

/** The app's soft shadows; `solidEdge` is the coloured edge under buttons and answers. */
export const shadows = {
  card: shadow(4, 14, '17'),
  chip: shadow(2, 8, '1a'),
  /** Thrown upwards, for bars at the bottom of the screen. */
  bar: shadow(-4, 18, '14'),
} as const

/** A flat coloured edge, `depth` high: it makes a control look pressable. */
export const solidEdge = (color: string, depth: number): ViewStyle => ({ boxShadow: `0px ${depth}px 0px 0px ${color}` })
