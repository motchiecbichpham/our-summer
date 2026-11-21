import { createContext } from 'react'
import { type SignInValues, type SignUpValues } from '../api/auth'
import { type PublicUser } from '../api/types'

/** Who is signed in. `loading` until the first /api/auth/me answer. */
export type Session = { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; user: PublicUser }

export type AuthActions = {
  /** Throws an AuthError when it fails. */
  signUp: (values: SignUpValues) => Promise<PublicUser>
  /** Throws an AuthError when it fails. */
  signIn: (values: SignInValues) => Promise<PublicUser>
  signOut: () => Promise<void>
  /** Asks the server again who is signed in, e.g. after an API call answered 401. */
  refresh: () => Promise<void>
}

export type SessionContextValue = { session: Session; actions: AuthActions }

export const SessionContext = createContext<SessionContextValue | null>(null)
