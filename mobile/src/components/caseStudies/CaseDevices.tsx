import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type CaseStudyDetailDevice } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { frontViewUrl } from '../hub/hubViews'
import { Pill, SvgImage } from '../ui'
import { deviceKinds, deviceLabel } from './caseDisplay'

const VIEW_SIZE = 72

/**
 * The devices of a case, each with its front view (the Device Hub drawing) and what it does. The web's 3D explorer
 * (spin and six sides) waits for the WebView renderer; a list stands in for it.
 */
export function CaseDevices({ devices }: { devices: CaseStudyDetailDevice[] }) {
  const { t } = useI18n()
  return (
    <View role="list" accessibilityLabel={t('detail.deviceList')} style={styles.list}>
      {devices.map((device) => (
        <View key={device.slug} role="listitem" style={styles.row}>
          <SvgImage url={frontViewUrl(device.slug)} size={VIEW_SIZE} />
          <View style={styles.text}>
            <Text style={styles.name}>{deviceLabel(device)}</Text>
            <Pill label={`${deviceKinds[device.kind].symbol} ${t(`deviceKind.${device.kind}`)}`} tone={deviceKinds[device.kind].tone} />
            <Text style={styles.body}>{device.shortDescription}</Text>
            {device.purpose ? <Text style={styles.body}>{device.purpose}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[3] },
  row: { flexDirection: 'row', gap: tokens.space[3], padding: tokens.space[3], borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.raised },
  text: { flex: 1, gap: tokens.space[1] },
  name: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  body: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
