import { AuthError } from '../api/auth'
import { type AuthErrorField } from '../api/types'
import { type MessageKey } from '../i18n'

export type AuthErrorView =
  | { kind: 'field'; field: AuthErrorField; message: MessageKey }
  | { kind: 'callout'; message: MessageKey; clearPassword?: boolean }

const FIELD_MESSAGES: Record<AuthErrorField, MessageKey> = {
  nickname: 'signin.errNickname',
  email: 'signin.errEmail',
  password: 'signin.errPassword',
  ageGroup: 'signin.errAge',
}

export function authErrorView(err: unknown): AuthErrorView {
  if (!(err instanceof AuthError)) return { kind: 'callout', message: 'signin.errServer' }
  if (err.status === 422 && err.field) return { kind: 'field', field: err.field, message: FIELD_MESSAGES[err.field] }
  if (err.status === 401) return { kind: 'callout', message: 'signin.errMismatch', clearPassword: true }
  if (err.status === 409) return { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }
  if (err.status === 429) return { kind: 'callout', message: 'signin.errTooMany' }
  return { kind: 'callout', message: 'signin.errServer' }
}
