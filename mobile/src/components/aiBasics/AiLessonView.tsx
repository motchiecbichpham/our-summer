import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiLessonPath, aiModes, type AiLessonDetail } from '../../shared'
import { text } from '../../theme/text'
import { minutesFact } from '../data/factDisplay'
import { AnswerText } from '../lab/AnswerText'
import { Callout } from '../lab/Callout'
import { PageHeading } from '../layout'
import { FactTiles, NavLink, Pill } from '../ui'
import { modeViews } from './aiDisplay'
import { AiLessonLearning } from './AiLessonLearning'

/** An AI lesson (docs/specs/ai-basics.md, 4): its heading, the puzzle, the guess and the big idea. */
export function AiLessonView({ lesson }: { lesson: AiLessonDetail }) {
  const { t, lang } = useI18n()
  return (
    <>
      <PageHeading tag={<Pill label={t('ai.lesson.of', { n: lesson.number, total: lesson.total })} tone="purple" />} title={lesson.title} lead={lesson.summary} />
      <FactTiles facts={[minutesFact(lesson.minutes, t), { ...modeViews[lesson.mode], label: t(aiModes[lesson.mode].labelKey) }]} />
      <Callout tone="sun" icon="suggestion" title={t('ai.lesson.hook')}>
        <AnswerText text={lesson.hook} />
      </Callout>
      {lesson.hasActivity ? null : <Text style={styles.soon}>{t('caseStudy.comingSoon')}</Text>}
      <AiLessonLearning key={`${lesson.slug}:${lang}`} lesson={lesson} />
      {lesson.next ? <NavLink href={aiLessonPath(lesson.next.slug)} label={`${t('ai.lesson.next', { title: lesson.next.title })} →`} /> : null}
    </>
  )
}

const styles = StyleSheet.create({ soon: { ...text.strong, textAlign: 'center' } })
