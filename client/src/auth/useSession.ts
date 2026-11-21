import { useContext } from 'react'
import { SessionContext, type AuthActions, type Session, type SessionContextValue } from './sessionContext'

export type { AuthActions, Session }

function useSessionContext(): SessionContextValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside <SessionProvider>')
  return value
}

/** Who is signed in (see docs/specs/accounts-sign-in.md). */
export const useSession = (): Session => useSessionContext().session

/** Sign up, sign in and sign out. */
export const useAuth = (): AuthActions => useSessionContext().actions
