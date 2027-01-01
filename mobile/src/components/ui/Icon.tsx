import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Bot,
  Cake,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CookingPot,
  Cpu,
  Eye,
  EyeOff,
  FlaskConical,
  Footprints,
  Globe,
  GraduationCap,
  Grid3x3,
  Heart,
  House,
  KeyRound,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  Map,
  MessageCircle,
  Package,
  Pencil,
  RotateCcw,
  Search,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Star,
  ToggleLeft,
  ToggleRight,
  ToyBrick,
  TriangleAlert,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react-native'
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native'

import { tokens } from '../../theme/tokens'

// The app's one icon set: Lucide (lucide.dev). Every icon goes through here, by what it means, so the set, the stroke
// and the names stay the same everywhere; add a name here before using a new icon.

const ICONS = {
  back: ArrowLeft,
  collapse: ChevronLeft,
  expand: ChevronRight,
  next: ChevronRight,
  menu: ChevronDown,
  check: Check,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUp: ArrowUp,
  arrowDown: ArrowDown,
  remove: X,
  home: House,
  labs: FlaskConical,
  life: Sprout,
  ai: Bot,
  toys: ToyBrick,
  me: Smile,
  user: Smile,
  mail: Mail,
  lock: Lock,
  key: KeyRound,
  globe: Globe,
  edit: Pencil,
  show: Eye,
  hide: EyeOff,
  search: Search,
  reset: RotateCcw,
  timer: Clock,
  age: Cake,
  difficulty: Sprout,
  material: FlaskConical,
  device: Cpu,
  adult: Users,
  steps: Footprints,
  list: ListChecks,
  suggestion: Lightbulb,
  help: Sparkles,
  safety: ShieldCheck,
  warning: TriangleAlert,
  switchOn: ToggleRight,
  switchOff: ToggleLeft,
  tour: Map,
  star: Star,
  heart: Heart,
  chart: ChartColumn,
  lessons: BookOpen,
  sort: ArrowLeftRight,
  teach: GraduationCap,
  grid: Grid3x3,
  chat: MessageCircle,
  materials: Package,
  kitchen: CookingPot,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

/** The Figma icons are Lucide's, drawn with this thicker stroke. */
const STROKE = 2.5
/** The one icon with its own colours: a star is always a Summer Star. */
const STAR = { fill: tokens.color.sun, color: tokens.color['sun-deep'] }
const DEFAULT_SIZE = 20

export type IconProps = {
  name: IconName
  size?: number
  color?: string
  testID?: string
}

/** An icon from the app's set. Decorative: the control or text beside it carries the name. */
export function Icon({ name, size = DEFAULT_SIZE, color = tokens.color.ink, testID }: IconProps) {
  const Glyph = ICONS[name]
  return (
    <Glyph
      size={size}
      color={name === 'star' ? STAR.color : color}
      fill={name === 'star' ? STAR.fill : 'none'}
      strokeWidth={STROKE}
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
