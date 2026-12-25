import { useRouter, type Href } from 'expo-router'
import { useRef, useState } from 'react'

import { authErrorView } from '../../auth/authErrors'
import { useAuth } from '../../auth/useSession'
import { useI18n } from '../../i18n/useI18n'
import { validateSignIn, type MessageKey, type SignInErrors, type SignInMode, type SignInValues } from '../../shared'

const EMPTY: SignInValues = { nickname: '', email: '', password: '', ageGroup: '' }

/**
 * The sign-in screen's state and submit (docs/specs/accounts-sign-in.md): validation on the device, the API's field
 * and notice errors, the pending lock and the move to `next`. Switching mode clears every error.
 */
export function useSignInForm(initialMode: SignInMode, next: string) {
  const { lang } = useI18n()
  const auth = useAuth()
  const router = useRouter()
  const [mode, setMode] = useState<SignInMode>(initialMode)
  const [values, setValues] = useState<SignInValues>(EMPTY)
  const [errors, setErrors] = useState<SignInErrors>({})
  const [serverErrors, setServerErrors] = useState<SignInErrors>({})
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  const switchMode = (to: SignInMode) => {
    setMode(to)
    setErrors({})
    setServerErrors({})
    setAttempted(false)
    setNotice(null)
  }

  const update = (field: keyof SignInValues, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (attempted) setErrors(validateSignIn(mode, nextValues))
    if (serverErrors[field]) setServerErrors({ ...serverErrors, [field]: undefined })
  }

  const send = () =>
    mode === 'sign-up' && values.ageGroup
      ? auth.signUp({ nickname: values.nickname.trim(), email: values.email.trim(), password: values.password, lang, ageGroup: values.ageGroup })
      : auth.signIn({ email: values.email.trim(), password: values.password })

  const showFailure = (err: unknown) => {
    const view = authErrorView(err)
    if (view.kind === 'field') {
      setServerErrors({ [view.field]: view.message })
      return
    }
    setNotice(view.message)
    if (view.clearPassword) setValues((v) => ({ ...v, password: '' }))
  }

  const submit = async () => {
    if (pendingRef.current) return
    const found = validateSignIn(mode, values)
    setAttempted(true)
    setErrors(found)
    setServerErrors({})
    setNotice(null)
    if (Object.keys(found).length > 0) return

    pendingRef.current = true
    setPending(true)
    try {
      await send()
      router.replace(next as Href)
    } catch (err) {
      showFailure(err)
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const errorOf = (name: keyof SignInValues): MessageKey | undefined => errors[name] ?? serverErrors[name]

  return { mode, values, notice, pending, switchMode, update, submit, errorOf }
}
