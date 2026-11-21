import { useI18n } from '../../i18n'
import { Icon } from '../ui'

/** Reserved slot for accounts. Becomes the profile menu once sign-in exists. */
export function SignInButton() {
  const { t } = useI18n()
  return (
    <button type="button" className="btn btn--ghost sign-in" title={t('nav.comingSoon')} aria-label={t('auth.signIn')}>
      <Icon name="user" />
      <span className="sign-in__label">{t('auth.signIn')}</span>
    </button>
  )
}
