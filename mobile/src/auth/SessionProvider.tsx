import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { fetchMe, postSignIn, postSignOut, postSignUp } from '../api/auth'
import { ApiNetworkError, ApiRequestError, setUnauthorizedHandler } from '../api/client'
import { runBeforeSignOut, type PublicUser } from '../shared'
import { SessionContext, type AuthActions, type Session } from './sessionContext'
import { tokenStore } from './tokenStore'

const SIGNED_OUT: Session = { status: 'signed-out' }
const OFFLINE: Session = { status: 'offline' }
const signedIn = (user: PublicUser): Session => ({ status: 'signed-in', user })

/** How long sign-out waits for screens to send what they still hold (AI time and state) before it goes on anyway. */
export const BEFORE_SIGN_OUT_TIMEOUT_MS = 3000

/** Runs the registered before-sign-out flushes (shared with the web), but never for longer than the timeout. */
async function flushBeforeSignOut(): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, BEFORE_SIGN_OUT_TIMEOUT_MS)
  })
  try {
    await Promise.race([runBeforeSignOut(), timeout])
  } finally {
    clearTimeout(timer)
  }
}

/** Asks /me who the stored token belongs to. No token means signed-out without a request; an unknown token is dropped. */
async function loadSession(signal?: AbortSignal): Promise<Session> {
  if (!(await tokenStore.get())) return SIGNED_OUT
  try {
    const user = await fetchMe(signal)
    if (user) return signedIn(user)
    await tokenStore.clear()
  } catch (err) {
    if (err instanceof ApiNetworkError && !signal?.aborted) return OFFLINE
    // A 401 was already handled by the client; anything else is a real fault and must not pass unseen.
    if (!signal?.aborted && !(err instanceof ApiRequestError && err.status === 401)) console.error(err)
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
        // While the token is still there, so the last saves are accepted.
        await flushBeforeSignOut()
        try {
          await postSignOut()
        } catch {
          // The device forgets the session even when the server can't be told.
        } finally {
          await tokenStore.clear()
          setSession(SIGNED_OUT)
        }
      },
      markSignedOut: async () => {
        await tokenStore.clear()
        setSession(SIGNED_OUT)
      },
      refresh: async () => {
        const next = await loadSession()
        // Losing the network doesn't sign a signed-in user out.
        setSession((current) => (next.status === 'offline' && current.status === 'signed-in' ? current : next))
      },
    }
  }, [])

  const value = useMemo(() => ({ session, actions }), [session, actions])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
