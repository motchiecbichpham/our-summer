import { Link } from 'react-router'
import { type ExerciseCredit, type LifeScienceExerciseDetail } from '../../api/types'
import { type MessageKey, useI18n } from '../../i18n'
import { ageRangeLabel, creditText, durationLabel, exerciseKindKey, helpNoteKey } from '../../lib/exerciseText'
import { PinSays } from '../brand'
import { StorySection } from '../caseStudies/detail/StorySection'
import { DetailHeader } from '../detail/DetailHeader'
import { Button, Callout, FactTiles, type Fact } from '../ui'
import { type ExerciseLoadResult } from './exerciseLoad'
import { ExerciseQuiz } from './ExerciseQuiz'
import { EXERCISES_PATH, exerciseTopics } from './lifeDisplay'

type ExerciseDetailViewProps = { result: ExerciseLoadResult | null; onRetry: () => void; listPath?: string }

export function ExerciseDetailView({ result, onRetry, listPath = EXERCISES_PATH }: ExerciseDetailViewProps) {
  const { t } = useI18n()
  return (
    <div className="page-container case-detail course-detail">
      {result === null && (
        <div className="case-detail__skeleton" aria-busy="true">
          <p className="visually-hidden" role="status">
            {t('exercise.detailLoading')}
          </p>
          <span className="skeleton case-detail__skeleton-cover" />
          <span className="skeleton case-detail__skeleton-title" />
          <span className="skeleton case-detail__skeleton-line" />
        </div>
      )}

      {result && 'notFound' in result && (
        <p className="page-state page-state--message">
          {t('exercise.notFound')} <Link to={EXERCISES_PATH}>{t('exercise.backToList')}</Link>
        </p>
      )}

      {result && 'error' in result && (
        <div className="page-state">
          <Callout tone="warn" title={t('cases.errorTitle')}>
            <p>{t('exercise.detailError')}</p>
            <Button variant="ghost" className="page-state__retry" onClick={onRetry}>
              {t('cases.retry')}
            </Button>
          </Callout>
        </div>
      )}

      {result && 'data' in result && <ExerciseBody exercise={result.data} listPath={listPath} />}
    </div>
  )
}

function ExerciseBody({ exercise, listPath }: { exercise: LifeScienceExerciseDetail; listPath: string }) {
  const { t, lang } = useI18n()
  const topic = exerciseTopics[exercise.topic]
  const noteKey = helpNoteKey(exercise.kind)
  const facts: Fact[] = [
    { icon: 'cake', tone: 'green', text: ageRangeLabel(exercise.ageRange, t) },
    { icon: 'star', tone: 'sun', text: t(`difficulty.${exercise.difficulty}` as MessageKey) },
    { icon: 'bulb', tone: 'purple', text: t(exerciseKindKey(exercise.kind)) },
  ]
  if (exercise.durationMinutes !== null) {
    facts.push({ icon: 'clock', tone: 'sky', text: durationLabel(exercise.durationMinutes, lang, t) })
  }

  return (
    <div className="course-detail__layout">
      <DetailHeader
        name={exercise.name}
        cover={exercise.coverImage}
        pill={{ tone: topic.tone, label: t(topic.labelKey) }}
        altOnError
      >
        <FactTiles facts={facts} />
      </DetailHeader>
      <div className="exercise-detail">
        <StorySection title={t('exercise.task')} text={exercise.task} />
        {noteKey && <PinSays>{t(noteKey)}</PinSays>}
        {/* The key starts over when another exercise opens in the same page. */}
        <ExerciseQuiz key={exercise.slug} questions={exercise.questions} answer={exercise.answer} listPath={listPath} />
        <CreditLine credit={exercise.credit} />
      </div>
    </div>
  )
}

function CreditLine({ credit }: { credit: ExerciseCredit }) {
  const { t } = useI18n()
  return (
    <StorySection title={t('exercise.creditTitle')}>
      <p className="exercise-detail__credit">
        {creditText(credit, t)}{' '}
        <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer">
          {t('exercise.creditLicence', { licence: credit.licence })}
        </a>{' '}
        ·{' '}
        <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
          {t('exercise.creditSource')}
        </a>
      </p>
    </StorySection>
  )
}
