import { useId, useState } from 'react'
import { postRecall } from '../../../api/learning'
import { type ContentLang, type RecallAnswer, type RecallResult, type RecallRound, type RecallView } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { StarsCelebration } from '../../stars/StarsCelebration'
import { Button } from '../../ui'
import { ChoiceList } from './ChoiceList'
import { allRight, daysUntil, skipToday, starsEarned } from './learningDisplay'

type RecallCardProps = {
  slug: string
  recall: RecallView
  /** Checked: the result stays here, and the answer below may open. */
  onChecked: () => void
  /** Skipped for today: the card goes, and the answer below opens. */
  onSkipped: () => void
  /** Checks the answers; the experiment's recall by default (an AI lesson passes its own). */
  submit?: (round: RecallRound, answers: RecallAnswer[], lang: ContentLang) => Promise<RecallResult>
  /** Where "Skip for now" is kept; the slug by default (an AI lesson prefixes it, so it never meets a lab's). */
  skipKey?: string
  /** Answers given before, preselected (an AI lesson's recap hands over the stops already answered). */
  initialAnswers?: Record<string, string>
}

/** "Remember it?" (docs/specs/lab-learning-loop.md, 4.4): 2 questions, Check or Skip for now. */
export function RecallCard({ slug, recall, onChecked, onSkipped, submit, skipKey = slug, initialAnswers }: RecallCardProps) {
  const { t, lang } = useI18n()
  const id = useId()
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({ ...initialAnswers }))
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)
  const [result, setResult] = useState<RecallResult | null>(null)

  const complete = recall.questions.every((q) => answers[q.id])

  const check = async () => {
    setChecking(true)
    setError(false)
    try {
      const answered = recall.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? '' }))
      setResult(await (submit ?? ((round, a, l) => postRecall(slug, round, a, l)))(recall.round, answered, lang))
      onChecked()
    } catch {
      setError(true)
    } finally {
      setChecking(false)
    }
  }

  const skip = () => {
    skipToday(skipKey, recall.round, new Date())
    onSkipped()
  }

  const outcome = (r: RecallResult) => {
    const stars = starsEarned(r)
    if (r.nextDueAt === null) return stars > 0 ? t('learn.allRightLast', { stars }) : t('learn.lastCheck')
    const n = daysUntil(r.nextDueAt, new Date())
    return allRight(r) && stars > 0 ? t('learn.allRightNext', { stars, n }) : t('learn.notAllNext', { n })
  }

  return (
    <section className="case-section recall card" aria-labelledby={`${id}-title`}>
      <div className="recall__head">
        <h2 id={`${id}-title`} className="recall__title">
          {t('learn.recallTitle')}
        </h2>
        <span className="pill pill--mint recall__round">{t('learn.recallRound', { n: recall.round })}</span>
      </div>
      <p className="recall__intro">{t('learn.recallIntro')}</p>
      {recall.questions.map((q, i) => {
        const mark = result?.results.find((r) => r.questionId === q.id)
        const right = q.options.find((o) => o.id === mark?.correctOptionId)
        return (
          <div key={q.id} className="recall__question">
            <ChoiceList
              name={`${id}-${q.id}`}
              legend={`${i + 1}. ${q.text}`}
              options={q.options}
              value={answers[q.id] ?? null}
              onChange={(optionId) => setAnswers({ ...answers, [q.id]: optionId })}
              disabled={!!result || checking}
              guessId={answers[q.id] ?? null}
              correctId={mark ? mark.correctOptionId : null}
            />
            {mark && (
              <p className={`recall__mark ${mark.correct ? 'is-right' : 'is-wrong'}`}>
                <strong>{mark.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right?.text ?? '' })}</strong>{' '}
                {mark.why}
              </p>
            )}
          </div>
        )
      })}
      <div aria-live="polite">
        {result && <p className="recall__outcome">{outcome(result)}</p>}
        {result?.stars && starsEarned(result) > 0 && <StarsCelebration stars={result.stars} />}
      </div>
      {!result && (
        <div className="recall__actions">
          <Button variant="ghost" onClick={skip} disabled={checking}>
            {t('learn.skip')}
          </Button>
          <Button variant="pop" onClick={() => void check()} disabled={!complete || checking}>
            {t('learn.check')}
          </Button>
        </div>
      )}
      {error && (
        <p className="recall__error" role="alert">
          {t('learn.recallError')}
        </p>
      )}
    </section>
  )
}
