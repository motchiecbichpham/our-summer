import { useI18n } from '../../i18n/useI18n'
import { type LifeScienceCourseDetail, type MessageKey } from '../../shared'
import { PinSays } from '../brand/PinSays'
import { difficultyFact, minutesFact } from '../data/factDisplay'
import { NumberedList, PageHeading, Section } from '../layout'
import { FactTiles, Pill } from '../ui'
import { lifeTopics } from './lifeDisplay'

/** A course's heading and its lesson titles: there are no lesson screens yet (spec FR-2), and Pin says so. */
export function CourseDetailView({ course }: { course: LifeScienceCourseDetail }) {
  const { t, lang } = useI18n()
  const topic = lifeTopics[course.topic]
  const count = course.lessons.length
  const lessonsKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'life.lessons_one' : 'life.lessons_other'

  return (
    <>
      <PageHeading tag={<Pill label={t(topic.labelKey)} tone={topic.tone} />} title={course.name} lead={course.shortDescription} />
      <FactTiles
        facts={[
          minutesFact(course.estimatedMinutes, t),
          { icon: 'lessons', label: t(lessonsKey, { count }), tone: 'purple' },
          difficultyFact(course.difficulty, t),
          { icon: 'age', label: t(`ageGroup.${course.ageGroup}` as MessageKey), tone: 'sun' },
        ]}
      />
      <Section title={t('life.whatYouLearn')}>
        <NumberedList items={course.lessons.map(({ position, title }) => ({ key: position, text: title, tag: t('ai.list.lessonN', { n: position }) }))} textTestID="lesson-title" />
      </Section>
      <PinSays>{t('life.lessonsSoon')}</PinSays>
    </>
  )
}
