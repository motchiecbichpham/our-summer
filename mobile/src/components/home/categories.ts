import { type ImageSourcePropType } from 'react-native'

import { CHEMISTRY_LAB_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { AI_BASICS_PATH, type MessageKey } from '../../shared'
import { tokens } from '../../theme/tokens'

/** The tile colour behind a cover: one existing token per section. */
export type CategoryTint = 'green' | 'amber' | 'violet'

export type LearnCategory = {
  nameKey: MessageKey
  subtitleKey: MessageKey
  /** Where the card leads: the section's list, at the web's path. */
  path: string
  tint: CategoryTint
  /** Interface art shipped with the app (assets/art/, docs/specs/mobile-splash-login-home.md "Art"). */
  cover: ImageSourcePropType
}

/**
 * Home's Categories grid, in the spec's order (FR-6). Case Studies and the Device Hub are hidden while the IoT lab is
 * rebuilt (no case studies are seeded); their screens stay at /case-studies and /device-hub.
 */
export const LEARN_CATEGORIES: readonly LearnCategory[] = [
  {
    nameKey: 'nav.life',
    subtitleKey: 'mobile.home.lifeSub',
    path: LIFE_SCIENCE_PATH,
    tint: 'green',
    cover: require('../../../assets/images/cover-life-science.png'),
  },
  {
    nameKey: 'nav.lab',
    subtitleKey: 'mobile.home.labSub',
    path: CHEMISTRY_LAB_PATH,
    tint: 'amber',
    cover: require('../../../assets/images/cover-chemistry-lab.png'),
  },
  {
    nameKey: 'nav.ai',
    subtitleKey: 'mobile.home.aiSub',
    path: AI_BASICS_PATH,
    tint: 'violet',
    cover: require('../../../assets/images/cover-ai-basics.png'),
  },
]

export const tintColor = (tint: CategoryTint): string => tokens.color[tint]

/** The cards in rows of two; an odd last row holds one card (BR-1). */
export function inRowsOfTwo<T>(items: readonly T[]): T[][] {
  return items.reduce<T[][]>((rows, item, i) => (i % 2 === 0 ? [...rows, [item]] : [...rows.slice(0, -1), [...rows[rows.length - 1], item]]), [])
}
