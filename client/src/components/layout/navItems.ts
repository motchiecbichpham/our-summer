import { type MessageKey } from '../../i18n'
import { type IconName } from '../ui'

export type NavItem = {
  id: string
  labelKey: MessageKey
  icon: IconName
  /** route for sections that exist; items without one show "Coming soon" */
  to?: string
}

export const mainNavItems: NavItem[] = [
  { id: 'cases', labelKey: 'nav.cases', icon: 'book', to: '/' },
  { id: 'practice', labelKey: 'nav.practice', icon: 'settings' },
  { id: 'lab', labelKey: 'nav.lab', icon: 'window' },
  { id: 'guides', labelKey: 'nav.guides', icon: 'sheets' },
]
