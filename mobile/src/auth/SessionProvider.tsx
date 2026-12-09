import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { fetchMe, postSignIn, postSignOut, postSignUp } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { type PublicUser } from '../shared'
import { SessionContext, type AuthActions, type Session } from './sessionContext'
import { tokenStore } from './tokenStore'

const SIGNED_OUT: Session = { status: 'signed-out' }
const signedIn = (user: PublicUser): Session => ({ status: 'signed-in', user })

/** Asks /me who the stored token belongs to. No token means signed-out without a request; an unknown token is dropped. */
async function loadSession(signal?: AbortSignal): Promise<Session> {
  if (!(await tokenStore.get())) return SIGNED_OUT
  try {
    const user = await fetchMe(signal)
    if (user) return signedIn(user)
    await tokenStore.clear()
  } catch {
    // Unreachable server or a 401 (already handled by the client): signed-out for now; a network failure keeps the token.
  }
  return SIGNED_OUT
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  useEffect(() => {
    setUnauthorizedHandler(() => setSession(SIGNED_OUT))
    const controller = new AbortController()
    void loadSession(controller.signal).then((next) => {
      if (!controller.signal.aborted) setSession(next)
    })
    return () => {
      controller.abort()
      setUnauthorizedHandler(null)
    }
  }, [])

  const actions = useMemo<AuthActions>(() => {
    const start = async (request: Promise<{ user: PublicUser; token: string }>) => {
      const { user, token } = await request
      await tokenStore.set(token)
      setSession(signedIn(user))
      return user
    }
    return {
      signUp: (values) => start(postSignUp(values)),
      signIn: (values) => start(postSignIn(values)),
      signOut: async () => {
        try {
          await postSignOut()
        } catch {
          // The device forgets the session even when the server can't be told.
        } finally {
          await tokenStore.clear()
          setSession(SIGNED_OUT)
        }
      },
      refresh: async () => setSession(await loadSession()),
    }
  }, [])

  const value = useMemo(() => ({ session, actions }), [session, actions])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
