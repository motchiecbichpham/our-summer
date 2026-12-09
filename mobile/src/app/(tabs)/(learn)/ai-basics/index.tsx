import { StyleSheet, Text, View } from 'react-native'

import { fetchAiLessons } from '../../../../api/aiBasics'
import { AiLessonCard } from '../../../../components/aiBasics/AiLessonCard'
import { useFocusedLoad } from '../../../../components/aiBasics/useLoad'
import { EmptyState, ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { aiListProgress, type AiLessonSummary } from '../../../../shared'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// AI Basics (docs/specs/ai-basics.md, 4): the 9 lessons in order, with the student's progress. The Learn tab is
// signed in, so the "Sign in to save your progress" line never shows here.

export default function AiBasicsScreen() {
  const { t, lang } = useI18n()
  // Back from a lesson, progress, status and recall chips may have changed: it refreshes, keeping the list meanwhile.
  const { load, reload } = useFocusedLoad(lang, (signal) => fetchAiLessons(lang, signal))
  return (
    <Screen>
      <Text style={styles.eyebrow}>{t('nav.ai')}</Text>
      <Text role="heading" style={styles.title}>
        {t('ai.list.heading')}
      </Text>
      <Text style={styles.lead}>{t('ai.list.lead')}</Text>
      {load.kind === 'loading' ? <Spinner label={t('ai.list.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'ai.list.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <Lessons lessons={load.data.data} /> : null}
    </Screen>
  )
}

function Lessons({ lessons }: { lessons: AiLessonSummary[] }) {
  const { t } = useI18n()
  if (lessons.length === 0) return <EmptyState title={t('caseStudy.comingSoon')} />
  const progress = aiListProgress(lessons)
  const text = t('ai.list.progress', { n: progress.finished, total: progress.total })
  return (
    <>
      <View
        role="progressbar"
        accessibilityLabel={t('ai.list.progressLabel')}
        accessibilityValue={{ min: 0, max: progress.total, now: progress.finished, text }}
        style={styles.progress}
      >
        <Text style={styles.progressText}>{text}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { flex: progress.finished }]} />
          <View style={{ flex: progress.total - progress.finished }} />
        </View>
      </View>
      {lessons.map((lesson) => (
        <AiLessonCard key={lesson.slug} lesson={lesson} />
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.muted, textTransform: 'uppercase' },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  progress: { gap: tokens.space[1] },
  progressText: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  track: { flexDirection: 'row', height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.success },
})
