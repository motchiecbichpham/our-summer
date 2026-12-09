import { Link, useLocalSearchParams, type Href } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { fetchHubDevice } from '../../../../api/deviceHub'
import { useLoad } from '../../../../components/data/useLoad'
import { HubDeviceView } from '../../../../components/hub/HubDeviceView'
import { ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { DEVICE_HUB_PATH } from '../../../../navigation/paths'
import { fontFamily } from '../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../theme/tokens'

// A Device Hub object (the web's DetailedDevicePage), read-only. Back goes to the Device Hub.

export default function HubDeviceScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`hub-device:${slug}:${lang}`, (signal) => fetchHubDevice(slug, lang, signal))
  const back = `← ${t('hub.backToList')}`
  return (
    <Screen>
      <Link href={DEVICE_HUB_PATH as Href} role="link" accessibilityLabel={back} style={styles.back}>
        {back}
      </Link>
      {load.kind === 'loading' ? <Spinner label={t('hub.detailLoading')} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t('hub.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'hub.deviceError')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <HubDeviceView device={load.data} /> : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
