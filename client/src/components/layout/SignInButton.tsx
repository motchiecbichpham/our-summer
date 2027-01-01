import { Link, useLocation } from 'react-router'
import { useI18n } from '../../i18n'
import { signInPath } from '../../lib/paths'
import { Icon } from '../ui'

export function SignInButton({ disabled = false }: { disabled?: boolean }) {
  const { t } = useI18n()
  const location = useLocation()
  const onSignIn = location.pathname === '/sign-in'
  const to = onSignIn ? `/sign-in${location.search}` : signInPath(location.pathname + location.search)
  const content = (
    <>
      <Icon name="user" size={20} stroke={2.5} />
      <span className="sign-in__label">{t('auth.signIn')}</span>
    </>
  )
  if (disabled) {
    return (
      <button type="button" className="btn btn--ghost sign-in" aria-label={t('auth.signIn')} disabled>
        {content}
      </button>
    )
  }
  return (
    <Link className="btn btn--ghost sign-in" to={to} aria-label={t('auth.signIn')}>
      {content}
    </Link>
  )
}
