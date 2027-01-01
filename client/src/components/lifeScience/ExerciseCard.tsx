import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { type LifeScienceExerciseSummary } from '../../api/types'
import { type MessageKey, useI18n } from '../../i18n'
import { ageRangeLabel, durationLabel, exerciseKindKey } from '../../lib/exerciseText'
import { Icon, Pill } from '../ui'
import { difficultyStars, EXERCISES_PATH, exerciseTopics } from './lifeDisplay'

export function ExerciseCard({ exercise }: { exercise: LifeScienceExerciseSummary }) {
  const { t, lang } = useI18n()
  const location = useLocation()
  const [coverFailed, setCoverFailed] = useState(false)
  const topic = exerciseTopics[exercise.topic]
  const facts = [
    ageRangeLabel(exercise.ageRange, t),
    t(exerciseKindKey(exercise.kind)),
    ...(exercise.durationMinutes === null ? [] : [durationLabel(exercise.durationMinutes, lang, t)]),
  ]

  return (
    <article className="case-card">
      <div className="case-card__cover">
        {coverFailed ? (
          <div className="case-card__fallback case-card__fallback--alt">{exercise.coverImage.alt}</div>
        ) : (
          <img src={exercise.coverImage.url} alt={exercise.coverImage.alt} loading="lazy" onError={() => setCoverFailed(true)} />
        )}
      </div>

      <div className="case-card__body">
        <p className="case-card__pills">
          <Pill tone={topic.tone}>{t(topic.labelKey)}</Pill>
          <Pill tone="amber">
            <span className="course-card__stars" aria-hidden="true">
              {difficultyStars(exercise.difficulty)}
            </span>
            <span className="visually-hidden">{t(`difficulty.${exercise.difficulty}` as MessageKey)}</span>
          </Pill>
        </p>
        <h3 className="case-card__name">
          <Link className="case-card__link" to={`${EXERCISES_PATH}/${exercise.slug}`} state={{ listSearch: location.search }}>
            {exercise.name}
          </Link>
        </h3>
        <p className="case-card__desc">{exercise.task}</p>
        <p className="case-card__meta case-card__facts">
          <Icon name="cake" size={18} stroke={2.5} />
          {facts.join(' · ')}
        </p>
      </div>
    </article>
  )
}
