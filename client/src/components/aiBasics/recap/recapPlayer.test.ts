import { describe, expect, it } from 'vitest'
import { toVtt } from '../../../../../server/src/ai/recap'
import { AI_REPLAY } from '../../../../../server/src/ai/recallFixtures'
import {
  type AnswerStore,
  answersKey,
  atStop,
  captionAt,
  clampSeek,
  clock,
  figureState,
  loadAnswers,
  outcomeLines,
  openStop,
  parseVtt,
  poseAt,
  resumeAt,
  saveAnswers,
} from './recapPlayer'

// Lesson 1's seeded big idea (server/db/seeds/042_ai-basics.sql), cut into caption lines.
const captions = [
  { start: 0, end: 4.5, text: 'A normal program follows rules that a person wrote, step by step.' },
  { start: 4.5, end: 6, text: 'An AI program is different:' },
  { start: 6, end: 75.25, text: 'it learns patterns from lots of examples,\nthen uses them on things it has never seen.' },
]
const questions = AI_REPLAY['data-is-food'] ?? []
const [q1, q2] = questions
const STOPS = [20, 50]
const DURATION = 62

const memoryStore = (): AnswerStore => {
  const saved = new Map<string, string>()
  return { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => void saved.set(k, v) }
}

describe('recap player rules', () => {
  it('FR-7: reads back the captions the server writes', () => {
    expect(parseVtt(toVtt(captions))).toEqual(captions)
    expect(parseVtt('WEBVTT\r\n\r\n00:01.000 --> 00:02.500 align:start\r\nHi there\r\n')).toEqual([
      { start: 1, end: 2.5, text: 'Hi there' },
    ])
  })

  it('shows the caption and the pose for a time', () => {
    expect(captionAt(captions, 5)?.text).toBe('An AI program is different:')
    expect(captionAt(captions, 80)).toBeNull()
    const cues = [
      { at: 3, pose: 'point' as const },
      { at: 10, pose: 'think' as const },
    ]
    expect(poseAt(cues, 1)).toBe('talk')
    expect(poseAt(cues, 3)).toBe('point')
    expect(poseAt(cues, 30)).toBe('think')
    expect(figureState('think', 'play')).toBe('thinking')
    expect(figureState('think', 'stop')).toBe('ask')
    expect(figureState('talk', 'results', true)).toBe('cheer')
  })

  it('FR-3: stop N asks question N, in order', () => {
    expect(questions).toHaveLength(2)
    expect(openStop(questions, {}, STOPS)).toBe(0)
    expect(openStop(questions, { [q1!.id]: q1!.correctOptionId }, STOPS)).toBe(1)
    expect(openStop(questions, { [q1!.id]: 'x', [q2!.id]: 'y' }, STOPS)).toBeNull()
    expect(atStop(19.9, STOPS, 0)).toBe(false)
    expect(atStop(20, STOPS, 0)).toBe(true)
    expect(atStop(55, STOPS, null)).toBe(false)
  })

  it('T-8 (AC-8, E-5): seeking past an unanswered stop returns to it', () => {
    expect(clampSeek(50, DURATION, STOPS, 0)).toBe(20)
    expect(clampSeek(10, DURATION, STOPS, 0)).toBe(10)
    expect(clampSeek(55, DURATION, STOPS, 1)).toBe(50)
    expect(clampSeek(70, DURATION, STOPS, null)).toBe(DURATION)
    expect(clampSeek(-5, DURATION, STOPS, null)).toBe(0)
  })

  it('a reopened recap resumes at the last answered stop', () => {
    expect(resumeAt(STOPS, 0)).toBe(0)
    expect(resumeAt(STOPS, 1)).toBe(20)
    expect(resumeAt(STOPS, null)).toBe(50)
  })

  it('T-8 (AC-9, E-2): answered stops are kept per lesson and round, whatever the language', () => {
    const store = memoryStore()
    const round1 = answersKey('data-is-food', 1)
    saveAnswers(round1, { [q1!.id]: q1!.correctOptionId }, store)
    expect(loadAnswers(round1, store)).toEqual({ [q1!.id]: q1!.correctOptionId })
    expect(loadAnswers(answersKey('data-is-food', 'replay'), store)).toEqual({})
    expect(loadAnswers(answersKey('data-is-food', 2), store)).toEqual({})
    saveAnswers(round1, {}, store)
    expect(loadAnswers(round1, store)).toEqual({})
  })

  it('survives storage that throws', () => {
    const broken: AnswerStore = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('denied')
      },
    }
    expect(() => saveAnswers('a#1', { q: 'o' }, broken)).not.toThrow()
    expect(loadAnswers('a#1', broken)).toEqual({})
  })

  it('formats the time', () => {
    expect(clock(0)).toBe('0:00')
    expect(clock(62.9)).toBe('1:02')
  })

  it('results: +10 when both are right, the next round, or no stars and another chance; a replay gives none', () => {
    const now = new Date('2026-12-04T10:00:00Z')
    const marks = (a: boolean, b: boolean) => [
      { questionId: 'a', correct: a, correctOptionId: 'x', why: 'w' },
      { questionId: 'b', correct: b, correctOptionId: 'y', why: 'w' },
    ]
    const stars = { awards: [{ kind: 'recall' as const, stars: 10 }] } as never
    expect(outcomeLines({ kind: 'round', result: { results: marks(true, true), stars, nextDueAt: '2026-12-07T10:00:00Z' } }, now)).toEqual([
      { key: 'recap.bothRight', params: { stars: 10 } },
      { key: 'recap.nextIn', params: { n: 3 } },
    ])
    expect(outcomeLines({ kind: 'round', result: { results: marks(true, false), stars: null, nextDueAt: '2026-12-07T10:00:00Z' } }, now)).toEqual([
      { key: 'recap.noStars', params: { n: 3 } },
    ])
    expect(outcomeLines({ kind: 'round', result: { results: marks(false, false), stars: null, nextDueAt: null } }, now)).toEqual([
      { key: 'recap.lastRound' },
    ])
    expect(outcomeLines({ kind: 'replay', marks: marks(true, true) }, now)).toEqual([{ key: 'recap.replayNote' }])
  })
})
