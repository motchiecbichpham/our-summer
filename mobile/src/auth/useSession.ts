import { useContext } from 'react'

import { SessionContext, type AuthActions, type Session, type SessionContextValue } from './sessionContext'

export type { AuthActions, Session }

function useSessionContext(): SessionContextValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside <SessionProvider>')
  return value
}

export const useSession = (): Session => useSessionContext().session

export const useAuth = (): AuthActions => useSessionContext().actions
