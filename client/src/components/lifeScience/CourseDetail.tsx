import { Link } from 'react-router'
import { type LifeScienceCourseDetail, type LifeScienceLesson } from '../../api/types'
import { type MessageKey, useI18n } from '../../i18n'
import { StorySection } from '../caseStudies/detail/StorySection'
import { DetailHeader } from '../detail/DetailHeader'
import { PinSays } from '../brand'
import { Button, Callout, FactTiles } from '../ui'
import { type CourseLoadResult } from './courseLoad'
import { LIFE_PATH, lifeTopics } from './lifeDisplay'

const SKELETON_LESSONS = 4

type CourseDetailViewProps = {
  result: CourseLoadResult | null
  onRetry: () => void
}

export function CourseDetailView({ result, onRetry }: CourseDetailViewProps) {
  const { t } = useI18n()
  return (
    <div className="page-container case-detail course-detail">
      {result === null && <CourseSkeleton />}

      {result && 'notFound' in result && (
        <p className="page-state page-state--message">
          {t('life.notFound')} <Link to={LIFE_PATH}>{t('life.backToList')}</Link>
        </p>
      )}

      {result && 'error' in result && (
        <div className="page-state">
          <Callout tone="warn" title={t('cases.errorTitle')}>
            <p>{t('life.courseErrorBody')}</p>
            <Button variant="ghost" className="page-state__retry" onClick={onRetry}>
              {t('cases.retry')}
            </Button>
          </Callout>
        </div>
      )}

      {result && 'data' in result && (
        <div className="course-detail__layout">
          <CourseHeader course={result.data} />
          <StorySection title={t('life.whatYouLearn')}>
            <LessonList lessons={result.data.lessons} />
            <PinSays>{t('life.lessonsSoon')}</PinSays>
          </StorySection>
        </div>
      )}
    </div>
  )
}

function CourseSkeleton() {
  const { t } = useI18n()
  return (
    <div className="case-detail__skeleton" aria-busy="true">
      <p className="visually-hidden" role="status">
        {t('life.courseLoading')}
      </p>
      <span className="skeleton case-detail__skeleton-cover" />
      <span className="skeleton case-detail__skeleton-line" />
      <span className="skeleton case-detail__skeleton-title" />
      <span className="skeleton case-detail__skeleton-line" />
      {Array.from({ length: SKELETON_LESSONS }, (_, i) => (
        <span key={i} className="skeleton course-lessons__skeleton" />
      ))}
    </div>
  )
}

function CourseHeader({ course }: { course: LifeScienceCourseDetail }) {
  const { t, lang } = useI18n()
  const topic = lifeTopics[course.topic]
  const count = course.lessons.length
  const lessonsKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'life.lessons_one' : 'life.lessons_other'
  return (
    <DetailHeader
      name={course.name}
      cover={course.coverImage}
      pill={{ tone: topic.tone, label: t(topic.labelKey) }}
      altOnError
    >
      <p className="experiment__lead">{course.shortDescription}</p>
      <FactTiles
        facts={[
          { icon: 'clock', tone: 'sky', text: t('cases.minutes', { n: course.estimatedMinutes }) },
          { icon: 'book', tone: 'purple', text: t(lessonsKey, { count }) },
          { icon: 'cake', tone: 'green', text: t(`ageGroup.${course.ageGroup}` as MessageKey) },
          { icon: 'star', tone: 'sun', text: t(`difficulty.${course.difficulty}` as MessageKey) },
        ]}
      />
    </DetailHeader>
  )
}

/** The lesson titles as plain text: no lesson pages yet (spec FR-2). */
function LessonList({ lessons }: { lessons: LifeScienceLesson[] }) {
  const { t } = useI18n()
  return (
    <ol className="course-lessons">
      {lessons.map((lesson) => (
        <li key={lesson.position} className="course-lessons__item">
          <span className="course-lessons__number" aria-hidden="true">
            {lesson.position}
          </span>
          <div>
            <p className="course-lessons__n">{t('ai.list.lessonN', { n: lesson.position })}</p>
            <p className="course-lessons__title">{lesson.title}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
