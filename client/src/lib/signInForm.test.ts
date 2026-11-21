import { describe, expect, it } from 'vitest'
import { validateSignIn } from './signInForm'

const valid = { name: 'Minh', email: 'minh@example.com', password: '12345678' }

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

  it('only checks the name when creating an account', () => {
    expect(validateSignIn('sign-in', { ...valid, name: '' })).toEqual({})
    expect(validateSignIn('sign-up', { ...valid, name: '  ' })).toEqual({ name: 'signin.errName' })
    expect(validateSignIn('sign-up', { ...valid, name: 'x'.repeat(61) })).toEqual({ name: 'signin.errNameLong' })
  })
})
