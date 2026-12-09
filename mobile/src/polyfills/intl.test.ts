// Hermes may ship without Intl.RelativeTimeFormat; the shared relativeTime (Practice, Achievements) calls it in render.
import { relativeTime } from '../shared'

const NOW = new Date('2026-12-09T12:00:00.000Z')
const TWO_HOURS_AGO = '2026-12-09T10:00:00.000Z'
const THREE_DAYS_AGO = '2026-12-06T12:00:00.000Z'
const LANGS = ['en', 'fr', 'vi'] as const

describe('Intl polyfills', () => {
  const native = Intl.RelativeTimeFormat
  // What the engine's own implementation says, to compare with the polyfill's CLDR data.
  const expected = LANGS.map((lang) => [relativeTime(TWO_HOURS_AGO, lang, NOW), relativeTime(THREE_DAYS_AGO, lang, NOW)])

  afterEach(() => {
    Object.defineProperty(Intl, 'RelativeTimeFormat', { value: native, configurable: true, writable: true })
  })

  it('makes relativeTime work in en, fr and vi when Intl.RelativeTimeFormat is missing', () => {
    Reflect.deleteProperty(Intl, 'RelativeTimeFormat')
    expect(() => relativeTime(TWO_HOURS_AGO, 'en', NOW)).toThrow()

    jest.isolateModules(() => {
      require('./intl')
    })

    expect(Intl.RelativeTimeFormat).toBeDefined()
    expect(Intl.RelativeTimeFormat).not.toBe(native)
    expect(LANGS.map((lang) => [relativeTime(TWO_HOURS_AGO, lang, NOW), relativeTime(THREE_DAYS_AGO, lang, NOW)])).toEqual(expected)
  })

  it('leaves a native Intl.RelativeTimeFormat alone', () => {
    jest.isolateModules(() => {
      require('./intl')
    })
    expect(Intl.RelativeTimeFormat).toBe(native)
  })
})
