import { EmptyState, Screen } from '../ui'
import { useI18n } from '../../i18n/useI18n'

/** A tab that exists on the web but not in this app yet: its real state, not placeholder content. */
export function ComingSoonScreen() {
  const { t } = useI18n()
  return (
    <Screen>
      <EmptyState title={t('mobile.comingSoon.title')} body={t('mobile.comingSoon.body')} />
    </Screen>
  )
}
