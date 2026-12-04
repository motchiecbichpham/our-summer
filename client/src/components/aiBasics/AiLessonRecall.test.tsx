import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AI_REPLAY } from '../../../../server/src/ai/recallFixtures'
import { type AiLessonDetail, type AiRecap, type RecallView } from '../../api/types'
import { DueRecall, ReplayRecap } from './AiLessonRecall'
import { RecapQuestionCard } from './recap/RecapQuestionCard'
import { RecapResults } from './recap/RecapResults'

// Lesson 4 as seeded (server/db/seeds/042_ai-basics.sql), with its recall questions.
const replay = AI_REPLAY['data-is-food'] ?? []
const BIG_IDEA =
  'An AI is only as good as its data. Too few examples, or examples of only one kind, and it makes mistakes on anything new. More good, varied data makes it better.'
const recall: RecallView = {
  round: 1,
  questions: replay.map(({ id, text, options }) => ({ id, text, options })),
}
const recap: AiRecap = {
  durationSeconds: 60,
  stops: [20, 45],
  cues: [{ at: 0, pose: 'talk' }],
  captionsUrl: '/api/ai-lessons/data-is-food/recap/en/captions?v=abc',
  audioUrl: '/api/ai-lessons/data-is-food/recap/en/audio?v=abc',
  transcript: BIG_IDEA,
  voice: 'ai',
}
const lesson = (over: Partial<AiLessonDetail> = {}): AiLessonDetail => ({
  slug: 'data-is-food',
  number: 4,
  total: 9,
  title: 'Data is food for AI',
  summary: 'Train a fruit sorter with 3 examples, then more. Watch the test score change.',
  hook: 'Our fruit sorter calls every apple a tomato! What is it missing?',
  bigIdea: BIG_IDEA,
  mode: 'train',
  minutes: 10,
  hasActivity: true,
  status: 'finished',
  prediction: null,
  recall,
  recap,
  replay: null,
  next: null,
  ...over,
})
const closed = { open: false, setOpen: () => {} }
const due = (detail: AiLessonDetail, open = closed) =>
  renderToStaticMarkup(
    <DueRecall lesson={detail} recall={recall} skipKey="ai:data-is-food" recapOpen={open} onChecked={() => {}} onSkipped={() => {}} />,
  )
const [q1] = replay

describe('Remember it? with Pin’s recap', () => {
  it('flow A: a due round offers the recap and the text form', () => {
    const html = due(lesson())
    expect(html).toContain('▶ Watch Pin&#x27;s recap')
    expect(html).toContain('Answer as text')
    expect(html).toContain('A 60-second recap with 2 questions.')
    expect(html).toContain('Check 1 of 3')
    expect(html).not.toContain(q1!.text)
  })

  it('AC-5 (FR-2): with no recap in this language, only the text form shows', () => {
    const html = due(lesson({ recap: null }))
    expect(html).not.toContain('Watch Pin')
    expect(html).toContain(q1!.text)
  })

  it('AC-2, AC-11: the open player labels the AI voice, shows loading, and holds no answer or why', () => {
    const html = due(lesson(), { open: true, setOpen: () => {} })
    expect(html).toContain('Pin&#x27;s recap · Data is food for AI')
    expect(html).toContain('AI voice')
    expect(html).toContain('Loading the recap…')
    for (const q of replay) expect(html).not.toContain(q.why)
    expect(html).not.toContain('Right answer')
  })

  it('flow B: a finished lesson with no round due offers Watch again', () => {
    const html = renderToStaticMarkup(<ReplayRecap lesson={lesson({ recall: null, replay })} recap={recap} replay={replay} recapOpen={closed} />)
    expect(html).toContain('▶ Watch again')
    expect(html).not.toContain(q1!.why)
  })

  it('a stop asks its question with Continue off until an option is picked, and no right or wrong', () => {
    const card = (initial: string | null) =>
      renderToStaticMarkup(<RecapQuestionCard question={recall.questions[0]!} number={1} total={2} initial={initial} onContinue={() => {}} />)
    expect(card(null)).toContain('Question 1 of 2')
    expect(card(null)).toMatch(/<button[^>]*disabled[^>]*>Continue →/)
    expect(card(q1!.correctOptionId)).not.toMatch(/<button[^>]*disabled[^>]*>Continue →/)
    expect(card(q1!.correctOptionId)).not.toContain('Right answer')
  })

  it('AC-1, AC-4: the results show ✓ or ✕ and the why; a replay gives no stars', () => {
    const marks = replay.map((q, i) => ({ questionId: q.id, correct: i === 0, correctOptionId: q.correctOptionId, why: q.why }))
    const html = renderToStaticMarkup(<RecapResults questions={recall.questions} outcome={{ kind: 'replay', marks }} />)
    expect(html).toContain('1. Right!')
    expect(html).toContain('2. Right answer:')
    for (const q of replay) expect(html).toContain(q.why.replace(/'/g, '&#x27;'))
    expect(html).toContain('Watching again gives no stars.')
  })
})
