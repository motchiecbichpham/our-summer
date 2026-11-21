import { AuthError } from '../api/auth'
import { type AuthErrorField } from '../api/types'
import { type MessageKey } from '../i18n'

/** Where to show a failed sign-in or sign-up: under a field, or in a callout above the button. */
export type AuthErrorView =
  | { kind: 'field'; field: AuthErrorField; message: MessageKey }
  | { kind: 'callout'; message: MessageKey; clearPassword?: boolean }

const FIELD_MESSAGES: Record<AuthErrorField, MessageKey> = {
  nickname: 'signin.errNickname',
  email: 'signin.errEmail',
  password: 'signin.errPassword',
}

/** Picks the translated message for an error. Server text is never shown to students. */
export function authErrorView(err: unknown): AuthErrorView {
  if (!(err instanceof AuthError)) return { kind: 'callout', message: 'signin.errServer' }
  if (err.status === 400 && err.field) return { kind: 'field', field: err.field, message: FIELD_MESSAGES[err.field] }
  if (err.status === 401) return { kind: 'callout', message: 'signin.errMismatch', clearPassword: true }
  if (err.status === 409) return { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }
  if (err.status === 429) return { kind: 'callout', message: 'signin.errTooMany' }
  return { kind: 'callout', message: 'signin.errServer' }
}
