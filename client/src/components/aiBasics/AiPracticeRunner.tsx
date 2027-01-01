import { useId, useState, type ReactNode } from 'react'
import { postAiPracticeAnswer } from '../../api/aiBasics'
import { SignInRequiredError } from '../../api/practice'
import { type AiPracticeItem, type AiPracticeResult } from '../../api/types'
import { useAuth } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { currentItem, isReturning, nextPracticeItem, startPracticeRun } from '../../lib/aiPracticeRun'
import { ChoiceList } from '../lab/learning/ChoiceList'
import { PlayProgress } from '../play/PlayBar'
import { Button, Pill } from '../ui'

type AiPracticeRunnerProps = {
  items: AiPracticeItem[]
  /** What to remember, shown at the end; null for a mix. */
  bigIdea: string | null
  /** A mix says which lesson each question comes from. */
  mixed?: boolean
  onAgain: () => void
  /** Where to go at the end. */
  exit: ReactNode
}

/** Practice, one question at a time: answer, see why, and meet a missed one again at the end. */
export function AiPracticeRunner({ items, bigIdea, mixed = false, onAgain, exit }: AiPracticeRunnerProps) {
  const { t } = useI18n()
  const [run, setRun] = useState(() => startPracticeRun(items))
  const item = currentItem(run)

  if (!item) {
    return (
      <section className="ai-practice__card card" role="status">
        <h2 className="title">{t('ai.practice.doneTitle')}</h2>
        <p>{t('ai.practice.score', { n: run.firstTry, total: run.total })}</p>
        {bigIdea && (
          <div className="ai-learned">
            <strong>{t('ai.practice.remember')}</strong>
            <p>{bigIdea}</p>
          </div>
        )}
        <div className="ai-practice__actions">
          {exit}
          <Button variant="ghost" onClick={onAgain}>
            {t('ai.practice.again')}
          </Button>
        </div>
      </section>
    )
  }

  const progress = t('ai.practice.progress', { n: run.at + 1, total: run.queue.length })
  return (
    <>
      <PlayProgress done={run.at} total={run.queue.length} label={t('ai.practice.progressLabel')} text={progress} />
      <Question key={run.at} item={item} returning={isReturning(run)} mixed={mixed} onNext={(correct) => setRun(nextPracticeItem(run, correct))} />
    </>
  )
}

type QuestionProps = { item: AiPracticeItem; returning: boolean; mixed: boolean; onNext: (correct: boolean) => void }

function Question({ item, returning, mixed, onNext }: QuestionProps) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const name = useId()
  const [pick, setPick] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)
  const [result, setResult] = useState<AiPracticeResult | null>(null)
  const right = item.options.find((o) => o.id === result?.correctOptionId)?.text ?? ''

  const check = async () => {
    if (!pick) return
    setChecking(true)
    setError(false)
    try {
      setResult(await postAiPracticeAnswer(item.lesson.slug, item.id, pick, lang))
    } catch (err) {
      if (err instanceof SignInRequiredError) void refresh()
      else setError(true)
    } finally {
      setChecking(false)
    }
  }

  return (
    <section className="ai-practice__card card">
      <p className="ai-practice__tags">
        {returning ? <Pill tone="amber">{t('ai.practice.onceMore')}</Pill> : !mixed && <Pill tone="violet">{t(item.hint ? 'ai.practice.withHelp' : 'ai.practice.alone')}</Pill>}
        {mixed && <Pill tone="blue">{t('ai.practice.from', { title: item.lesson.title })}</Pill>}
      </p>
      <ChoiceList
        name={name}
        legend={
          <>
            {item.question}
            <span className="ai-practice__item">{item.text}</span>
          </>
        }
        options={item.options}
        value={pick}
        onChange={setPick}
        disabled={checking || result !== null}
        guessId={pick}
        correctId={result?.correctOptionId ?? null}
      />
      {item.hint && !result && <p className="ai-practice__hint">{t('ai.practice.hint', { hint: item.hint })}</p>}
      <div aria-live="polite">
        {result && (
          <p className={`recall__mark ${result.correct ? 'is-right' : 'is-wrong'}`}>
            <strong>{result.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right })}</strong> {result.why}
            {!result.correct && !returning && ` ${t('ai.practice.comesBack')}`}
          </p>
        )}
      </div>
      {error && (
        <p className="ai-practice__error" role="alert">
          {t('ai.practice.answerError')}
        </p>
      )}
      <div className="ai-practice__actions">
        {result ? (
          <Button variant="pop" onClick={() => onNext(result.correct)}>
            {t('ai.practice.next')}
          </Button>
        ) : (
          <Button variant="pop" disabled={!pick || checking} onClick={() => void check()}>
            {t('learn.check')}
          </Button>
        )}
      </div>
    </section>
  )
}
