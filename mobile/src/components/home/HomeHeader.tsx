import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

const BADGE_SIZE = 48
/** Lines the greeting may wrap to with a long name (spec E-3). */
const GREETING_LINES = 2

/** The badge's letter: the nickname's first character (an emoji stays whole), upper-cased. */
export function initialOf(nickname: string): string {
  const [first] = Array.from(nickname.trim())
  return first ? first.toLocaleUpperCase() : '?'
}

/** Home's greeting: a round first-letter badge (accounts have no picture), the greeting and one line. No bell. */
export function HomeHeader({ nickname }: { nickname: string }) {
  const { t } = useI18n()
  return (
    <View style={styles.row}>
      <View style={styles.badge} aria-hidden>
        <Text style={styles.initial}>{initialOf(nickname)}</Text>
      </View>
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
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: tokens.color.ink,
    backgroundColor: tokens.color.amber,
  },
  initial: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { flex: 1, gap: tokens.space[1] },
  greeting: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  subtitle: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
