import { describe, expect, it } from 'vitest'
import { labCtaLabelKey, splitMaterials } from './labDisplay'

describe('splitMaterials', () => {
  it('splits by kind and keeps the order', () => {
    const materials = [
      { slug: 'bottle', kind: 'equipment' as const },
      { slug: 'soda', kind: 'ingredient' as const },
      { slug: 'spoon', kind: 'equipment' as const },
      { slug: 'vinegar', kind: 'ingredient' as const },
    ]
    const { ingredients, equipment } = splitMaterials(materials)
    expect(ingredients.map((m) => m.slug)).toEqual(['soda', 'vinegar'])
    expect(equipment.map((m) => m.slug)).toEqual(['bottle', 'spoon'])
    expect(splitMaterials([])).toEqual({ ingredients: [], equipment: [] })
  })
})

describe('labCtaLabelKey', () => {
  it.each([
    [null, 'labCta.start'],
    ['in_progress', 'labCta.continue'],
    ['finished', 'labCta.again'],
  ] as const)('%s → %s', (status, key) => {
    expect(labCtaLabelKey(status)).toBe(key)
  })
})
