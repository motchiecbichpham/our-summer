import { describe, expect, it } from 'vitest'
import { type LabItem } from '../../../api/types'
import { translatorFor } from '../../../i18n/languages'
import { labText } from './labText'
import { type LabModel } from './labBench'

const item = (slug: string, name: string, over: Partial<LabItem> = {}): LabItem => ({
  slug, name, kind: 'ingredient', roles: ['substance'], form: 'powder', unit: 'tbsp', measure: null, capacity: null,
  colourToken: null, hubDevice: slug, description: '…', quantity: 1, startsOn: 'shelf', ...over,
})

const model = (names: Record<string, string>): LabModel => ({
  items: [
    item('baking-soda', names['baking-soda']!),
    item('vinegar', names.vinegar!, { form: 'liquid', unit: 'splash' }),
    item('dish-soap', names['dish-soap']!, { form: 'gel', unit: 'squirt' }),
    item('food-colouring', 'Food colouring', { form: 'liquid', unit: 'drop' }),
  ],
  start: [], goal: [], reactions: [],
})

describe('lab text', () => {
  it('says amounts in each language', () => {
    const en = labText(translatorFor('en'), 'en', model({ 'baking-soda': 'Baking soda', vinegar: 'Vinegar', 'dish-soap': 'Dish soap' }))
    expect(en.amountOf('baking-soda', 1)).toBe('1 tablespoon')
    expect(en.amountOf('baking-soda', 2)).toBe('2 tablespoons')
    expect(en.amountOf('food-colouring', 3)).toBe('3 drops')
    expect([1, 3, 6].map((n) => en.amountOf('vinegar', n))).toEqual(['a little', 'some', 'a lot'])
    expect([2, 3].map((n) => en.amountOf('dish-soap', n))).toEqual(['a little', 'a lot'])
    const fr = labText(translatorFor('fr'), 'fr', model({ 'baking-soda': 'Bicarbonate', vinegar: 'Vinaigre', 'dish-soap': 'Liquide vaisselle' }))
    expect(fr.amountOf('baking-soda', 2)).toBe('2 cuillères à soupe')
    const vi = labText(translatorFor('vi'), 'vi', model({ 'baking-soda': 'Baking soda', vinegar: 'Giấm', 'dish-soap': 'Nước rửa chén' }))
    expect(vi.amountOf('baking-soda', 2)).toBe('2 thìa')
  })

  it('writes the warning and error messages with names in the sentence', () => {
    const en = labText(translatorFor('en'), 'en', model({ 'baking-soda': 'Baking soda', vinegar: 'Vinegar', 'dish-soap': 'Dish soap' }))
    expect(en.warning({ code: 'need_measure', substance: 'baking-soda', measure: 'tablespoon' })).toBe(
      'You need the tablespoon to measure the baking soda. Put it on the table first.',
    )
    expect(
      en.error({
        kind: 'order',
        missing: 'dish-soap',
        fact: { action: 'add', subject: { item: 'vinegar' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 1, seq: 2 },
      }),
    ).toBe('The vinegar went in before the dish soap. Empty and rinse the bottle-or-cup, and follow the steps in order.')
  })
})
