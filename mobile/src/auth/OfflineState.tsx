import { ErrorState, Screen } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { useAuth } from './useSession'

/** A stored session the server can't confirm (no network): the token is kept, and retry asks /me again. */
export function OfflineState() {
  const { t } = useI18n()
  const { refresh } = useAuth()
  return (
    <Screen>
      <ErrorState message={t('mobile.offline')} onRetry={() => void refresh()} />
    </Screen>
  )
}
