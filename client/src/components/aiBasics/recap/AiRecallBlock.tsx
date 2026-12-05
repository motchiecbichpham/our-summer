import { useId, useState } from 'react'
import { postAiRecall } from '../../../api/aiBasics'
import { type AiLessonDetail, type RecallQuestion } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { RecallCard } from '../../lab/learning/RecallCard'
import { Button } from '../../ui'
import { RecapPlayer } from './RecapPlayer'
import { loadRecap, recapKey, saveRecap } from './recapStore'
import { answeredStops, type RecapAnswers, resumeAt } from './recapTimeline'

type AiRecallBlockProps = {
  lesson: AiLessonDetail
  skipKey: string
  onChecked: () => void
  onSkipped: () => void
}

type View = { kind: 'choose' } | { kind: 'player'; startAt: number } | { kind: 'text' } | { kind: 'closed' }

/**
 * "Remember it?" on an AI lesson (docs/specs/ai-lesson-recap.md, 3 and 4): when a round is due, Pin's recap or the
 * text form; on a finished lesson with no round due, "Watch again". With no recap in this language, the text form
 * only (FR-2), with any answers already given in the recap.
 */
export function AiRecallBlock({ lesson, skipKey, onChecked, onSkipped }: AiRecallBlockProps) {
  const { t, lang } = useI18n()
  const id = useId()
  const { recall, recap } = lesson
  const replay = !recall && recap?.replay ? recap.replay : null
  const key = recapKey(lesson.slug, recall?.round ?? 0)
  const [saved] = useState(() => loadRecap(key))
  const [answers, setAnswers] = useState<RecapAnswers>(saved.answers)
  const [sent, setSent] = useState(false)
  const [view, setView] = useState<View>(() =>
    recap && saved.open && saved.lang !== lang ? { kind: 'player', startAt: 0 } : recall && !recap ? { kind: 'text' } : { kind: 'choose' },
  )
  const questions: RecallQuestion[] = recall?.questions ?? replay ?? []

  if (!recall && !replay) return null

  const keep = (next: RecapAnswers, open: boolean) => {
    setAnswers(next)
    saveRecap(key, { answers: next, open, lang })
  }
  const watch = () => {
    keep(answers, true)
    const answered = answeredStops(questions.map((q) => q.id), answers)
    setView({ kind: 'player', startAt: recap ? resumeAt(recap.stops, answered) : 0 })
  }
  // Closed before the end: the answers stay on this device, and Watch resumes (4, "Closed mid-way").
  const close = () => {
    if (sent) {
      setView({ kind: 'closed' })
      return
    }
    saveRecap(key, recall ? { answers, open: false, lang } : null)
    setView({ kind: 'choose' })
  }

  if (view.kind === 'closed') return null

  if (view.kind === 'text' && recall) {
    return (
      <RecallCard
        slug={lesson.slug}
        recall={recall}
        skipKey={skipKey}
        initialAnswers={answers}
        submit={(round, given, l) => postAiRecall(lesson.slug, round, given, l)}
        onChecked={() => {
          saveRecap(key, null)
          onChecked()
        }}
        onSkipped={onSkipped}
      />
    )
  }

  if (view.kind === 'player' && recap) {
    return (
      <RecapPlayer
        key={lang}
        lessonTitle={lesson.title}
        recap={recap}
        questions={questions}
        submit={recall ? (given) => postAiRecall(lesson.slug, recall.round, given, lang) : null}
        startAt={view.startAt}
        initialAnswers={answers}
        onAnswers={(next) => keep(next, true)}
        onSent={() => {
          saveRecap(key, null)
          setSent(true)
          onChecked()
        }}
        onClose={close}
        onAnswerAsText={recall ? () => setView({ kind: 'text' }) : null}
      />
    )
  }

  return (
    <section className="case-section recall recap-block card" aria-labelledby={`${id}-title`}>
      <div className="recall__head">
        <h2 id={`${id}-title`} className="recall__title">
          {t('learn.recallTitle')}
        </h2>
        {recall && <span className="pill pill--mint recall__round">{t('learn.recallRound', { n: recall.round })}</span>}
      </div>
      {recall && <p className="recall__intro">{t('recap.intro')}</p>}
      <div className="recap-block__actions">
        <Button variant={recall ? 'pop' : 'ghost'} onClick={watch}>
          {recall ? t('recap.watch') : t('recap.watchAgain')}
        </Button>
        {recall && (
          <Button variant="ghost" onClick={() => setView({ kind: 'text' })}>
            {t('recap.answerText')}
          </Button>
        )}
      </div>
    </section>
  )
}
