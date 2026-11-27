import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { signInPath } from '../lib/safeNext'
import { useSession } from './useSession'

type RequireSessionProps = {
  loading: ReactNode
  children: ReactNode
}

export function RequireSession({ loading, children }: RequireSessionProps) {
  const session = useSession()
  const location = useLocation()
  if (session.status === 'loading') return loading
  if (session.status === 'signed-out') {
    return <Navigate to={signInPath(location.pathname + location.search)} replace />
  }
  return children
}
