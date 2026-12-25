import { StyleSheet, Text, View } from 'react-native'

import { Avatar } from '../ui'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

const AVATAR_SIZE = 48
/** Lines the greeting may wrap to with a long name (spec E-3). */
const GREETING_LINES = 2

/** Home's greeting: the avatar (as on Profile), the greeting and one line. No bell. */
export function HomeHeader({ nickname }: { nickname: string }) {
  const { t } = useI18n()
  return (
    <View style={styles.row}>
      <Avatar nickname={nickname} size={AVATAR_SIZE} />
      <View style={styles.text}>
        <Text role="heading" style={styles.greeting} numberOfLines={GREETING_LINES}>
          {t('start.greeting', { name: nickname })}
        </Text>
        <Text style={styles.subtitle}>{t('mobile.home.subtitle')}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  text: { flex: 1, gap: tokens.space[1] },
  greeting: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  subtitle: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
