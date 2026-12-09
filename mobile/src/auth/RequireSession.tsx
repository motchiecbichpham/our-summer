import { Redirect, usePathname, type Href } from 'expo-router'
import { type ReactNode } from 'react'

import { signInPath } from '../shared'
import { OfflineState } from './OfflineState'
import { SessionPending } from './SessionPending'
import { useSession } from './useSession'

/**
 * Wraps the screens that need a student. Only a signed-out session goes to sign-in (with `next` set to this
 * path); an offline one keeps its token and shows a retry instead (docs/specs/mobile-app.md, "States").
 */
export function RequireSession({ children }: { children: ReactNode }) {
  const session = useSession()
  const pathname = usePathname()

  if (session.status === 'loading') return <SessionPending />
  if (session.status === 'offline') return <OfflineState />
  if (session.status === 'signed-out') return <Redirect href={signInPath(pathname) as Href} />
  return <>{children}</>
}
