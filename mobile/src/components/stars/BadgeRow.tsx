import { useRouter, type Href } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { BADGES_PATH } from '../../navigation/paths'
import { badgeState, barRatio, toGo, type StarLevel, type StarSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { TextLink } from '../ui'
import { ToyRing } from './ToyRing'
import { badgeOrder } from './weekDisplay'

const BADGE_WIDTH = 124

/** The 8 toys in a sideways row, the next one first; each one, and "See all", opens Badges. */
export function BadgeRow({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const router = useRouter()
  const openBadges = () => router.push(BADGES_PATH as Href)
  return (
    <View>
      <View style={styles.top}>
        <Text role="heading" style={styles.title}>
          {t('progress.badges')}
        </Text>
        <TextLink role="link" label={t('progress.seeAll')} onPress={openBadges} />
      </View>
      <Text style={styles.level}>{t('progress.level', { level: summary.level, n: summary.total })}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} testID="badge-row" style={styles.row} contentContainerStyle={styles.badges}>
        {badgeOrder(summary.levels, summary.level).map((level) => (
          <Badge key={level.level} level={level} summary={summary} onPress={openBadges} />
        ))}
      </ScrollView>
    </View>
  )
}

function Badge({ level, summary, onPress }: { level: StarLevel; summary: StarSummary; onPress: () => void }) {
  const { t } = useI18n()
  const { name, minStars, imageUrl } = level
  const earned = badgeState(level.level, summary.level) === 'earned'
  const label = earned ? `${name}, ${t('achievements.earned')}` : t('achievements.barAria', { name, value: summary.total, max: minStars })
  return (
    <Pressable role="link" accessibilityLabel={label} onPress={onPress} style={styles.badge}>
      <ToyRing url={imageUrl} ratio={earned ? 1 : barRatio({ value: summary.total, max: minStars })} locked={!earned} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.note}>{earned ? t('achievements.earned') : t('progress.toGo', { n: toGo(level, summary.total) })}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
  title: { flexShrink: 1, fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  level: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  // Out to the screen's edges, so the row visibly goes on.
  row: { marginTop: tokens.space[3], marginHorizontal: -tokens.space[4] },
  badges: { gap: tokens.space[3], paddingHorizontal: tokens.space[4] },
  badge: {
    width: BADGE_WIDTH,
    alignItems: 'center',
    gap: tokens.space[1],
    padding: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderWidth: 1,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.card,
  },
  name: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink, textAlign: 'center' },
  note: { marginTop: 'auto', fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color['ink-2'], textAlign: 'center' },
})
