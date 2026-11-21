import { describe, expect, it } from 'vitest'
import { format, translatorFor } from './languages'
import { en, fr, vi, type Messages } from './messages'

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe.each([
  ['fr', fr],
  ['vi', vi],
] as [string, Messages][])('%s messages', (_lang, messages) => {
  it('has exactly the same keys as English', () => {
    expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort())
  })

  it('has no empty messages', () => {
    for (const [key, value] of Object.entries(messages)) {
      expect(value.trim(), key).not.toBe('')
    }
  })

  it('uses the same placeholders as English', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(messages[key]), key).toEqual(placeholders(en[key]))
    }
  })
})

describe('format', () => {
  it('fills placeholders and leaves unknown ones', () => {
    expect(format('Page {page} of {total}', { page: 2, total: 9 })).toBe('Page 2 of 9')
    expect(format('Hi {name}', {})).toBe('Hi {name}')
  })
})

describe('translatorFor', () => {
  it('translates with parameters', () => {
    expect(translatorFor('vi')('pagination.pageOf', { page: 2, total: 9 })).toBe('Trang 2/9')
    expect(translatorFor('fr')('cases.moreDevices', { n: 3 })).toBe('+3 de plus')
  })
})
