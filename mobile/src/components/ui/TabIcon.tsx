import { tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'

/** The four tabs (docs/specs/mobile-app.md, section 4). */
export type TabName = 'learn' | 'practice' | 'achievements' | 'profile'

/** Each tab's icon; the selected one is drawn bolder in ink (on its green fill), the others in muted. */
const ICONS: Record<TabName, IconName> = {
  learn: 'learn',
  practice: 'practice',
  achievements: 'achievements',
  profile: 'user',
}

/** iOS tab bar glyph size. */
export const TAB_ICON_SIZE = 24

export type TabIconProps = { tab: TabName; focused: boolean }

/** A tab's icon. Decorative: the tab's title is its accessibility label. */
export function TabIcon({ tab, focused }: TabIconProps) {
  return <Icon testID={`tab-icon-${tab}`} name={ICONS[tab]} size={TAB_ICON_SIZE} color={focused ? tokens.color.ink : tokens.color.muted} bold={focused} />
}
