import { describe, expect, it } from 'vitest'
import { validateSignIn } from './signInForm'

const valid = { nickname: 'Minh', email: 'minh@example.com', password: '12345678', ageGroup: 'secondary' as const }

describe('validateSignIn', () => {
  it('accepts valid values', () => {
    expect(validateSignIn('sign-in', valid)).toEqual({})
    expect(validateSignIn('sign-up', valid)).toEqual({})
  })

  it('checks the email and password length', () => {
    expect(validateSignIn('sign-in', { ...valid, email: 'minh@', password: '1234567' })).toEqual({
      email: 'signin.errEmail',
      password: 'signin.errPassword',
    })
  })

  it('allows passwords of 8 to 128 characters', () => {
    expect(validateSignIn('sign-up', { ...valid, password: 'x'.repeat(128) })).toEqual({})
    expect(validateSignIn('sign-up', { ...valid, password: 'x'.repeat(129) })).toEqual({
      password: 'signin.errPasswordLong',
    })
  })

  it('only checks the nickname when creating an account, up to 40 characters', () => {
    expect(validateSignIn('sign-in', { ...valid, nickname: '' })).toEqual({})
    expect(validateSignIn('sign-up', { ...valid, nickname: '  ' })).toEqual({ nickname: 'signin.errNickname' })
    expect(validateSignIn('sign-up', { ...valid, nickname: 'x'.repeat(40) })).toEqual({})
    expect(validateSignIn('sign-up', { ...valid, nickname: 'x'.repeat(41) })).toEqual({
      nickname: 'signin.errNicknameLong',
    })
  })

  it('needs an age range to create an account, not to sign in', () => {
    expect(validateSignIn('sign-up', { ...valid, ageGroup: '' })).toEqual({ ageGroup: 'signin.errAge' })
    expect(validateSignIn('sign-in', { ...valid, ageGroup: '' })).toEqual({})
  })
})
