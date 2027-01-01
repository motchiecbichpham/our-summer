import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { ageLongLabel, aiLessonPath, aiModes, aiPracticePath, type AiLessonDetail } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { minutesFact } from '../data/factDisplay'
import { AnswerText } from '../lab/AnswerText'
import { Callout } from '../lab/Callout'
import { PageHeading } from '../layout'
import { Button, FactTiles, NavLink, Pill } from '../ui'
import { modeViews } from './aiDisplay'
import { AiLessonLearning } from './AiLessonLearning'
import { LessonGuide } from './LessonGuide'
import { WorkedExample } from './WorkedExample'

/** An AI lesson (docs/specs/ai-basics.md, 4): its heading, the puzzle, the guess and the big idea. */
export function AiLessonView({ lesson }: { lesson: AiLessonDetail }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  return (
    <>
      <PageHeading tag={<Tags lesson={lesson} />} title={lesson.title} lead={lesson.summary} />
      <FactTiles facts={[minutesFact(lesson.minutes, t), { ...modeViews[lesson.mode], label: t(aiModes[lesson.mode].labelKey) }]} />
      <Callout tone="sun" icon="suggestion" title={t('ai.lesson.hook')}>
        <AnswerText text={lesson.hook} />
        <LessonGuide goal={lesson.goal} task={lesson.task} />
      </Callout>
      <WorkedExample text={lesson.workedExample} />
      {lesson.hasActivity ? null : <Text style={styles.soon}>{t('caseStudy.comingSoon')}</Text>}
      <AiLessonLearning key={`${lesson.slug}:${lang}`} lesson={lesson} />
      {lesson.status === 'finished' ? (
        <Callout tone="purple" icon="edit" title={t('ai.practice.title')}>
          <Text style={text.body}>{t('ai.practice.lead')}</Text>
          <Button role="link" label={t('ai.practice.cta')} onPress={() => router.push(aiPracticePath(lesson.slug) as Href)} />
        </Callout>
      ) : null}
      <Callout tone="green" icon="home" title={t('ai.mission.title')}>
        <AnswerText text={lesson.mission} />
      </Callout>
      {lesson.next ? <NavLink href={aiLessonPath(lesson.next.slug)} label={`${t('ai.lesson.next', { title: lesson.next.title })} →`} /> : null}
    </>
  )
}

function Tags({ lesson }: { lesson: AiLessonDetail }) {
  const { t } = useI18n()
  return (
    <View style={styles.tags}>
      <Pill label={ageLongLabel(t, lesson.level)} tone="sky" />
      <Pill label={t('ai.lesson.of', { n: lesson.number, total: lesson.total })} tone="purple" />
    </View>
  )
}

const styles = StyleSheet.create({
  soon: { ...text.strong, textAlign: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
})
