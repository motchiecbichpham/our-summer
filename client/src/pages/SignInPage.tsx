import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth, useSession } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { Button, Callout, Icon } from '../components/ui'
import { useI18n, type MessageKey } from '../i18n'
import { AGE_GROUPS, ageButtonKeys } from '../lib/ageGroups'
import { authErrorView } from '../auth/authErrors'
import { caseSlugFromPracticePath, experimentPath, experimentSlugFromPracticePath } from '../lib/paths'
import { safeNext } from '../lib/safeNext'
import { validateSignIn, type SignInErrors, type SignInMode, type SignInValues } from '../auth/signInForm'

const FIELDS: (keyof SignInValues)[] = ['nickname', 'ageGroup', 'email', 'password']

export function SignInPage() {
  const { t, lang } = useI18n()
  const session = useSession()
  const auth = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const mode: SignInMode = params.get('mode') === 'sign-up' ? 'sign-up' : 'sign-in'
  const next = safeNext(params.get('next'), '')
  const caseSlug = caseSlugFromPracticePath(next)
  const experimentSlug = experimentSlugFromPracticePath(next)
  const back = caseSlug
    ? { to: `/case-studies/${caseSlug}`, label: t('signin.backToCase') }
    : experimentSlug
      ? { to: experimentPath(experimentSlug), label: t('signin.backToExperiment') }
      : { to: '/case-studies', label: t('detail.back') }

  const [values, setValues] = useState<SignInValues>({ nickname: '', email: '', password: '', ageGroup: '' })
  const [errors, setErrors] = useState<SignInErrors>({})
  const [serverErrors, setServerErrors] = useState<SignInErrors>({})
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const [showPassword, setShowPassword] = useState(false)
  const refs = {
    nickname: useRef<HTMLInputElement>(null),
    /** The first age button, focused when no range is chosen. */
    ageGroup: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }

  if (session.status === 'signed-in' && !pending) return <Navigate to={next || '/'} replace />

  const switchMode = (to: SignInMode) => {
    const nextParams = new URLSearchParams()
    if (to === 'sign-up') nextParams.set('mode', 'sign-up')
    if (next) nextParams.set('next', next)
    setParams(nextParams, { replace: true })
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

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pendingRef.current) return
    const found = validateSignIn(mode, values)
    setAttempted(true)
    setErrors(found)
    setServerErrors({})
    setNotice(null)
    const first = FIELDS.find((f) => found[f])
    if (first) {
      refs[first].current?.focus()
      return
    }

    pendingRef.current = true
    setPending(true)
    try {
      if (mode === 'sign-up' && values.ageGroup) {
        await auth.signUp({
          nickname: values.nickname.trim(),
          email: values.email.trim(),
          password: values.password,
          lang,
          ageGroup: values.ageGroup,
        })
      } else {
        await auth.signIn({ email: values.email.trim(), password: values.password })
      }
      navigate(next || '/', { replace: true })
    } catch (err) {
      const view = authErrorView(err)
      if (view.kind === 'field') {
        setServerErrors({ [view.field]: view.message })
        refs[view.field].current?.focus()
      } else {
        setNotice(view.message)
        if (view.clearPassword) {
          setValues((v) => ({ ...v, password: '' }))
          refs.password.current?.focus()
        }
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const ageField = () => {
    const errorId = 'signin-ageGroup-error'
    const error = errors.ageGroup ?? serverErrors.ageGroup
    return (
      <fieldset
        className={`field signin__age ${error ? 'is-invalid' : ''}`.trim()}
        aria-describedby={error ? errorId : undefined}
      >
        <legend className="field__label">{t('signin.age')}</legend>
        <div className="signin__age-choices">
          {AGE_GROUPS.map((ageGroup, i) => (
            <label key={ageGroup} className="signin__age-choice">
              <input
                ref={i === 0 ? refs.ageGroup : undefined}
                type="radio"
                name="ageGroup"
                value={ageGroup}
                checked={values.ageGroup === ageGroup}
                onChange={() => update('ageGroup', ageGroup)}
                aria-invalid={!!error}
              />
              <span>{t(ageButtonKeys[ageGroup])}</span>
            </label>
          ))}
        </div>
        {error && (
          <p id={errorId} className="field__error">
            {t(error)}
          </p>
        )}
      </fieldset>
    )
  }

  const field = (name: Exclude<keyof SignInValues, 'ageGroup'>, label: string, type: string, autoComplete: string, hint?: string) => {
    const errorId = `signin-${name}-error`
    const hintId = hint ? `signin-${name}-hint` : undefined
    const error = errors[name] ?? serverErrors[name]
    const isPassword = name === 'password'
    return (
      <div className={`field ${error ? 'is-invalid' : ''}`.trim()}>
        <div className="field__label-row">
          <label className="field__label" htmlFor={`signin-${name}`}>
            {label}
          </label>
          {isPassword && mode === 'sign-in' && (
            <button type="button" className="field__link" title={t('nav.comingSoon')}>
              {t('signin.forgot')}
            </button>
          )}
        </div>
        <div className="field__control">
          <input
            ref={refs[name]}
            id={`signin-${name}`}
            name={name}
            type={isPassword && showPassword ? 'text' : type}
            autoComplete={autoComplete}
            value={values[name]}
            onChange={(e) => update(name, e.target.value)}
            aria-invalid={!!error}
            aria-describedby={[error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined}
          />
          {isPassword && (
            <button
              type="button"
              className="field__toggle"
              aria-label={showPassword ? t('signin.hide') : t('signin.show')}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} />
            </button>
          )}
        </div>
        {hint && !error && (
          <p id={hintId} className="field__hint">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} className="field__error">
            {t(error)}
            {error === 'signin.errEmailTaken' && (
              <>
                {' '}
                <button type="button" className="field__link" onClick={() => switchMode('sign-in')}>
                  {t('signin.signInInstead')}
                </button>
              </>
            )}
          </p>
        )}
      </div>
    )
  }

  const submitLabel =
    mode === 'sign-in'
      ? t(pending ? 'signin.pendingIn' : 'signin.submitIn')
      : t(pending ? 'signin.pendingUp' : 'signin.submitUp')

  return (
    <PageShell activeNavId="" sideNav={false}>
      <main className="home-body">
        <div className="signin">
          <div className="signin__card">
            <div className="signin__tabs" role="tablist" aria-label={t('signin.tabSignIn')}>
              {(['sign-in', 'sign-up'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  id={`signin-tab-${m}`}
                  aria-selected={mode === m}
                  aria-controls="signin-panel"
                  className={`signin__tab ${mode === m ? 'is-active' : ''}`.trim()}
                  onClick={() => switchMode(m)}
                  disabled={pending}
                >
                  {m === 'sign-in' ? t('signin.tabSignIn') : t('signin.tabSignUp')}
                </button>
              ))}
            </div>

            <div id="signin-panel" role="tabpanel" aria-labelledby={`signin-tab-${mode}`}>
              {caseSlug && <p className="signin__context">{t('signin.context')}</p>}
              {experimentSlug && <p className="signin__context">{t('signin.contextExperiment')}</p>}
              <h1 className="signin__title">{mode === 'sign-in' ? t('signin.welcome') : t('signin.startTitle')}</h1>
              <p className="signin__lead">{mode === 'sign-in' ? t('signin.welcomeBody') : t('signin.startBody')}</p>

              <form className="signin__form" noValidate onSubmit={submit} aria-busy={pending}>
                {mode === 'sign-up' &&
                  field('nickname', t('signin.nickname'), 'text', 'nickname', t('signin.nicknameHint'))}
                {mode === 'sign-up' && ageField()}
                {field('email', t('signin.email'), 'email', 'email')}
                {field(
                  'password',
                  t('signin.password'),
                  'password',
                  mode === 'sign-in' ? 'current-password' : 'new-password',
                  mode === 'sign-up' ? t('signin.passwordHint') : undefined,
                )}
                <div aria-live="polite">
                  {notice && (
                    <Callout tone="warn" title={t(mode === 'sign-in' ? 'signin.errTitleIn' : 'signin.errTitleUp')}>
                      <p>{t(notice)}</p>
                    </Callout>
                  )}
                </div>
                <Button type="submit" variant="pop" className="signin__submit" disabled={pending}>
                  {submitLabel}
                </Button>
                {mode === 'sign-up' && <p className="signin__privacy">{t('signin.privacy')}</p>}
              </form>
            </div>
          </div>

          <Link className="signin__back" to={back.to}>
            {back.label}
          </Link>
        </div>
      </main>
    </PageShell>
  )
}
