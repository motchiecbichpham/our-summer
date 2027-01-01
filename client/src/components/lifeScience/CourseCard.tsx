import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { type LifeScienceCourseSummary } from '../../api/types'
import { type MessageKey, useI18n } from '../../i18n'
import { Icon, Pill } from '../ui'
import { difficultyStars, LIFE_PATH, lifeTopics } from './lifeDisplay'

type CourseCardProps = { course: LifeScienceCourseSummary }

export function CourseCard({ course }: CourseCardProps) {
  const { t, lang } = useI18n()
  const location = useLocation()
  const [coverFailed, setCoverFailed] = useState(false)
  const topic = lifeTopics[course.topic]
  const lessons = new Intl.PluralRules(lang).select(course.lessonCount) === 'one' ? 'life.lessons_one' : 'life.lessons_other'

  return (
    <article className="case-card case-card--row">
      <div className="case-card__cover">
        {coverFailed ? (
          <div className="case-card__fallback case-card__fallback--alt">{course.coverImage.alt}</div>
        ) : (
          <img src={course.coverImage.url} alt={course.coverImage.alt} loading="lazy" onError={() => setCoverFailed(true)} />
        )}
      </div>

      <div className="case-card__body">
        <p className="case-card__pills">
          <Pill tone={topic.tone}>{t(topic.labelKey)}</Pill>
          <Pill tone="amber">
            <span className="course-card__stars" aria-hidden="true">
              {difficultyStars(course.difficulty)}
            </span>
            <span className="visually-hidden">{t(`difficulty.${course.difficulty}` as MessageKey)}</span>
          </Pill>
        </p>
        <h3 className="case-card__name">
          <Link
            className="case-card__link"
            to={`${LIFE_PATH}/${course.slug}`}
            state={location.pathname === LIFE_PATH ? { listSearch: location.search } : undefined}
          >
            {course.name}
          </Link>
        </h3>
        <p className="case-card__desc">{course.shortDescription}</p>
        <p className="case-card__meta case-card__facts">
          <Icon name="clock" size={18} stroke={2.5} />
          {t(lessons, { count: course.lessonCount })} · {t('cases.minutes', { n: course.estimatedMinutes })} ·{' '}
          {t(`ageGroup.${course.ageGroup}` as MessageKey)}
        </p>
      </div>
    </article>
  )
}
