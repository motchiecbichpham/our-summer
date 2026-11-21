import { useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageShell } from '../components/layout'
import { Button, Callout, Icon } from '../components/ui'
import { useI18n } from '../i18n'
import { caseSlugFromPracticePath, safeNext } from '../lib/safeNext'
import { validateSignIn, type SignInErrors, type SignInMode, type SignInValues } from '../lib/signInForm'

const FIELDS: (keyof SignInValues)[] = ['name', 'email', 'password']

/**
 * Sign in / create account. Design only: the form validates, but nobody is signed in
 * until accounts are built (auth spec to come).
 */
export function SignInPage() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const mode: SignInMode = params.get('mode') === 'sign-up' ? 'sign-up' : 'sign-in'
  const next = safeNext(params.get('next'), '')
  const caseSlug = caseSlugFromPracticePath(next)

  const [values, setValues] = useState<SignInValues>({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<SignInErrors>({})
  const [attempted, setAttempted] = useState(false)
  const [comingSoon, setComingSoon] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }

  const switchMode = (to: SignInMode) => {
    const nextParams = new URLSearchParams()
    if (to === 'sign-up') nextParams.set('mode', 'sign-up')
    if (next) nextParams.set('next', next)
    setParams(nextParams, { replace: true })
    setErrors({})
    setAttempted(false)
    setComingSoon(false)
  }

  const update = (field: keyof SignInValues, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (attempted) setErrors(validateSignIn(mode, nextValues))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found = validateSignIn(mode, values)
    setAttempted(true)
    setErrors(found)
    const first = FIELDS.find((f) => found[f])
    if (first) {
      setComingSoon(false)
      refs[first].current?.focus()
      return
    }
    // No accounts yet: say so honestly instead of pretending to sign in.
    setComingSoon(true)
  }

  const field = (name: keyof SignInValues, label: string, type: string, autoComplete: string, hint?: string) => {
    const errorId = `signin-${name}-error`
    const hintId = hint ? `signin-${name}-hint` : undefined
    const error = errors[name]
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
          </p>
        )}
      </div>
    )
  }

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
                >
                  {m === 'sign-in' ? t('signin.tabSignIn') : t('signin.tabSignUp')}
                </button>
              ))}
            </div>

            <div id="signin-panel" role="tabpanel" aria-labelledby={`signin-tab-${mode}`}>
              {caseSlug && <p className="signin__context">{t('signin.context')}</p>}
              <h1 className="signin__title">{mode === 'sign-in' ? t('signin.welcome') : t('signin.startTitle')}</h1>
              <p className="signin__lead">{mode === 'sign-in' ? t('signin.welcomeBody') : t('signin.startBody')}</p>

              <form className="signin__form" noValidate onSubmit={submit}>
                {mode === 'sign-up' && field('name', t('signin.name'), 'text', 'name')}
                {field('email', t('signin.email'), 'email', 'email')}
                {field(
                  'password',
                  t('signin.password'),
                  'password',
                  mode === 'sign-in' ? 'current-password' : 'new-password',
                  mode === 'sign-up' ? t('signin.passwordHint') : undefined,
                )}
                <Button type="submit" variant="pop" className="signin__submit">
                  {mode === 'sign-in' ? t('signin.submitIn') : t('signin.submitUp')}
                </Button>
              </form>

              <div aria-live="polite">
                {comingSoon && (
                  <div className="signin__notice">
                    <Callout tone="tip" title={t('signin.comingSoonTitle')}>
                      <p>{t('signin.comingSoon')}</p>
                    </Callout>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Link className="signin__back" to={caseSlug ? `/case-studies/${caseSlug}` : '/'}>
            {caseSlug ? t('signin.backToCase') : t('detail.back')}
          </Link>
        </div>
      </main>
    </PageShell>
  )
}
