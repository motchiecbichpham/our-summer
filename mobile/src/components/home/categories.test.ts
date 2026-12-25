import { CHEMISTRY_LAB_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { AI_BASICS_PATH } from '../../shared'
import { initialOf } from './HomeHeader'
import { inRowsOfTwo, LEARN_CATEGORIES } from './categories'

describe('LEARN_CATEGORIES (T-2)', () => {
  it('lists the 3 visible sections in order, each with a name, subtitle, destination, tint and cover', () => {
    expect(LEARN_CATEGORIES.map(({ nameKey, subtitleKey, path, tint }) => ({ nameKey, subtitleKey, path, tint }))).toEqual([
      { nameKey: 'nav.life', subtitleKey: 'mobile.home.lifeSub', path: LIFE_SCIENCE_PATH, tint: 'green' },
      { nameKey: 'nav.lab', subtitleKey: 'mobile.home.labSub', path: CHEMISTRY_LAB_PATH, tint: 'amber' },
      { nameKey: 'nav.ai', subtitleKey: 'mobile.home.aiSub', path: AI_BASICS_PATH, tint: 'violet' },
    ])
    for (const category of LEARN_CATEGORIES) expect(category.cover).toBeTruthy()
  })
})

describe('inRowsOfTwo', () => {
  it('pairs the cards and leaves an odd last one alone', () => {
    expect(inRowsOfTwo([1, 2, 3])).toEqual([[1, 2], [3]])
    expect(inRowsOfTwo([1, 2])).toEqual([[1, 2]])
    expect(inRowsOfTwo([])).toEqual([])
  })
})

describe('initialOf', () => {
  it('takes the nickname’s first character, upper-cased, keeping an emoji whole', () => {
    expect(initialOf(' mai')).toBe('M')
    expect(initialOf('élodie')).toBe('É')
    expect(initialOf('🦊 Fox')).toBe('🦊')
    expect(initialOf('  ')).toBe('?')
  })
})
