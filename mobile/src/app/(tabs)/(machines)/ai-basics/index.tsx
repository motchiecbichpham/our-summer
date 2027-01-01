import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { fetchAiLessons } from '../../../../api/aiBasics'
import { useSession } from '../../../../auth/useSession'
import { AiLessonCard } from '../../../../components/aiBasics/AiLessonCard'
import { useFocusedLoad } from '../../../../components/data/useLoad'
import { ScenePage, TitleHero } from '../../../../components/layout'
import { Button, Card, EmptyState, ErrorState, FilterChip, ProgressBar, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { AGE_GROUPS, ageLongLabel, aiListProgress, aiMixPath, aiUnits, defaultAiLevel, isAiMixOpen, lessonsAt, type AgeGroup, type AiLessonSummary } from '../../../../shared'
import { text } from '../../../../theme/text'
import { tokens } from '../../../../theme/tokens'

// The AI tab: AI Basics (docs/specs/ai-basics.md, 4), one age level's lessons by unit with the student's progress; the
// next one to do is open, with its button. It opens at the student's own age range. The tabs are signed in, so "Sign in to save your progress" never shows here.

const HERO_HEIGHT = 205

export default function AiBasicsScreen() {
  const { t, lang } = useI18n()
  const session = useSession()
  const [picked, setPicked] = useState<AgeGroup | null>(null)
  const level = picked ?? defaultAiLevel(session.status === 'signed-in' ? session.user.ageGroup : null)
  // Back from a lesson, progress, status and recall chips may have changed: it refreshes, keeping the list meanwhile.
  const { load, reload } = useFocusedLoad(lang, (signal) => fetchAiLessons(lang, signal))
  return (
    <ScenePage scene="ai" heroHeight={HERO_HEIGHT} hero={<TitleHero title={t('ai.list.heading')} subtitle={t('ai.list.lead')} />}>
      <View role="radiogroup" accessibilityLabel={t('ai.level.label')} style={styles.levels}>
        {AGE_GROUPS.map((group) => (
          <FilterChip key={group} role="radio" label={ageLongLabel(t, group)} selected={group === level} onPress={() => setPicked(group)} />
        ))}
      </View>
      {load.kind === 'loading' ? <Spinner label={t('ai.list.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'ai.list.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <Lessons level={level} lessons={lessonsAt(load.data.data, level)} /> : null}
    </ScenePage>
  )
}

/** The first playable lesson not finished yet. */
const nextLesson = (lessons: readonly AiLessonSummary[]) => lessons.find((lesson) => lesson.hasActivity && lesson.status !== 'finished')

function Lessons({ level, lessons }: { level: AgeGroup; lessons: AiLessonSummary[] }) {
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
      {aiUnits(lessons).map((unit) => (
        <View key={unit.unit} style={styles.lessons}>
          <View>
            <Text style={text.smallStrong}>{t('ai.unit.label', { n: unit.unit })}</Text>
            <Text role="heading" style={styles.title}>
              {t(unit.titleKey)}
            </Text>
          </View>
          {unit.lessons.map((lesson) => (
            <AiLessonCard key={lesson.slug} lesson={lesson} current={lesson === next} />
          ))}
        </View>
      ))}
      <MixCard level={level} open={isAiMixOpen(lessons)} />
      <Text style={text.small}>{t('ai.list.credit')}</Text>
    </>
  )
}

function MixCard({ level, open }: { level: AgeGroup; open: boolean }) {
  const { t } = useI18n()
  const router = useRouter()
  return (
    <Card title={t('ai.mix.title')}>
      <Text style={text.body}>{t(open ? 'ai.mix.lead' : 'ai.mix.locked')}</Text>
      {open ? <Button role="link" label={t('ai.mix.cta')} onPress={() => router.push(aiMixPath(level) as Href)} /> : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[1] },
  title: text.heading,
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  lessons: { gap: tokens.space[3] },
})
