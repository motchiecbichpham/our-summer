import { describe, expect, it } from 'vitest'
import { type AiLessonSummary } from '../../api/types'
import { aiCtaKey, aiListProgress, aiSkipKey, aiStatusView } from './aiDisplay'

const lesson = (slug: string, status: AiLessonSummary['status'], hasActivity = true): AiLessonSummary => ({
  slug,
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
    expect(aiSkipKey('is-it-ai')).toBe('ai:is-it-ai')
  })
})
