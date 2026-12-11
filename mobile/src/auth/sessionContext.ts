import { createContext } from 'react'

import { type SignInValues, type SignUpValues } from '../api/auth'
import { type PublicUser } from '../shared'

/** `offline`: a token is stored but the server could not be reached; retry with `refresh()`. */
export type Session = { status: 'loading' } | { status: 'offline' } | { status: 'signed-out' } | { status: 'signed-in'; user: PublicUser }

export type AuthActions = {
  signUp: (values: SignUpValues) => Promise<PublicUser>
  signIn: (values: SignInValues) => Promise<PublicUser>
  signOut: () => Promise<void>
  /** The server already ended the session (the account was deleted): forget the token without asking it. */
  markSignedOut: () => Promise<void>
  refresh: () => Promise<void>
}

export type SessionContextValue = { session: Session; actions: AuthActions }

export const SessionContext = createContext<SessionContextValue | null>(null)
