import { useEffect, useRef, useState, type FormEvent } from 'react'
import { deleteAccount } from '../../api/profile'
import { useI18n, type MessageKey } from '../../i18n'
import { Button, Icon } from '../ui'
import { profileErrorView } from './profileDisplay'

type DeleteAccountDialogProps = {
  onClose: () => void
  onDeleted: () => void
  onSignedOut: () => void
}

export function DeleteAccountDialog({ onClose, onDeleted, onSignedOut }: DeleteAccountDialogProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [fieldError, setFieldError] = useState<MessageKey | null>(null)
  const [formError, setFormError] = useState<MessageKey | null>(null)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    cancelRef.current?.focus()
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (pendingRef.current) return
    setFormError(null)
    if (!password) {
      setFieldError('profile.errCurrentRequired')
      inputRef.current?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      await deleteAccount(password)
      onDeleted()
      return
    } catch (err) {
      const view = profileErrorView(err)
      if (view.kind === 'signed-out') onSignedOut()
      else if (view.kind === 'field') {
        setFieldError(view.message)
        setPassword('')
        inputRef.current?.focus()
      } else setFormError(view.message)
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="sim-dialog profile-delete"
      aria-labelledby="profile-delete-title"
      aria-describedby="profile-delete-body"
      onCancel={(e) => {
        e.preventDefault()
        if (!pendingRef.current) onClose()
      }}
    >
      <h2 id="profile-delete-title" className="title">
        {t('profile.deleteTitle')}
      </h2>
      <p id="profile-delete-body">{t('profile.deleteBody')}</p>
      <form className="profile-form" noValidate onSubmit={submit} aria-busy={pending}>
        <div className={`field ${fieldError ? 'is-invalid' : ''}`.trim()}>
          <label className="field__label" htmlFor="profile-delete-password">
            {t('profile.password')}
          </label>
          <div className="field__control field__control--toggle">
            <input
              ref={inputRef}
              id="profile-delete-password"
              name="deletePassword"
              type={shown ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setFieldError(null)
              }}
              aria-invalid={!!fieldError}
              aria-describedby={fieldError ? 'profile-delete-password-error' : undefined}
            />
            <button
              type="button"
              className="field__toggle"
              aria-label={shown ? t('signin.hide') : t('signin.show')}
              aria-pressed={shown}
              onClick={() => setShown(!shown)}
            >
              <Icon name={shown ? 'eyeOff' : 'eye'} />
            </button>
          </div>
          {fieldError && (
            <p id="profile-delete-password-error" className="field__error">
              {t(fieldError)}
            </p>
          )}
        </div>
        <div aria-live="polite">{formError && <p className="field__error">{t(formError)}</p>}</div>
        <div className="profile-form__actions">
          <Button ref={cancelRef} onClick={onClose} disabled={pending}>
            {t('profile.cancel')}
          </Button>
          <Button type="submit" variant="pop" className="btn--danger" disabled={pending}>
            {t(pending ? 'profile.deleting' : 'profile.deleteButton')}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
