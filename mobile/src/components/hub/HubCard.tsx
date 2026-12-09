import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { DEVICE_HUB_PATH } from '../../navigation/paths'
import { type HubDevice } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Card, SvgImage } from '../ui'

const THUMB_SIZE = 72

/** One object in the Device Hub list: its drawing, name and role; the whole card opens it. */
export function HubCard({ device }: { device: HubDevice }) {
  const router = useRouter()
  return (
    <Pressable role="link" accessibilityLabel={device.name} onPress={() => router.push(`${DEVICE_HUB_PATH}/${device.slug}` as Href)} style={styles.press}>
      <Card style={styles.card}>
        <SvgImage url={device.imageUrl} size={THUMB_SIZE} />
        <View style={styles.text}>
          <Text style={styles.name}>{device.name}</Text>
          <Text style={styles.role}>{device.role}</Text>
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { minHeight: MIN_TOUCH_TARGET },
  card: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  text: { flex: 1, gap: tokens.space[1] },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  role: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
