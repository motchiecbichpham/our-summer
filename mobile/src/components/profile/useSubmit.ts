import { useRef, useState } from 'react'

import { type MessageKey, type ProfileErrorField } from '../../shared'
import { profileErrorView } from './profileErrors'

/** Field errors by input name (the form maps the API's `field` to its own input names). */
export type FieldErrors = Partial<Record<string, MessageKey>>

/**
 * Runs one profile request at a time (a second press does nothing) and sorts a failure: a field error goes under the
 * input named by `inputOf`, anything else is the form's message. A 401 has already signed the app out.
 */
export function useSubmit(inputOf: (field: ProfileErrorField) => string | undefined) {
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const [formError, setFormError] = useState<MessageKey | null>(null)
  const [serverErrors, setServerErrors] = useState<FieldErrors>({})

  const run = async (task: () => Promise<void>) => {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setFormError(null)
    setServerErrors({})
    try {
      await task()
    } catch (err) {
      const view = profileErrorView(err)
      if (view.kind === 'signed-out') return
      const input = view.kind === 'field' ? inputOf(view.field) : undefined
      if (view.kind === 'field' && input) setServerErrors({ [input]: view.message })
      else setFormError(view.message)
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return { pending, formError, serverErrors, run, clearServerError: (input: string) => setServerErrors((e) => ({ ...e, [input]: undefined })) }
}
