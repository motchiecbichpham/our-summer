import { type IconName } from '../ui'

export type NavItem = {
  id: string
  label: string
  icon: IconName
  /** route for sections that exist; items without one show "Coming soon" */
  to?: string
}

export const mainNavItems: NavItem[] = [
  { id: 'cases', label: 'Case Studies', icon: 'book', to: '/' },
  { id: 'practice', label: 'Practice', icon: 'settings' },
  { id: 'lab', label: 'Device Lab', icon: 'window' },
  { id: 'guides', label: 'Guides', icon: 'sheets' },
]
