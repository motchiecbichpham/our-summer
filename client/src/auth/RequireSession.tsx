import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { signInPath } from '../lib/safeNext'
import { useSession } from './useSession'

type RequireSessionProps = {
  /** What to show while the session is loading: usually the page frame with an empty body */
  loading: ReactNode
  children: ReactNode
}

/** Shows `children` only to a signed-in student; signed out, it redirects to `/sign-in?next=<this page>`. */
export function RequireSession({ loading, children }: RequireSessionProps) {
  const session = useSession()
  const location = useLocation()
  if (session.status === 'loading') return loading
  if (session.status === 'signed-out') {
    return <Navigate to={signInPath(location.pathname + location.search)} replace />
  }
  return children
}

/** `/`: Practice for a signed-in student, the case study list otherwise. Blank until the session is known. */
export function HomeRedirect({ loading }: { loading: ReactNode }) {
  const session = useSession()
  if (session.status === 'loading') return loading
  return <Navigate to={session.status === 'signed-in' ? '/practice' : '/case-studies'} replace />
}
