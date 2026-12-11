import { Screen, Spinner } from '../components/ui'
import { useI18n } from '../i18n/useI18n'

/** While the stored session is being checked at launch. */
export function SessionPending() {
  const { t } = useI18n()
  return (
    <Screen>
      <Spinner label={t('mobile.loading')} />
    </Screen>
  )
}
