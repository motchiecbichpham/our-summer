import { Link, useLocation } from 'react-router'
import { useI18n } from '../../i18n'
import { signInPath } from '../../lib/safeNext'
import { Icon } from '../ui'

/** Goes to the sign-in page, coming back here afterwards. Becomes the profile menu once accounts exist. */
export function SignInButton() {
  const { t } = useI18n()
  const location = useLocation()
  const onSignIn = location.pathname === '/sign-in'
  const to = onSignIn ? `/sign-in${location.search}` : signInPath(location.pathname + location.search)
  return (
    <Link className="btn btn--ghost sign-in" to={to} aria-label={t('auth.signIn')}>
      <Icon name="user" />
      <span className="sign-in__label">{t('auth.signIn')}</span>
    </Link>
  )
}
