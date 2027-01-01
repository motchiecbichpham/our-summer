import { CHEMISTRY_LAB_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { AI_BASICS_PATH } from '../../shared'
import { initialOf } from '../ui'
import { inRows } from '../layout/Grid'
import { HOME_SECTIONS, pickOffer } from './homeSections'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

describe('HOME_SECTIONS', () => {
  it('lists the visible sections in order, each with its destination and a fallback cover', () => {
    expect(HOME_SECTIONS.map(({ nameKey, path }) => [nameKey, path])).toEqual([
      ['nav.lab', CHEMISTRY_LAB_PATH],
      ['nav.life', LIFE_SCIENCE_PATH],
      ['nav.ai', AI_BASICS_PATH],
    ])
    for (const section of HOME_SECTIONS) expect(section.fallback.cover).toBeTruthy()
  })
})

describe('pickOffer', () => {
  const offers = ['a', 'b', 'c'].map((slug) => ({ slug }))
  it.each([[0, 'a'], [0.34, 'b'], [0.99, 'c'], [1, 'c']])('can pick any of them: %s gives %s', (seed, slug) => {
    expect(pickOffer(offers, seed)?.slug).toBe(slug)
  })
  it('leaves out today’s mission, unless it is the only one', () => {
    expect([0, 0.5, 0.99].map((seed) => pickOffer(offers, seed, 'b')?.slug)).toEqual(['a', 'c', 'c'])
    expect(pickOffer([{ slug: 'b' }], 0.5, 'b')?.slug).toBe('b')
  })
  it('has nothing to pick from an empty list', () => expect(pickOffer([], 0.5)).toBeUndefined())
})

describe('inRows', () => {
  it('fills each row and leaves the rest in the last one', () => {
    expect(inRows([1, 2, 3], 2)).toEqual([[1, 2], [3]])
    expect(inRows([1, 2, 3], 3)).toEqual([[1, 2, 3]])
    expect(inRows([], 2)).toEqual([])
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
