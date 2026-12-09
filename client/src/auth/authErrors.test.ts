import { describe, expect, it } from 'vitest'
import { AuthError } from '../api/auth'
import { authErrorView } from './authErrors'
import { authErrorViewOf } from './authErrorView'

describe('authErrorView', () => {
  it.each([
    ['nickname', 'signin.errNickname'],
    ['email', 'signin.errEmail'],
    ['password', 'signin.errPassword'],
  ] as const)('shows a 422 on %s under that field', (field, message) => {
    expect(authErrorView(new AuthError(422, 'bad', field))).toEqual({ kind: 'field', field, message })
  })

  it('shows a 401 as the mismatch callout and clears the password', () => {
    expect(authErrorView(new AuthError(401, 'Email or password is wrong'))).toEqual({
      kind: 'callout',
      message: 'signin.errMismatch',
      clearPassword: true,
    })
  })

  it('shows a 409 under the email', () => {
    expect(authErrorView(new AuthError(409, 'Email already registered', 'email'))).toEqual({
      kind: 'field',
      field: 'email',
      message: 'signin.errEmailTaken',
    })
  })

  it('shows a 429 as the too-many callout', () => {
    expect(authErrorView(new AuthError(429, 'Too many'))).toEqual({ kind: 'callout', message: 'signin.errTooMany' })
  })

  it.each([
    ['a 500', new AuthError(500, 'boom')],
    ['a network error', new AuthError(0, 'Failed to fetch')],
    ['a 400 without a field', new AuthError(400, 'Invalid JSON')],
    ['a 422 without a field', new AuthError(422, 'Send a nickname')],
    ['an unknown error', new Error('?')],
  ])('shows %s as the server-error callout', (_name, err) => {
    expect(authErrorView(err)).toEqual({ kind: 'callout', message: 'signin.errServer' })
  })
})

describe('authErrorViewOf', () => {
  it('maps a status and field to a view without any error class', () => {
    expect(authErrorViewOf(422, 'email')).toEqual({ kind: 'field', field: 'email', message: 'signin.errEmail' })
    expect(authErrorViewOf(401)).toEqual({ kind: 'callout', message: 'signin.errMismatch', clearPassword: true })
    expect(authErrorViewOf(0)).toEqual({ kind: 'callout', message: 'signin.errServer' })
  })
})
