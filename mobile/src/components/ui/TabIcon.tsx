import Ionicons from '@expo/vector-icons/Ionicons'

import { tokens } from '../../theme/tokens'

/** The four tabs (docs/specs/mobile-app.md, section 4). */
export type TabName = 'learn' | 'practice' | 'achievements' | 'profile'

type IconName = keyof typeof Ionicons.glyphMap

/** The selected tab shows the filled glyph in ink (on its green fill), the others the outline in muted. */
const ICONS: Record<TabName, { on: IconName; off: IconName }> = {
  learn: { on: 'book', off: 'book-outline' },
  practice: { on: 'flask', off: 'flask-outline' },
  achievements: { on: 'trophy', off: 'trophy-outline' },
  profile: { on: 'person', off: 'person-outline' },
}

/** iOS tab bar glyph size. */
export const TAB_ICON_SIZE = 24

export type TabIconProps = { tab: TabName; focused: boolean }

/** A tab's icon. Decorative: the tab's title is its accessibility label. */
export function TabIcon({ tab, focused }: TabIconProps) {
  const icon = ICONS[tab]
  return (
    <Ionicons
      testID={`tab-icon-${tab}`}
      name={focused ? icon.on : icon.off}
      size={TAB_ICON_SIZE}
      color={focused ? tokens.color.ink : tokens.color.muted}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  )
}
