import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../navigation/paths'
import { AWARD_KEYS, aiLessonPath, experimentPath, relativeTime, type MessageKey, type StarAward, type StarSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'

/** Where an award's content opens; a case study has no screen in the app yet (docs/specs/mobile-app.md). */
const contentPath = (a: StarAward): string | null =>
  a.contentKind === 'experiment' ? experimentPath(a.contentSlug) : a.contentKind === 'ai_lesson' ? aiLessonPath(a.contentSlug) : null

const REMOVED: Record<StarAward['contentKind'], MessageKey> = {
  experiment: 'achievements.removedLab',
  ai_lesson: 'achievements.removedAi',
  case: 'achievements.removedCase',
}

/** The last 10 awards, newest first (the web's StarRecent). A removed item keeps its stars, with no link. */
export function StarRecent({ summary }: { summary: StarSummary }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const next = summary.levels.find((l) => l.level === 2)

  if (summary.recent.length === 0) {
    return (
      <Card eyebrow={t('achievements.recentTitle')}>
        <Text style={styles.text}>{t('achievements.emptyRecent', { name: next?.name ?? '' })}</Text>
        <Button label={t('achievements.openLab')} variant="ghost" onPress={() => router.navigate(CHEMISTRY_LAB_PATH as Href)} style={styles.cta} />
      </Card>
    )
  }
  return (
    <Card eyebrow={t('achievements.recentTitle')}>
      {summary.recent.map((a) => {
        const path = contentPath(a)
        const title = a.contentTitle
        return (
          <View key={`${a.contentKind}:${a.contentSlug}:${a.kind}:${a.awardedAt}`} style={styles.row}>
            <Text style={styles.stars}>{t('stars.plus', { n: a.stars })}</Text>
            <View style={styles.what}>
              <Text style={styles.text}>{t(AWARD_KEYS[a.kind])}</Text>
              {title && path ? (
                <Pressable role="link" accessibilityLabel={title} onPress={() => router.push(path as Href)} style={styles.link}>
                  <Text style={styles.linkText}>{title}</Text>
                </Pressable>
              ) : (
                <Text style={styles.muted}>{title ?? t(REMOVED[a.contentKind])}</Text>
              )}
            </View>
            <Text style={styles.muted}>{relativeTime(a.awardedAt, lang)}</Text>
          </View>
        )
      })}
    </Card>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: tokens.space[3], alignItems: 'center' },
  what: { flex: 1 },
  stars: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  muted: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
  link: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  linkText: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink, textDecorationLine: 'underline' },
  cta: { alignSelf: 'flex-start' },
})
