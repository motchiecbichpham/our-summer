import { StyleSheet, Text } from 'react-native'

import { HubCard } from '../../../../components/hub/HubCard'
import { HubCategoryPicker } from '../../../../components/hub/HubCategoryPicker'
import { HubTabs } from '../../../../components/hub/HubTabs'
import { useHubList, type HubListApi, type HubTab } from '../../../../components/hub/useHubList'
import { Button, EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { LEARN_PATH } from '../../../../navigation/paths'
import { type MessageKey } from '../../../../shared'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// The Device Hub (the web's DeviceHubPage), read-only: the published shelves only. No hub drafts and no admin
// controls (docs/specs/mobile-app.md). Each object shows its SVG drawing; the 3D viewer waits for the WebView renderer.

type TabText = Record<'heading' | 'intro' | 'loading' | 'error' | 'empty' | 'one' | 'other', MessageKey>
const TAB_TEXT: Record<HubTab, TabText> = {
  iot: { heading: 'hub.heading', intro: 'mobile.hub.intro', loading: 'hub.loading', error: 'hub.errorBody', empty: 'hub.empty', one: 'hub.count_one', other: 'hub.count_other' },
  lab: { heading: 'hub.labHeading', intro: 'mobile.hub.intro', loading: 'hub.labLoading', error: 'hub.labErrorBody', empty: 'hub.labEmpty', one: 'hub.labCount_one', other: 'hub.labCount_other' },
}

export default function DeviceHubScreen() {
  const { t, lang } = useI18n()
  const api = useHubList(lang)
  const text = TAB_TEXT[api.tab]
  return (
    <Screen header={<ScreenHeader title={t('nav.hub')} backFallback={LEARN_PATH} />}>
      <Text role="heading" style={styles.heading}>
        {t(text.heading)}
      </Text>
      <Text style={styles.lead}>{t(text.intro)}</Text>
      <HubTabs tab={api.tab} onSelect={api.selectTab} />
      {api.tab === 'lab' ? (
        <Text role="note" style={styles.lead}>
          {t('hub.labSafety')}
        </Text>
      ) : null}
      <Body api={api} text={text} />
    </Screen>
  )
}

function Body({ api, text }: { api: HubListApi; text: TabText }) {
  const { t, lang } = useI18n()
  const { load } = api
  if (load.kind === 'loading') return <Spinner label={t(text.loading)} />
  if (load.kind === 'error' || load.kind === 'notFound') {
    return <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : text.error)} onRetry={api.reload} />
  }
  if (api.devices.length === 0 && api.category === null) return <EmptyState title={t(text.empty)} />

  const count = new Intl.PluralRules(lang).select(api.devices.length) === 'one' ? text.one : text.other
  return (
    <>
      <HubCategoryPicker categories={load.data} category={api.category} onSelect={api.selectCategory} />
      <Text accessibilityLiveRegion="polite" style={styles.count}>
        {t(count, { count: api.devices.length })}
      </Text>
      {api.shown.map((device) => (
        <HubCard key={device.slug} device={device} />
      ))}
      {api.shown.length < api.devices.length ? <Button label={t('mobile.loadMore')} variant="ghost" onPress={api.showMore} /> : null}
    </>
  )
}

const styles = StyleSheet.create({
  heading: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  count: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
