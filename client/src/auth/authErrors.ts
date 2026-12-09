import { AuthError } from '../api/auth'
import { authErrorViewOf, type AuthErrorView } from './authErrorView'

export type { AuthErrorView }

export const authErrorView = (err: unknown): AuthErrorView =>
  err instanceof AuthError ? authErrorViewOf(err.status, err.field) : authErrorViewOf(0)
