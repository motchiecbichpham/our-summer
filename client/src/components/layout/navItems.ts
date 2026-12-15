import { type MessageKey } from '../../i18n'
import { type IconName } from '../ui'

export type NavItem = {
  id: string
  labelKey: MessageKey
  icon: IconName
  to?: string
  /** Marks the item for the Home product tour (`data-tour`, docs/specs/product-tour.md). */
  tour?: string
}

export const mainNavItems: NavItem[] = [
  { id: 'home', labelKey: 'nav.home', icon: 'home', to: '/' },
  { id: 'life', labelKey: 'nav.life', icon: 'leaf', to: '/life-science' },
  // Hidden while the IoT lab is rebuilt (no case studies are seeded); the pages stay at /case-studies and /device-hub.
  // { id: 'cases', labelKey: 'nav.cases', icon: 'book', to: '/case-studies' },
  { id: 'lab', labelKey: 'nav.lab', icon: 'flask', to: '/chemistry-lab' },
  { id: 'ai', labelKey: 'nav.ai', icon: 'robot', to: '/ai-basics' },
  // { id: 'hub', labelKey: 'nav.hub', icon: 'chip', to: '/device-hub' },
  { id: 'practice', labelKey: 'nav.practice', icon: 'settings', to: '/practice' },
  { id: 'achievements', labelKey: 'nav.achievements', icon: 'star', to: '/achievements', tour: 'achievements' },
]
