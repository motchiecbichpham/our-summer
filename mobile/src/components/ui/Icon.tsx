import {
  ArrowLeft,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  Hourglass,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  Package,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  ToggleLeft,
  ToggleRight,
  TriangleAlert,
  Trophy,
  User,
  X,
  type LucideIcon,
} from 'lucide-react-native'
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native'

import { tokens } from '../../theme/tokens'

// The app's one icon set: Lucide (lucide.dev). Every icon goes through here, by what it means, so the set, the stroke
// and the names stay the same everywhere; add a name here before using a new icon.

const ICONS = {
  back: ChevronLeft,
  collapse: ChevronLeft,
  expand: ChevronRight,
  menu: ChevronDown,
  check: Check,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUp: ArrowUp,
  arrowDown: ArrowDown,
  remove: X,
  learn: BookOpen,
  practice: FlaskConical,
  achievements: Trophy,
  user: User,
  mail: Mail,
  lock: Lock,
  globe: Globe,
  edit: Pencil,
  show: Eye,
  hide: EyeOff,
  filters: SlidersHorizontal,
  reset: RotateCcw,
  timer: Timer,
  inProgress: Hourglass,
  steps: ListChecks,
  suggestion: Lightbulb,
  safety: TriangleAlert,
  switchOn: ToggleRight,
  switchOff: ToggleLeft,
  materials: Package,
  kitchen: CookingPot,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

/** Lucide's own stroke; `bold` marks the selected tab. */
const STROKE = { regular: 2, bold: 2.5 } as const
const DEFAULT_SIZE = 20

export type IconProps = {
  name: IconName
  size?: number
  color?: string
  bold?: boolean
  testID?: string
}

/** An icon from the app's set. Decorative: the control or text beside it carries the name. */
export function Icon({ name, size = DEFAULT_SIZE, color = tokens.color.ink, bold = false, testID }: IconProps) {
  const Glyph = ICONS[name]
  return (
    <Glyph
      size={size}
      color={color}
      strokeWidth={bold ? STROKE.bold : STROKE.regular}
      testID={testID}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  )
}

const LEADING_ARROW = /^←\s*/
const TRAILING_ARROW = /\s*→$/

/** Shared texts (also the web's) carry ← and → as characters; the app draws them as icons instead. */
export function splitArrows(text: string): { text: string; back: boolean; forward: boolean } {
  return { text: text.replace(LEADING_ARROW, '').replace(TRAILING_ARROW, ''), back: LEADING_ARROW.test(text), forward: TRAILING_ARROW.test(text) }
}

export type IconTextProps = {
  text: string
  /** Drawn before the text, after a leading ← if the text has one. */
  icon?: IconName
  style?: StyleProp<TextStyle>
  /** The icon's size; it follows the text's colour unless given. */
  iconSize?: number
  iconColor?: string
  /** Caps how far the text follows the system text size. */
  maxFontSizeMultiplier?: number
}

/** A line of text with its icons: `icon` first, and the text's own ← / → as arrows at either end. */
export function IconText({ text, icon, style, iconSize = DEFAULT_SIZE - 2, iconColor, maxFontSizeMultiplier }: IconTextProps) {
  const parts = splitArrows(text)
  const color = iconColor ?? (StyleSheet.flatten(style)?.color as string | undefined) ?? tokens.color.ink
  return (
    <View style={styles.row}>
      {parts.back ? <Icon name="arrowLeft" size={iconSize} color={color} /> : null}
      {icon ? <Icon name={icon} size={iconSize} color={color} /> : null}
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.text, style]}>{parts.text}</Text>
      {parts.forward ? <Icon name="arrowRight" size={iconSize} color={color} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[1] },
  text: { flexShrink: 1 },
})
