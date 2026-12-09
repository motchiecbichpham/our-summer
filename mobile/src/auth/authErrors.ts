// Mobile twin of client/src/auth/authErrors.ts (the web one imports the web `AuthError`, so it isn't shared).
import { authFieldOf } from '../api/auth'
import { ApiRequestError } from '../api/client'
import { type AuthErrorField, type MessageKey } from '../shared'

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
  if (!(err instanceof ApiRequestError)) return { kind: 'callout', message: 'signin.errServer' }
  const field = authFieldOf(err)
  if (err.status === 422 && field) return { kind: 'field', field, message: FIELD_MESSAGES[field] }
  if (err.status === 401) return { kind: 'callout', message: 'signin.errMismatch', clearPassword: true }
  if (err.status === 409) return { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }
  if (err.status === 429) return { kind: 'callout', message: 'signin.errTooMany' }
  return { kind: 'callout', message: 'signin.errServer' }
}
