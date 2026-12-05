import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type AiLessonDetail, type AiRecap, type RecallView } from '../../../api/types'
import { AiRecallBlock } from './AiRecallBlock'

// Lesson 1's real recall questions (server/db/seeds/042_ai-basics.sql).
const recall: RecallView = {
  round: 1,
  questions: [
    {
      id: 'what-makes-ai',
      text: 'What makes a program AI?',
      options: [
        { id: 'learns', text: 'It learns patterns from examples' },
        { id: 'plugged-in', text: 'It is plugged in' },
        { id: 'screen', text: 'It has a screen' },
      ],
    },
    {
      id: 'music-app',
      text: 'A music app suggests songs you might like. How did it get good at that?',
      options: [
        { id: 'listened', text: 'It learned from what many people listened to' },
        { id: 'person-picked', text: 'Someone picked every song just for you' },
        { id: 'random', text: 'It picks songs at random' },
      ],
    },
  ],
}

const recap: AiRecap = {
  durationSeconds: 62,
  stops: [21.4, 44.8],
  cues: [{ at: 0, pose: 'talk' }],
  captionsUrl: '/api/ai-lessons/is-it-ai/recap/en/captions',
  audioUrl: '/api/ai-lessons/is-it-ai/recap/en/audio',
  transcript: 'Hi, it’s Pin!',
  voice: 'ai',
  replay: null,
}

const lesson = (over: Partial<AiLessonDetail>): AiLessonDetail => ({
  slug: 'is-it-ai',
  number: 1,
  total: 9,
  title: 'Is it AI or not?',
  summary: 'Sort everyday machines.',
  hook: 'Your alarm clock and your video app both “decide” things.',
  bigIdea: 'A normal program follows rules that a person wrote.',
  mode: 'sort',
  minutes: 8,
  hasActivity: true,
  status: 'finished',
  prediction: null,
  recall: null,
  recap: null,
  next: null,
  ...over,
})

const render = (detail: AiLessonDetail) =>
  renderToStaticMarkup(<AiRecallBlock lesson={detail} skipKey="ai:is-it-ai" onChecked={() => {}} onSkipped={() => {}} />)

describe('AiRecallBlock', () => {
  it('offers the recap and the text form when a round is due', () => {
    const html = render(lesson({ recall, recap }))
    expect(html).toContain('Remember it?')
    expect(html).toContain('Check 1 of 3')
    expect(html).toContain('A 60-second recap with 2 questions.')
    expect(html).toContain('▶ Watch Pin’s recap')
    expect(html).toContain('Answer as text')
    expect(html).not.toContain('type="radio"')
  })

  it('shows only the text form when the language has no recap (FR-2)', () => {
    const html = render(lesson({ recall, recap: null }))
    expect(html).not.toContain('Watch Pin’s recap')
    expect(html).toContain('What makes a program AI?')
    expect(html).toContain('type="radio"')
  })

  it('offers only “Watch again” on a finished lesson with no round due', () => {
    const replay = recall.questions.map((q, i) => ({ ...q, correctOptionId: i === 0 ? 'learns' : 'listened', why: 'Because.' }))
    const html = render(lesson({ recap: { ...recap, replay } }))
    expect(html).toContain('▶ Watch again')
    expect(html).not.toContain('Answer as text')
    expect(html).not.toContain('Check 1 of 3')
  })

  it('shows nothing with no round due and no replay', () => {
    expect(render(lesson({ recap }))).toBe('')
  })
})
