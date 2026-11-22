import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { runBeforeSignOut } from './beforeSignOut'
import { fetchMe, postSignIn, postSignOut, postSignUp } from '../api/auth'
import { SessionContext, type AuthActions, type Session } from './sessionContext'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchMe(controller.signal)
      .then((user) => setSession(user ? { status: 'signed-in', user } : { status: 'signed-out' }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setSession({ status: 'signed-out' })
      })
    return () => controller.abort()
  }, [])

  const actions = useMemo<AuthActions>(
    () => ({
      signUp: async (values) => {
        const user = await postSignUp(values)
        setSession({ status: 'signed-in', user })
        return user
      },
      signIn: async (values) => {
        const user = await postSignIn(values)
        setSession({ status: 'signed-in', user })
        return user
      },
      signOut: async () => {
        await runBeforeSignOut()
        try {
          await postSignOut()
        } finally {
          setSession({ status: 'signed-out' })
        }
      },
      setUser: (user) => {
        setSession((current) => (current.status === 'signed-in' ? { status: 'signed-in', user } : current))
      },
      markSignedOut: () => setSession({ status: 'signed-out' }),
      refresh: async () => {
        try {
          const user = await fetchMe()
          setSession(user ? { status: 'signed-in', user } : { status: 'signed-out' })
        } catch (err) {
          console.error(err)
          setSession({ status: 'signed-out' })
        }
      },
    }),
    [],
  )

  const value = useMemo(() => ({ session, actions }), [session, actions])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
