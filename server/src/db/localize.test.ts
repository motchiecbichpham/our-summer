import { describe, expect, it } from 'vitest'
import { localize } from './localize.js'

const lan = {
  name: 'Mrs. Lan',
  role: 'Teacher',
  translations: { fr: { name: 'Mme Lan' } },
}

describe('localize', () => {
  it('uses English for en even when a translation exists', () => {
    expect(localize(lan, 'en', ['name', 'role'])).toEqual({ name: 'Mrs. Lan', role: 'Teacher' })
  })

  it('falls back field by field', () => {
    const result = localize(lan, 'fr', ['name', 'role'])
    expect(result).toEqual({ name: 'Mme Lan', role: 'Teacher' })
    expect(result).not.toHaveProperty('translations')
  })

  it('uses English when the language is missing', () => {
    expect(localize(lan, 'vi', ['name', 'role']).name).toBe('Mrs. Lan')
  })

  it('keeps fields that are not translated', () => {
    const item = { device: 'speaker', purpose: 'Talks', translations: { fr: { purpose: 'Parle' } } }
    expect(localize(item, 'fr', ['purpose'])).toEqual({ device: 'speaker', purpose: 'Parle' })
  })
})
