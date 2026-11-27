import { describe, expect, it } from 'vitest'
import { parseSignIn, parseSignUp } from './authInput.js'

const valid = { nickname: 'Minh', email: 'minh@example.com', password: 'password123', lang: 'vi', ageGroup: 'primary' }

describe('parseSignUp', () => {
  it('accepts a valid body, trimming the nickname and normalising the email', () => {
    expect(parseSignUp({ ...valid, nickname: '  Minh ', email: ' MINH@Example.com ' })).toEqual({
      ok: true,
      value: { nickname: 'Minh', email: 'minh@example.com', password: 'password123', lang: 'vi', ageGroup: 'primary' },
    })
  })

  it('does not trim the password', () => {
    const result = parseSignUp({ ...valid, password: ' pass word ' })
    expect(result.ok && result.value.password).toBe(' pass word ')
  })

  it.each([
    [{ nickname: '' }, 'nickname'],
    [{ nickname: '   ' }, 'nickname'],
    [{ nickname: 'x'.repeat(41) }, 'nickname'],
    [{ nickname: 'Mi\u0000nh' }, 'nickname'],
    [{ nickname: 42 }, 'nickname'],
    [{ email: 'minh' }, 'email'],
    [{ email: 'minh@example' }, 'email'],
    [{ email: `${'a'.repeat(250)}@b.co` }, 'email'],
    [{ password: 'x'.repeat(7) }, 'password'],
    [{ password: 'x'.repeat(129) }, 'password'],
    [{ password: 12345678 }, 'password'],
    [{ ageGroup: undefined }, 'ageGroup'],
    [{ ageGroup: '' }, 'ageGroup'],
    [{ ageGroup: 'adult' }, 'ageGroup'],
    [{ ageGroup: 12 }, 'ageGroup'],
  ])('rejects %o with field %s', (change, expected) => {
    const result = parseSignUp({ ...valid, ...change })
    expect(result.ok).toBe(false)
    expect(!result.ok && result.field).toBe(expected)
  })

  it('accepts the limits: 40-character nickname, 8 and 128-character passwords', () => {
    expect(parseSignUp({ ...valid, nickname: 'x'.repeat(40) }).ok).toBe(true)
    expect(parseSignUp({ ...valid, password: 'x'.repeat(8) }).ok).toBe(true)
    expect(parseSignUp({ ...valid, password: 'x'.repeat(128) }).ok).toBe(true)
  })

  it('reports nickname before email before password', () => {
    const result = parseSignUp({ nickname: '', email: 'bad', password: 'short' })
    expect(!result.ok && result.field).toBe('nickname')
  })

  it('treats a missing or unknown lang as en', () => {
    for (const lang of [undefined, 'de', 3]) {
      const result = parseSignUp({ ...valid, lang })
      expect(result.ok && result.value.lang).toBe('en')
    }
  })

  it('treats a body that is not an object as an invalid nickname', () => {
    for (const body of [null, 'text', [], undefined]) {
      const result = parseSignUp(body)
      expect(!result.ok && result.field).toBe('nickname')
    }
  })
})

describe('parseSignIn', () => {
  it('returns the normalised email and the untouched password', () => {
    expect(parseSignIn({ email: ' Minh@Example.com', password: 'password123' })).toEqual({
      email: 'minh@example.com',
      password: 'password123',
    })
  })

  it('returns null for anything missing or malformed', () => {
    expect(parseSignIn({ email: 'minh@example.com' })).toBeNull()
    expect(parseSignIn({ password: 'password123' })).toBeNull()
    expect(parseSignIn({ email: 'minh', password: 'password123' })).toBeNull()
    expect(parseSignIn(null)).toBeNull()
  })
})
