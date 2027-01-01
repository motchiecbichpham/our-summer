import { describe, expect, it } from 'vitest'
import { type AiLessonSummary } from '../../api/types'
import { aiCtaKey, aiListProgress, aiSkipKey, aiStatusView, aiUnits, defaultAiLevel, isAiMixOpen, lessonsAt } from './aiDisplay'

const lesson = (slug: string, status: AiLessonSummary['status'], hasActivity = true): AiLessonSummary => ({
  slug,
  level: 'secondary',
  unit: 1,
  number: 1,
  title: slug,
  summary: '',
  mode: 'sort',
  minutes: 8,
  hasActivity,
  status,
  recallDue: false,
})

describe('AI Basics display', () => {
  it('counts finished lessons, leaving out the ones without an activity', () => {
    const lessons = [lesson('a', 'finished'), lesson('b', 'in_progress'), lesson('c', 'finished', false), lesson('d', null)]
    expect(aiListProgress(lessons)).toEqual({ finished: 1, total: 3 })
  })

  it('shows no status signed out, and a ✓ when finished', () => {
    expect(aiStatusView(null)).toBeNull()
    expect(aiStatusView('finished')).toMatchObject({ tone: 'green', icon: '✓' })
    expect(aiStatusView('not_started')?.labelKey).toBe('ai.status.notStarted')
  })

  it('picks the start button by status', () => {
    expect(aiCtaKey(null)).toBe('ai.lesson.start')
    expect(aiCtaKey('not_started')).toBe('ai.lesson.start')
    expect(aiCtaKey('in_progress')).toBe('ai.lesson.continue')
    expect(aiCtaKey('finished')).toBe('ai.lesson.again')
  })

  it('keeps skips apart from the lab ones', () => {
    expect(aiSkipKey('what-can-ai-do')).toBe('ai:what-can-ai-do')
  })

  it('opens at the student age range, or the middle level', () => {
    expect(defaultAiLevel('primary')).toBe('primary')
    expect(defaultAiLevel(null)).toBe('secondary')
  })

  it('keeps one level in order and groups it by unit', () => {
    const at = (slug: string, unit: number, number: number): AiLessonSummary => ({ ...lesson(slug, null), unit, number })
    const all = [at('c', 2, 3), at('b', 1, 2), at('a', 1, 1), { ...at('p', 1, 1), level: 'primary' as const }]
    const level = lessonsAt(all, 'secondary')
    expect(level.map((l) => l.slug)).toEqual(['a', 'b', 'c'])
    expect(aiUnits(level).map((u) => [u.unit, u.lessons.length])).toEqual([[1, 2], [2, 1]])
  })

  it('opens the mix after 2 finished lessons', () => {
    expect(isAiMixOpen([lesson('a', 'finished'), lesson('b', 'in_progress')])).toBe(false)
    expect(isAiMixOpen([lesson('a', 'finished'), lesson('b', 'finished')])).toBe(true)
  })
})
