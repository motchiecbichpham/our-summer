// The recap player's rules (docs/specs/ai-lesson-recap.md, T-8: AC-8 and AC-9).
import { describe, expect, it } from 'vitest'
import { toVtt } from '../../../../../server/src/recap/vtt'
import {
  answeredStops,
  atOpenStop,
  captionAt,
  clampSeek,
  clock,
  parseVtt,
  poseAt,
  resumeAt,
} from './recapTimeline'
import { loadRecap, recapKey, type RecapStore, saveRecap } from './recapStore'

const STOPS = [21.4, 44.8]
const DURATION = 62
const IDS = ['what-makes-ai', 'music-app']

const memoryStore = (): RecapStore => {
  const items = new Map<string, string>()
  return { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v) }
}

describe('seeking (AC-8, E-5)', () => {
  it('returns to stop 1 when it is unanswered and the student seeks to 0:50', () => {
    expect(clampSeek(50, STOPS, 0, DURATION)).toBe(21.4)
  })

  it('goes up to the next open stop once stop 1 is answered, and anywhere when both are', () => {
    expect(clampSeek(50, STOPS, 1, DURATION)).toBe(44.8)
    expect(clampSeek(50, STOPS, 2, DURATION)).toBe(50)
  })

  it('stays inside the recap', () => {
    expect(clampSeek(-5, STOPS, 2, DURATION)).toBe(0)
    expect(clampSeek(500, STOPS, 2, DURATION)).toBe(DURATION)
    expect(clampSeek(10, STOPS, 0, DURATION)).toBe(10)
  })
})

describe('stops', () => {
  it('counts answered stops in order', () => {
    expect(answeredStops(IDS, {})).toBe(0)
    expect(answeredStops(IDS, { 'what-makes-ai': 'learns' })).toBe(1)
    expect(answeredStops(IDS, { 'music-app': 'listened' })).toBe(0)
    expect(answeredStops(IDS, { 'what-makes-ai': 'learns', 'music-app': 'listened' })).toBe(2)
  })

  it('pauses at the next open stop only', () => {
    expect(atOpenStop(21.3, STOPS, 0)).toBe(false)
    expect(atOpenStop(21.4, STOPS, 0)).toBe(true)
    expect(atOpenStop(30, STOPS, 1)).toBe(false)
    expect(atOpenStop(61, STOPS, 2)).toBe(false)
  })

  it('reopening resumes from the last answered stop', () => {
    expect(resumeAt(STOPS, 0)).toBe(0)
    expect(resumeAt(STOPS, 1)).toBe(21.4)
  })
})

describe('a language change (AC-9, E-6)', () => {
  it('keeps the answered stops: answers are kept by question id, whatever the language', () => {
    const store = memoryStore()
    const key = recapKey('is-it-ai', 1)
    saveRecap(key, { answers: { 'what-makes-ai': 'learns' }, open: true, lang: 'en' }, store)
    const reopened = loadRecap(key, store)
    expect(reopened).toEqual({ answers: { 'what-makes-ai': 'learns' }, open: true, lang: 'en' })
    expect(answeredStops(IDS, reopened.answers)).toBe(1)
  })

  it('forgets a round once it is sent, and keeps other lessons', () => {
    const store = memoryStore()
    saveRecap(recapKey('is-it-ai', 1), { answers: { a: 'b' }, open: false, lang: 'fr' }, store)
    saveRecap(recapKey('ai-and-me', 2), { answers: { c: 'd' }, open: false, lang: 'vi' }, store)
    saveRecap(recapKey('is-it-ai', 1), null, store)
    expect(loadRecap(recapKey('is-it-ai', 1), store)).toEqual({ answers: {}, open: false, lang: null })
    expect(loadRecap(recapKey('ai-and-me', 2), store).answers).toEqual({ c: 'd' })
  })

  it('reads broken storage as nothing saved', () => {
    const store = memoryStore()
    store.setItem('our-summer.recap', '{not json')
    expect(loadRecap('x#1', store).answers).toEqual({})
  })
})

describe('poses and captions', () => {
  const cues = [
    { at: 0, pose: 'talk' as const },
    { at: 8, pose: 'think' as const },
    { at: 22, pose: 'point' as const },
  ]

  it('takes the last cue that has started', () => {
    expect(poseAt(cues, 0)).toBe('talk')
    expect(poseAt(cues, 9)).toBe('think')
    expect(poseAt(cues, 40)).toBe('point')
    expect(poseAt([], 3)).toBe('talk')
  })

  it('reads the captions route’s WebVTT back into the same captions', () => {
    const captions = [
      { start: 0, end: 2.5, text: 'Hi, it’s Pin!' },
      { start: 2.6, end: 6.04, text: 'Let’s look back at our first lesson.' },
    ]
    const parsed = parseVtt(toVtt(captions))
    expect(parsed).toEqual(captions)
    expect(captionAt(parsed, 3)?.text).toBe('Let’s look back at our first lesson.')
    expect(captionAt(parsed, 2.55)).toBeNull()
  })

  it('formats the clock', () => {
    expect(clock(62.9)).toBe('1:02')
    expect(clock(5)).toBe('0:05')
  })
})
