import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { changeEmail, changePassword, updateProfile } from '../../api/profile'
import { type AgeGroup, type Profile, type ProfileErrorField } from '../../api/types'
import { languages, useI18n, type LangCode, type MessageKey } from '../../i18n'
import { AGE_GROUPS, ageLongLabel } from '../../lib/ageGroups'
import { emailError, nicknameError, passwordError } from '../../auth/signInForm'
import { Button, Card, Icon, type FactTone, type IconName } from '../ui'
import { currentPasswordError } from '../../lib/profileRules'
import { profileErrorView } from './profileDisplay'

export type RowId = 'nickname' | 'ageGroup' | 'email' | 'password' | 'language'

const ROWS: readonly RowId[] = ['nickname', 'ageGroup', 'email', 'password', 'language']
const STATUS_MS = 4000
const LONG_STATUS_MS = 7000

type ProfileInfoCardProps = {
  profile: Profile
  onChange: (profile: Profile) => void
  onSignedOut: () => void
}

type RowStatus = { row: RowId; message: MessageKey }

export function ProfileInfoCard({ profile, onChange, onSignedOut }: ProfileInfoCardProps) {
  const { t, setLang } = useI18n()
  const [open, setOpen] = useState<RowId | null>(null)
  const [status, setStatus] = useState<RowStatus | null>(null)
  const [focusRow, setFocusRow] = useState<RowId | null>(null)
  const buttons = useRef<Partial<Record<RowId, HTMLButtonElement | null>>>({})

  useEffect(() => {
    if (!focusRow) return
    buttons.current[focusRow]?.focus()
    setFocusRow(null)
  }, [focusRow])

  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(null), status.message === 'profile.passwordChanged' ? LONG_STATUS_MS : STATUS_MS)
    return () => clearTimeout(timer)
  }, [status])

  const close = (row: RowId) => {
    setOpen(null)
    setFocusRow(row)
  }

  const saved = (row: RowId, next: Profile, message: MessageKey = 'profile.saved') => {
    onChange(next)
    setStatus({ row, message })
    close(row)
  }

  const edit = (row: RowId) => {
    setStatus(null)
    setOpen(row)
  }

  const languageName = languages.find((l) => l.code === profile.preferredLang)?.name ?? profile.preferredLang

  const views: Record<RowId, { label: MessageKey; value: ReactNode; action: MessageKey }> = {
    nickname: { label: 'profile.nickname', value: profile.nickname, action: 'profile.edit' },
    ageGroup: {
      label: 'profile.ageGroup',
      value: profile.ageGroup ? ageLongLabel(t, profile.ageGroup) : t('profile.notSet'),
      action: 'profile.edit',
    },
    email: { label: 'profile.email', value: profile.email, action: 'profile.edit' },
    password: { label: 'profile.password', value: <span aria-hidden="true">••••••••</span>, action: 'profile.change' },
    language: { label: 'profile.language', value: <span lang={profile.preferredLang}>{languageName}</span>, action: 'profile.edit' },
  }

  const form = (row: RowId) => {
    const common = { onCancel: () => close(row), onSignedOut }
    switch (row) {
      case 'nickname':
        return (
          <FieldsForm
            {...common}
            fields={[
              {
                name: 'nickname',
                label: t('profile.nickname'),
                type: 'text',
                autoComplete: 'nickname',
                initial: profile.nickname,
                validate: nicknameError,
                errorField: 'nickname',
              },
            ]}
            submit={async ({ nickname }) => {
              saved(row, await updateProfile({ nickname: nickname.trim() }))
            }}
          />
        )
      case 'ageGroup':
        return (
          <AgeForm
            {...common}
            current={profile.ageGroup}
            submit={async (ageGroup) => {
              saved(row, await updateProfile({ ageGroup }))
            }}
          />
        )
      case 'email':
        return (
          <FieldsForm
            {...common}
            fields={[
              {
                name: 'email',
                label: t('profile.newEmail'),
                type: 'email',
                autoComplete: 'email',
                validate: emailError,
                errorField: 'email',
              },
              {
                name: 'currentPassword',
                label: t('profile.currentPassword'),
                type: 'password',
                autoComplete: 'current-password',
                validate: currentPasswordError,
                errorField: 'currentPassword',
              },
            ]}
            submit={async ({ email, currentPassword }) => {
              saved(row, await changeEmail({ email: email.trim(), currentPassword }))
            }}
          />
        )
      case 'password':
        return (
          <FieldsForm
            {...common}
            fields={[
              {
                name: 'currentPassword',
                label: t('profile.currentPassword'),
                type: 'password',
                autoComplete: 'current-password',
                validate: currentPasswordError,
                errorField: 'currentPassword',
              },
              {
                name: 'newPassword',
                label: t('profile.newPassword'),
                type: 'password',
                autoComplete: 'new-password',
                hint: t('signin.passwordHint'),
                validate: passwordError,
                errorField: 'password',
              },
            ]}
            submit={async ({ currentPassword, newPassword }) => {
              saved(row, await changePassword({ currentPassword, newPassword }), 'profile.passwordChanged')
            }}
          />
        )
      case 'language':
        return (
          <LanguageForm
            {...common}
            current={profile.preferredLang}
            submit={async (lang) => {
              const next = await updateProfile({ lang })
              setLang(next.preferredLang)
              saved(row, next)
            }}
          />
        )
    }
  }

  return (
    <Card title={t('profile.infoTitle')} className="profile-info">
      <p className="profile-info__private">
        <Icon name="lock" size={14} />
        {t('profile.private')}
      </p>
      <div className="profile-info__rows">
        {ROWS.map((row) => {
          const view = views[row]
          return (
            <InfoRow
              key={row}
              id={row}
              label={t(view.label)}
              value={view.value}
              actionLabel={t(view.action)}
              actionAriaLabel={t('profile.editField', { field: t(view.label) })}
              editing={open === row}
              status={status?.row === row ? t(status.message) : null}
              buttonRef={(el) => {
                buttons.current[row] = el
              }}
              onEdit={() => edit(row)}
            >
              {open === row && form(row)}
            </InfoRow>
          )
        })}
      </div>
    </Card>
  )
}

const ROW_LOOK: Record<RowId, { icon: IconName; tone: FactTone }> = {
  nickname: { icon: 'user', tone: 'purple' },
  ageGroup: { icon: 'cake', tone: 'coral' },
  email: { icon: 'mail', tone: 'sky' },
  password: { icon: 'lock', tone: 'sun' },
  language: { icon: 'globe', tone: 'green' },
}

type InfoRowProps = {
  id: RowId
  label: string
  value: ReactNode
  actionLabel: string
  actionAriaLabel: string
  editing: boolean
  status: string | null
  buttonRef?: (el: HTMLButtonElement | null) => void
  onEdit: () => void
  children?: ReactNode
}

export function InfoRow(props: InfoRowProps) {
  const labelId = `profile-row-${props.id}`
  return (
    <div className={`profile-info__row ${props.editing ? 'is-editing' : ''}`.trim()} role="group" aria-labelledby={labelId}>
      <span className={`icon-tile profile-info__icon tone--${ROW_LOOK[props.id].tone}`}>
        <Icon name={ROW_LOOK[props.id].icon} size={24} stroke={2.5} />
      </span>
      <span id={labelId} className="profile-info__label">
        {props.label}
      </span>
      {props.editing ? (
        <div className="profile-info__form">{props.children}</div>
      ) : (
        <>
          <span className="profile-info__value">{props.value}</span>
          <Button
            ref={props.buttonRef}
            className="btn--small profile-info__action"
            aria-label={props.actionAriaLabel}
            onClick={props.onEdit}
          >
            {props.actionLabel}
          </Button>
        </>
      )}
      <p className="profile-info__status" role="status">
        {props.status && (
          <>
            <span aria-hidden="true">✓ </span>
            {props.status}
          </>
        )}
      </p>
    </div>
  )
}

type FieldSpec = {
  name: string
  label: string
  type: 'text' | 'email' | 'password'
  autoComplete: string
  initial?: string
  hint?: string
  validate: (value: string) => MessageKey | undefined
  errorField: ProfileErrorField
}

type FormCommon = { onCancel: () => void; onSignedOut: () => void }

function useSubmit(onSignedOut: () => void) {
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const [formError, setFormError] = useState<MessageKey | null>(null)

  const run = async (task: () => Promise<void>, onFieldError: (field: ProfileErrorField, message: MessageKey) => boolean) => {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setFormError(null)
    try {
      await task()
    } catch (err) {
      const view = profileErrorView(err)
      if (view.kind === 'signed-out') onSignedOut()
      else if (view.kind === 'field' && onFieldError(view.field, view.message)) {
        // Shown under the field.
      } else setFormError(view.message)
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return { pending, formError, run }
}

function onEscape(onCancel: () => void, pending: boolean) {
  return (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || pending) return
    event.preventDefault()
    event.stopPropagation()
    onCancel()
  }
}

function FieldsForm({
  fields,
  submit,
  onCancel,
  onSignedOut,
}: FormCommon & { fields: FieldSpec[]; submit: (values: Record<string, string>) => Promise<void> }) {
  const { t } = useI18n()
  const baseId = useId()
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.initial ?? ''])),
  )
  const [errors, setErrors] = useState<Record<string, MessageKey | undefined>>({})
  const [attempted, setAttempted] = useState(false)
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const inputs = useRef<Record<string, HTMLInputElement | null>>({})
  const { pending, formError, run } = useSubmit(onSignedOut)

  useEffect(() => {
    const first = inputs.current[fields[0].name]
    first?.focus()
    if (first && fields[0].initial) first.select()
    // Only when the form opens.
  }, [])

  const check = (next: Record<string, string>) =>
    Object.fromEntries(fields.map((f) => [f.name, f.validate(next[f.name])]))

  const update = (name: string, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    setErrors(attempted ? check(next) : { ...errors, [name]: undefined })
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    const found = check(values)
    setAttempted(true)
    setErrors(found)
    const firstInvalid = fields.find((f) => found[f.name])
    if (firstInvalid) {
      inputs.current[firstInvalid.name]?.focus()
      return
    }
    void run(
      () => submit(values),
      (field, message) => {
        const target = fields.find((f) => f.errorField === field)
        if (!target) return false
        setErrors((current) => ({ ...current, [target.name]: message }))
        if (target.type === 'password') setValues((current) => ({ ...current, [target.name]: '' }))
        inputs.current[target.name]?.focus()
        return true
      },
    )
  }

  return (
    <form className="profile-form" noValidate onSubmit={onSubmit} onKeyDown={onEscape(onCancel, pending)} aria-busy={pending}>
      {fields.map((f) => {
        const id = `${baseId}-${f.name}`
        const error = errors[f.name]
        const errorId = `${id}-error`
        const hintId = f.hint ? `${id}-hint` : undefined
        const isPassword = f.type === 'password'
        return (
          <div key={f.name} className={`field ${error ? 'is-invalid' : ''}`.trim()}>
            <label className="field__label" htmlFor={id}>
              {f.label}
            </label>
            <div className={`field__control ${isPassword ? 'field__control--toggle' : ''}`.trim()}>
              <input
                ref={(el) => {
                  inputs.current[f.name] = el
                }}
                id={id}
                name={f.name}
                type={isPassword && shown[f.name] ? 'text' : f.type}
                autoComplete={f.autoComplete}
                value={values[f.name]}
                onChange={(e) => update(f.name, e.target.value)}
                aria-invalid={!!error}
                aria-describedby={[error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined}
              />
              {isPassword && (
                <button
                  type="button"
                  className="field__toggle"
                  aria-label={shown[f.name] ? t('signin.hide') : t('signin.show')}
                  aria-pressed={!!shown[f.name]}
                  onClick={() => setShown({ ...shown, [f.name]: !shown[f.name] })}
                >
                  <Icon name={shown[f.name] ? 'eyeOff' : 'eye'} />
                </button>
              )}
            </div>
            {f.hint && !error && (
              <p id={hintId} className="field__hint">
                {f.hint}
              </p>
            )}
            {error && (
              <p id={errorId} className="field__error">
                {t(error)}
              </p>
            )}
          </div>
        )
      })}
      <FormActions pending={pending} formError={formError} onCancel={onCancel} />
    </form>
  )
}

function LanguageForm({
  current,
  submit,
  onCancel,
  onSignedOut,
}: FormCommon & { current: LangCode; submit: (lang: LangCode) => Promise<void> }) {
  const { t } = useI18n()
  const name = useId()
  const [choice, setChoice] = useState<LangCode>(current)
  const firstRef = useRef<HTMLInputElement>(null)
  const { pending, formError, run } = useSubmit(onSignedOut)

  useEffect(() => {
    firstRef.current?.closest('fieldset')?.querySelector<HTMLInputElement>('input:checked')?.focus()
  }, [])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void run(() => submit(choice), () => false)
  }

  return (
    <form className="profile-form" noValidate onSubmit={onSubmit} onKeyDown={onEscape(onCancel, pending)} aria-busy={pending}>
      <fieldset className="profile-form__langs">
        <legend className="visually-hidden">{t('profile.language')}</legend>
        {languages.map((l, i) => (
          <label key={l.code} className="profile-form__lang" lang={l.code}>
            <input
              ref={i === 0 ? firstRef : undefined}
              type="radio"
              name={name}
              value={l.code}
              checked={choice === l.code}
              onChange={() => setChoice(l.code)}
            />
            {l.name}
          </label>
        ))}
      </fieldset>
      <FormActions pending={pending} formError={formError} onCancel={onCancel} />
    </form>
  )
}

function AgeForm({
  current,
  submit,
  onCancel,
  onSignedOut,
}: FormCommon & { current: AgeGroup | null; submit: (ageGroup: AgeGroup) => Promise<void> }) {
  const { t } = useI18n()
  const name = useId()
  const [choice, setChoice] = useState<AgeGroup | null>(current)
  const [missing, setMissing] = useState(false)
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  const { pending, formError, run } = useSubmit(onSignedOut)

  useEffect(() => {
    const fieldset = fieldsetRef.current
    ;(fieldset?.querySelector<HTMLInputElement>('input:checked') ?? fieldset?.querySelector('input'))?.focus()
  }, [])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!choice) {
      setMissing(true)
      return
    }
    void run(() => submit(choice), () => false)
  }

  return (
    <form className="profile-form" noValidate onSubmit={onSubmit} onKeyDown={onEscape(onCancel, pending)} aria-busy={pending}>
      <fieldset ref={fieldsetRef} className="profile-form__langs">
        <legend className="visually-hidden">{t('profile.ageGroup')}</legend>
        {AGE_GROUPS.map((ageGroup) => (
          <label key={ageGroup} className="profile-form__lang">
            <input
              type="radio"
              name={name}
              value={ageGroup}
              checked={choice === ageGroup}
              onChange={() => {
                setChoice(ageGroup)
                setMissing(false)
              }}
            />
            {ageLongLabel(t, ageGroup)}
          </label>
        ))}
      </fieldset>
      {missing && <p className="field__error">{t('signin.errAge')}</p>}
      <FormActions pending={pending} formError={formError} onCancel={onCancel} />
    </form>
  )
}

function FormActions({ pending, formError, onCancel }: { pending: boolean; formError: MessageKey | null; onCancel: () => void }) {
  const { t } = useI18n()
  return (
    <>
      <div aria-live="polite">{formError && <p className="field__error">{t(formError)}</p>}</div>
      <div className="profile-form__actions">
        <Button type="submit" variant="pop" className="btn--small" disabled={pending}>
          {t(pending ? 'profile.saving' : 'profile.save')}
        </Button>
        <Button className="btn--small" onClick={onCancel} disabled={pending}>
          {t('profile.cancel')}
        </Button>
      </div>
    </>
  )
}
