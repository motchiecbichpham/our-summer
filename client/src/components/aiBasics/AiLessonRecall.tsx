import { useId, useState } from 'react'
import { postAiRecall } from '../../api/aiBasics'
import { type AiLessonDetail, type AiRecap, type AiReplayQuestion, type RecallView } from '../../api/types'
import { useI18n } from '../../i18n'
import { RecallCard } from '../lab/learning/RecallCard'
import { Button } from '../ui'
import { recallMarks } from './aiRules'
import { RecapPlayer } from './recap/RecapPlayer'
import { answersKey, loadAnswers, type RecapAnswers, type RecapOutcome, saveAnswers } from './recap/recapPlayer'

/** Whether the recap is open, kept by the lesson page so a language change reopens it (E-6). */
export type RecapOpen = { open: boolean; setOpen: (open: boolean) => void }

/** The answers of one recap, kept on this device until they are checked (spec 4, "Closed mid-way"). */
function useKeptAnswers(key: string) {
  const [answers, setAnswers] = useState<RecapAnswers>(() => loadAnswers(key))
  const answer = (questionId: string, optionId: string) => {
    const next = { ...answers, [questionId]: optionId }
    setAnswers(next)
    saveAnswers(key, next)
  }
  const forget = () => {
    setAnswers({})
    saveAnswers(key, {})
  }
  return { answers, answer, forget }
}

type DueRecallProps = {
  lesson: AiLessonDetail
  recall: RecallView
  skipKey: string
  recapOpen: RecapOpen
  onChecked: () => void
  onSkipped: () => void
}

/**
 * "Remember it?" for a due round (docs/specs/ai-lesson-recap.md, flow A): Pin's recap or the text form, one round
 * either way. With no recap in this language, only the text form, with any answers the recap kept (FR-2, E-6).
 */
export function DueRecall({ lesson, recall, skipKey, recapOpen, onChecked, onSkipped }: DueRecallProps) {
  const { t, lang } = useI18n()
  const id = useId()
  const key = answersKey(lesson.slug, recall.round)
  const kept = useKeptAnswers(key)
  const [view, setView] = useState<'choose' | 'recap' | 'text' | 'done'>(() => (lesson.recap && recapOpen.open ? 'recap' : 'choose'))
  const [startFrom, setStartFrom] = useState<'beginning' | 'resume'>('beginning')
  const [checked, setChecked] = useState(false)
  const submit = postAiRecall.bind(null, lesson.slug)

  if (view === 'done') return null
  if (!lesson.recap || view === 'text') {
    return (
      <RecallCard
        slug={lesson.slug}
        recall={recall}
        skipKey={skipKey}
        initialAnswers={kept.answers}
        submit={submit}
        onChecked={() => {
          kept.forget()
          onChecked()
        }}
        onSkipped={onSkipped}
      />
    )
  }

  const close = () => {
    recapOpen.setOpen(false)
    setView(checked ? 'done' : 'choose')
  }

  if (view === 'recap') {
    return (
      <RecapPlayer
        key={lesson.recap.audioUrl}
        lessonTitle={lesson.title}
        recap={lesson.recap}
        questions={recall.questions}
        answers={kept.answers}
        onAnswer={kept.answer}
        startFrom={startFrom}
        finish={async (answers): Promise<RecapOutcome> => {
          const given = recall.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? '' }))
          return { kind: 'round', result: await submit(recall.round, given, lang) }
        }}
        onFinished={() => {
          kept.forget()
          setChecked(true)
          onChecked()
        }}
        onClose={close}
        onTextInstead={() => {
          recapOpen.setOpen(false)
          setView('text')
        }}
      />
    )
  }

  return (
    <section className="case-section recall card" aria-labelledby={`${id}-title`}>
      <div className="recall__head">
        <h2 id={`${id}-title`} className="recall__title">
          {t('learn.recallTitle')}
        </h2>
        <span className="pill pill--mint recall__round">{t('learn.recallRound', { n: recall.round })}</span>
      </div>
      <p className="recall__intro">{t('recap.intro')}</p>
      <div className="recall__actions recall__actions--start">
        <Button
          variant="pop"
          onClick={() => {
            setStartFrom('resume')
            recapOpen.setOpen(true)
            setView('recap')
          }}
        >
          {t('recap.watch')}
        </Button>
        <Button variant="ghost" onClick={() => setView('text')}>
          {t('recap.asText')}
        </Button>
      </div>
    </section>
  )
}

type ReplayRecapProps = { lesson: AiLessonDetail; recap: AiRecap; replay: AiReplayQuestion[]; recapOpen: RecapOpen }

/** "Watch again" on a finished lesson with no round due (flow B, FR-6): checked on the device, nothing is sent. */
export function ReplayRecap({ lesson, recap, replay, recapOpen }: ReplayRecapProps) {
  const { t } = useI18n()
  const key = answersKey(lesson.slug, 'replay')
  const kept = useKeptAnswers(key)
  const [startFrom, setStartFrom] = useState<'beginning' | 'resume'>('beginning')

  if (recapOpen.open) {
    return (
      <RecapPlayer
        key={recap.audioUrl}
        lessonTitle={lesson.title}
        recap={recap}
        questions={replay}
        answers={kept.answers}
        onAnswer={kept.answer}
        startFrom={startFrom}
        finish={async (answers): Promise<RecapOutcome> => ({
          kind: 'replay',
          marks: recallMarks(
            replay,
            replay.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? '' })),
          ),
        })}
        onFinished={kept.forget}
        onClose={() => recapOpen.setOpen(false)}
        onTextInstead={() => recapOpen.setOpen(false)}
      />
    )
  }

  return (
    <section className="case-section recall recall--again card">
      <p className="recall__intro">{t('recap.againIntro')}</p>
      <div className="recall__actions recall__actions--start">
        <Button
          variant="ghost"
          onClick={() => {
            setStartFrom('resume')
            recapOpen.setOpen(true)
          }}
        >
          {t('recap.watchAgain')}
        </Button>
      </div>
    </section>
  )
}
