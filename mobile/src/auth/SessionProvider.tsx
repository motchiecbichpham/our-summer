import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { fetchMe, postSignIn, postSignOut, postSignUp } from '../api/auth'
import { ApiNetworkError, ApiRequestError, setUnauthorizedHandler } from '../api/client'
import { runBeforeSignOut, type PublicUser } from '../shared'
import { SessionContext, type AuthActions, type Session } from './sessionContext'
import { tokenStore } from './tokenStore'

const SIGNED_OUT: Session = { status: 'signed-out' }
const OFFLINE: Session = { status: 'offline' }
const UNAUTHORIZED = 401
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

const isUnauthorized = (err: unknown) => err instanceof ApiRequestError && err.status === UNAUTHORIZED

/** Forgets the token, but never lets a failing store keep the user signed in on screen. The token is never logged. */
async function clearToken(): Promise<void> {
  try {
    await tokenStore.clear()
  } catch (err) {
    console.error('Could not clear the stored session token', err instanceof Error ? err.message : err)
  }
}

/**
 * Asks /me who the stored token belongs to. No token means signed-out without a request; an unknown token is dropped.
 * Only a 401 or `{ user: null }` signs out: any other failure (no network, a 5xx or 429 from a proxy during a deploy)
 * is `offline`, with the token kept for the retry.
 */
async function loadSession(signal?: AbortSignal): Promise<Session> {
  if (!(await tokenStore.get())) return SIGNED_OUT
  try {
    const user = await fetchMe(signal)
    if (user) return signedIn(user)
    await clearToken()
    return SIGNED_OUT
  } catch (err) {
    // A 401 was already handled by the client.
    if (isUnauthorized(err)) return SIGNED_OUT
    // Anything but a lost network is a real fault and must not pass unseen (the error never holds the token).
    if (!signal?.aborted && !(err instanceof ApiNetworkError)) console.error(err)
    return OFFLINE
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  useEffect(() => {
    setUnauthorizedHandler(() => setSession(SIGNED_OUT))
    const controller = new AbortController()
    void loadSession(controller.signal).then((next) => {
      // A sign-in (or a 401) while /me was pending wins over this late answer.
      if (!controller.signal.aborted) setSession((current) => (current.status === 'loading' ? next : current))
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
          await clearToken()
          setSession(SIGNED_OUT)
        }
      },
      markSignedOut: async () => {
        await clearToken()
        setSession(SIGNED_OUT)
      },
      refresh: async () => {
        const next = await loadSession()
        // Losing the network or a server hiccup doesn't sign a signed-in user out.
        setSession((current) => (next.status === 'offline' && current.status === 'signed-in' ? current : next))
      },
    }
  }, [])

  const value = useMemo(() => ({ session, actions }), [session, actions])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
