import { describe, expect, it } from 'vitest'
import { validateStarLevels, type StarLevelObject } from './validate.js'

const THRESHOLDS = [0, 100, 250, 400, 600, 850, 1200, 1600]
const levels = (): StarLevelObject[] =>
  THRESHOLDS.map((minStars, i) => ({
    level: i + 1,
    minStars,
    toySlug: `toy-${i + 1}`,
    toyShelf: 'toy',
    tagline: 'A line.',
    translations: { fr: { tagline: 'Une ligne.' }, vi: { tagline: 'Một dòng.' } },
  }))

describe('validateStarLevels', () => {
  it('accepts the 8 levels', () => {
    expect(validateStarLevels(levels())).toEqual([])
  })

  it('reports a missing level', () => {
    expect(validateStarLevels(levels().filter((l) => l.level !== 5)).map((p) => p.path)).toEqual(['level 5'])
  })

  it('reports thresholds that do not increase and a level 1 above 0', () => {
    const list = levels()
    list[0]!.minStars = 10
    list[3]!.minStars = 250
    expect(validateStarLevels(list).map((p) => p.path)).toEqual(['level 1.min_stars', 'level 4.min_stars'])
  })

  it('reports a toy that is not on the toy shelf', () => {
    const list = levels()
    list[2]!.toyShelf = 'lab'
    expect(validateStarLevels(list).map((p) => p.path)).toEqual(['level 3.hub_device'])
  })

  it('reports a missing or too long translated tagline', () => {
    const list = levels()
    list[1]!.translations = { fr: { tagline: 'x'.repeat(81) } }
    expect(validateStarLevels(list).map((p) => p.path)).toEqual([
      'level 2.translations.fr.tagline',
      'level 2.translations.vi.tagline',
    ])
  })
})
