import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { AI_BASICS_PATH, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { ListItem } from '../ui'

const LINKS: readonly { key: MessageKey; path: string }[] = [
  { key: 'nav.life', path: LIFE_SCIENCE_PATH },
  { key: 'nav.lab', path: CHEMISTRY_LAB_PATH },
  // Hidden while the IoT lab is rebuilt (no case studies are seeded); the screens stay at /case-studies and /device-hub.
  // { key: 'nav.cases', path: CASE_STUDIES_PATH },
  { key: 'nav.ai', path: AI_BASICS_PATH },
  // { key: 'nav.hub', path: DEVICE_HUB_PATH },
]

/** Home's "Or look around": the Learn tab's sections. */
export function LearnLinks({ highlighted }: { highlighted: boolean }) {
  const { t } = useI18n()
  const router = useRouter()
  return (
    <View style={[styles.box, highlighted ? styles.ring : null]}>
      <Text style={styles.heading}>{t('start.lookAround')}</Text>
      {LINKS.map(({ key, path }) => (
        <ListItem key={key} title={t(key)} onPress={() => router.push(path as Href)} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2], padding: tokens.space[1], borderRadius: tokens.radius.lg, borderWidth: 2, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.ink },
  heading: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.muted },
})
