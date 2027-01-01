import { describe, expect, it } from 'vitest'
import { type AiPracticeItem } from '../api/types'
import { currentItem, isReturning, nextPracticeItem, startPracticeRun } from './aiPracticeRun'

const item = (id: string): AiPracticeItem => ({ lesson: { slug: 'a', title: 'A' }, id, question: 'Q?', text: id, hint: null, options: [], lastCorrect: null })

describe('a practice run', () => {
  it('brings a missed question back once, and scores the first tries only', () => {
    const start = startPracticeRun([item('q1'), item('q2')])
    const afterMiss = nextPracticeItem(start, false)
    const afterRight = nextPracticeItem(afterMiss, true)
    expect(currentItem(afterRight)?.id).toBe('q1')
    expect(isReturning(afterRight)).toBe(true)

    const end = nextPracticeItem(afterRight, false)
    expect(currentItem(end)).toBeNull()
    expect(end.firstTry).toBe(1)
    expect(nextPracticeItem(end, true)).toBe(end)
  })

  it('ends at once when nothing was missed', () => {
    const end = nextPracticeItem(startPracticeRun([item('q1')]), true)
    expect(currentItem(end)).toBeNull()
    expect(end).toMatchObject({ firstTry: 1, total: 1 })
  })
})
