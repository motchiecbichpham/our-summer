import { type IconName } from '../components/ui/Icon'
import { type MessageKey } from '../shared'

export type TabSpec = { route: string; labelKey: MessageKey; icon: IconName }

/** The tab bar, in order. To add a tab: its route group in app/(tabs)/, then a line here. */
export const TABS = [
  { route: '(learn)', labelKey: 'mobile.tab.home', icon: 'home' },
  { route: '(practice)', labelKey: 'mobile.tab.labs', icon: 'labs' },
  { route: '(life)', labelKey: 'mobile.tab.life', icon: 'life' },
  { route: '(machines)', labelKey: 'mobile.tab.ai', icon: 'ai' },
  { route: '(stars)', labelKey: 'mobile.tab.toys', icon: 'toys' },
  { route: 'profile/index', labelKey: 'mobile.tab.me', icon: 'me' },
] as const satisfies readonly TabSpec[]
