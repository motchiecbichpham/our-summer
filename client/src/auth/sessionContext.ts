import { createContext } from 'react'
import { type SignInValues, type SignUpValues } from '../api/auth'
import { type PublicUser } from '../api/types'

export type Session = { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; user: PublicUser }

export type AuthActions = {
  signUp: (values: SignUpValues) => Promise<PublicUser>
  signIn: (values: SignInValues) => Promise<PublicUser>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
  /** Replaces the signed-in user after a profile change, without a refetch. */
  setUser: (user: PublicUser) => void
  /** Marks the session signed out after the server already ended it (account deleted). */
  markSignedOut: () => void
}

export type SessionContextValue = { session: Session; actions: AuthActions }

export const SessionContext = createContext<SessionContextValue | null>(null)
