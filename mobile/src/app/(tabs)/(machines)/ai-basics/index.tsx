import { StyleSheet, Text, View } from 'react-native'

import { fetchAiLessons } from '../../../../api/aiBasics'
import { AiLessonCard } from '../../../../components/aiBasics/AiLessonCard'
import { useFocusedLoad } from '../../../../components/data/useLoad'
import { ScenePage, TitleHero } from '../../../../components/layout'
import { Card, EmptyState, ErrorState, ProgressBar, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { aiListProgress, type AiLessonSummary } from '../../../../shared'
import { text } from '../../../../theme/text'
import { tokens } from '../../../../theme/tokens'

// The AI tab: AI Basics (docs/specs/ai-basics.md, 4), the 9 lessons in order with the student's progress; the next one
// to do is open, with its button. The tabs are signed in, so "Sign in to save your progress" never shows here.

const HERO_HEIGHT = 205

export default function AiBasicsScreen() {
  const { t, lang } = useI18n()
  // Back from a lesson, progress, status and recall chips may have changed: it refreshes, keeping the list meanwhile.
  const { load, reload } = useFocusedLoad(lang, (signal) => fetchAiLessons(lang, signal))
  return (
    <ScenePage scene="ai" heroHeight={HERO_HEIGHT} hero={<TitleHero title={t('ai.list.heading')} subtitle={t('ai.list.lead')} />}>
      {load.kind === 'loading' ? <Spinner label={t('ai.list.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'ai.list.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <Lessons lessons={load.data.data} /> : null}
    </ScenePage>
  )
}

/** The first playable lesson not finished yet. */
const nextLesson = (lessons: readonly AiLessonSummary[]) => lessons.find((lesson) => lesson.hasActivity && lesson.status !== 'finished')

function Lessons({ lessons }: { lessons: AiLessonSummary[] }) {
  const { t } = useI18n()
  if (lessons.length === 0) return <EmptyState title={t('caseStudy.comingSoon')} />
  const { finished, total } = aiListProgress(lessons)
  const progressText = t('ai.list.progress', { n: finished, total })
  const next = nextLesson(lessons)
  return (
    <>
      <Card>
        <View style={styles.top}>
          <Text role="heading" style={styles.title}>
            {t('nav.ai')}
          </Text>
          <Text style={text.strong}>{progressText}</Text>
        </View>
        <ProgressBar ratio={finished / total} color="green" height={16} a11y={{ label: t('ai.list.progressLabel'), max: total, now: finished, text: progressText }} />
      </Card>
      <View style={styles.lessons}>
        {lessons.map((lesson) => (
          <AiLessonCard key={lesson.slug} lesson={lesson} current={lesson === next} />
        ))}
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[1] },
  title: text.heading,
  lessons: { gap: tokens.space[3] },
})
