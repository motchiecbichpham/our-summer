import { useId, useState } from 'react'
import { postPrediction } from '../../../api/learning'
import { SignInRequiredError } from '../../../api/practice'
import { type ContentLang, type LearningGuess, type PredictionView } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { StoryText } from '../../caseStudies/detail/StorySection'
import { Button, Callout } from '../../ui'
import { ChoiceList } from './ChoiceList'

type PredictionCardProps = {
  slug: string
  prediction: PredictionView
  phenomenon: string
  signedIn: boolean
  /** A "Remember it?" round is waiting above: the answer stays folded until it is checked or skipped. */
  folded: boolean
  /** Signed out: open the sign-in gate. */
  onSignIn: () => void
  /** The section title; the lab's "What happens and why" by default. */
  title?: string
  /** Saves the guess and returns the answer text; the experiment's guess by default (an AI lesson passes its own). */
  submit?: (optionId: string, lang: ContentLang) => Promise<GuessAnswer>
}

export type GuessAnswer = { myGuess: LearningGuess; correctOptionId: string; phenomenon: string }

const experimentGuess = (slug: string) => (optionId: string, lang: ContentLang) => postPrediction(slug, optionId, lang)

/**
 * "What happens and why" (docs/specs/lab-learning-loop.md, 4.1): the student locks in a guess, then sees their pick,
 * the right answer and the phenomenon. Finished without a guess: the answer is open, as before.
 */
export function PredictionCard(props: PredictionCardProps) {
  const { t, lang } = useI18n()
  const name = useId()
  const [view, setView] = useState(props.prediction)
  const [phenomenon, setPhenomenon] = useState(props.phenomenon)
  const [pick, setPick] = useState<string | null>(props.prediction.myGuess?.optionId ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const answered = view.correctOptionId !== null

  const lock = async () => {
    if (!pick) return
    setSaving(true)
    setError(false)
    try {
      const result = await (props.submit ?? experimentGuess(props.slug))(pick, lang)
      setView({ ...view, myGuess: result.myGuess, correctOptionId: result.correctOptionId })
      setPhenomenon(result.phenomenon)
    } catch (err) {
      if (err instanceof SignInRequiredError) props.onSignIn()
      else setError(true)
    } finally {
      setSaving(false)
    }
  }

  if (props.folded) {
    return (
      <section className="case-section prediction">
        <Callout tone="insight" title={props.title ?? t('experiment.why')}>
          <p>{t('learn.answerFolded')}</p>
        </Callout>
      </section>
    )
  }

  return (
    <section className="case-section prediction">
      <Callout tone="insight" title={props.title ?? t('experiment.why')}>
        <ChoiceList
          name={name}
          legend={answered ? view.question : `${t('experiment.guessFirst')} ${view.question}`}
          options={view.options}
          value={answered ? (view.myGuess?.optionId ?? null) : pick}
          onChange={setPick}
          disabled={answered || saving}
          guessId={view.myGuess?.optionId ?? null}
          showGuessTag={answered}
          correctId={view.correctOptionId}
        />
        {!answered && (
          <div className="prediction__actions">
            <Button variant="pop" disabled={props.signedIn && (!pick || saving)} onClick={props.signedIn ? () => void lock() : props.onSignIn}>
              {!props.signedIn ? t('learn.signInToGuess') : saving ? t('learn.saving') : t('learn.lockGuess')}
            </Button>
            {error && (
              <p className="prediction__error" role="alert">
                {t('learn.saveError')}
              </p>
            )}
          </div>
        )}
        <div aria-live="polite">
          {answered && view.myGuess && (
            <p className={`prediction__result ${view.myGuess.correct ? 'is-right' : ''}`.trim()}>
              {t(view.myGuess.correct ? 'learn.guessedRight' : 'learn.guessedWrong')}
            </p>
          )}
          {answered && (
            <div className="experiment__answer">
              <StoryText text={phenomenon} />
            </div>
          )}
        </div>
      </Callout>
    </section>
  )
}
