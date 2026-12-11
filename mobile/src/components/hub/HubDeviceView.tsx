import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type HubDeviceDetail, type HubShelf, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { SvgImage } from '../ui'
import { HUB_VIEWS, viewUrl } from './hubViews'

// The labels of the two facts on a device, by shelf (the web's `shelfText`); toys read like devices.
const FACT_LABELS: Record<HubShelf, [MessageKey, MessageKey]> = {
  iot: ['hub.role', 'hub.modelledOn'],
  lab: ['hub.labProperty', 'hub.labGoodFor'],
  toy: ['hub.role', 'hub.modelledOn'],
}

const VIEW_SIZE = 148

/** A Device Hub object: its six drawn views, its category, and the two facts. (The web's 3D stage comes later.) */
export function HubDeviceView({ device }: { device: HubDeviceDetail }) {
  const { t } = useI18n()
  const [first, second] = FACT_LABELS[device.category.shelf]
  return (
    <View style={styles.main}>
      <Text style={styles.eyebrow}>{device.category.name}</Text>
      <Text role="heading" style={styles.title}>
        {device.name}
      </Text>
      <View style={styles.views}>
        {HUB_VIEWS.map(({ view, labelKey }) => (
          <View key={view} style={styles.view}>
            <SvgImage url={viewUrl(device.imageUrl, view)} size={VIEW_SIZE} label={`${device.name}, ${t(labelKey)}`} />
            <Text style={styles.viewLabel}>{t(labelKey)}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.factLabel}>{t(first)}</Text>
      <Text style={styles.fact}>{device.role}</Text>
      <Text style={styles.factLabel}>{t(second)}</Text>
      <Text style={styles.fact}>{device.modelledOn}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[2] },
  eyebrow: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  views: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[3], paddingVertical: tokens.space[3] },
  view: { gap: tokens.space[1], alignItems: 'center' },
  viewLabel: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.muted },
  factLabel: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.muted },
  fact: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
