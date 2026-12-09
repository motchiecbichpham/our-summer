// Thin adapter over the shared rules (client/src/auth/authErrorView.ts).
import { authFieldOf } from '../api/auth'
import { ApiRequestError } from '../api/client'
import { authErrorViewOf, type AuthErrorView } from '../shared'

export type { AuthErrorView }

export const authErrorView = (err: unknown): AuthErrorView =>
  err instanceof ApiRequestError ? authErrorViewOf(err.status, authFieldOf(err)) : authErrorViewOf(0)
