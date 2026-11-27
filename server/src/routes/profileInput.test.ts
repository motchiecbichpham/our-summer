import { describe, expect, it } from 'vitest'
import { parseAccountDelete, parseEmailChange, parsePasswordChange, parseProfileUpdate } from './profileInput.js'

describe('parseProfileUpdate', () => {
  it('accepts a nickname, a lang or both, trimming the nickname', () => {
    expect(parseProfileUpdate({ nickname: '  Minh ' })).toEqual({ ok: true, value: { nickname: 'Minh' } })
    expect(parseProfileUpdate({ lang: 'fr' })).toEqual({ ok: true, value: { lang: 'fr' } })
    expect(parseProfileUpdate({ nickname: 'An', lang: 'vi' })).toEqual({ ok: true, value: { nickname: 'An', lang: 'vi' } })
    expect(parseProfileUpdate({ ageGroup: 'high_school' })).toEqual({ ok: true, value: { ageGroup: 'high_school' } })
  })

  it('rejects an empty body without a field', () => {
    for (const body of [{}, null, 'x', { other: 1 }]) {
      const result = parseProfileUpdate(body)
      expect(result.ok).toBe(false)
      expect(!result.ok && result.field).toBeUndefined()
    }
  })

  it.each([
    [{ nickname: '' }, 'nickname'],
    [{ nickname: '   ' }, 'nickname'],
    [{ nickname: 'x'.repeat(41) }, 'nickname'],
    [{ nickname: 'Mi\u0007nh' }, 'nickname'],
    [{ nickname: 42 }, 'nickname'],
    [{ lang: 'de' }, 'lang'],
    [{ lang: '' }, 'lang'],
    [{ lang: null }, 'lang'],
    [{ nickname: 'Minh', lang: 'xx' }, 'lang'],
    [{ ageGroup: 'adult' }, 'ageGroup'],
    [{ ageGroup: null }, 'ageGroup'],
  ])('rejects %o with field %s', (body, field) => {
    expect(parseProfileUpdate(body)).toMatchObject({ ok: false, field })
  })
})

describe('parseEmailChange', () => {
  it('normalises the email and keeps the password as sent', () => {
    expect(parseEmailChange({ email: ' New@Example.com ', currentPassword: ' secret ' })).toEqual({
      ok: true,
      value: { email: 'new@example.com', currentPassword: ' secret ' },
    })
  })

  it.each([
    [{ email: 'nope', currentPassword: 'password123' }, 'email'],
    [{ email: 'a@b.co' }, 'currentPassword'],
    [{ email: 'a@b.co', currentPassword: '' }, 'currentPassword'],
    [{ email: 'a@b.co', currentPassword: 'x'.repeat(129) }, 'currentPassword'],
  ])('rejects %o with field %s', (body, field) => {
    expect(parseEmailChange(body)).toMatchObject({ ok: false, field })
  })
})

describe('parsePasswordChange', () => {
  it('accepts a valid new password without trimming it', () => {
    expect(parsePasswordChange({ currentPassword: 'old', newPassword: ' new pass ' })).toEqual({
      ok: true,
      value: { currentPassword: 'old', newPassword: ' new pass ' },
    })
  })

  it.each([
    [{ newPassword: 'password123' }, 'currentPassword'],
    [{ currentPassword: 'password123', newPassword: 'short' }, 'password'],
    [{ currentPassword: 'password123', newPassword: 'x'.repeat(129) }, 'password'],
    [{ currentPassword: 'password123' }, 'password'],
  ])('rejects %o with field %s', (body, field) => {
    expect(parsePasswordChange(body)).toMatchObject({ ok: false, field })
  })
})

describe('parseAccountDelete', () => {
  it('needs a password', () => {
    expect(parseAccountDelete({ password: 'password123' })).toEqual({ ok: true, value: { password: 'password123' } })
    expect(parseAccountDelete({})).toMatchObject({ ok: false, field: 'password' })
  })
})
