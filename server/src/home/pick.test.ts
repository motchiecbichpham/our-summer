import { describe, expect, it } from 'vitest'
import { type Candidate, pickSuggestion } from './pick.js'

const item = (slug: string, changes: Partial<Candidate> = {}): Candidate => ({
  kind: 'experiment',
  slug,
  title: slug,
  coverImageUrl: null,
  difficulty: 1,
  estimatedMinutes: 10,
  needsAdult: false,
  ageGroup: 'primary',
  status: 'not_started',
  ...changes,
})

describe('pickSuggestion', () => {
  it('returns null with no candidates', () => {
    expect(pickSuggestion([], 'primary')).toBeNull()
  })

  it('orders by difficulty, minutes, experiment before case study, then slug', () => {
    const pick = (list: Candidate[]) => pickSuggestion(list, 'primary')?.slug
    expect(pick([item('b', { difficulty: 2, estimatedMinutes: 1 }), item('a', { difficulty: 1, estimatedMinutes: 30 })])).toBe('a')
    expect(pick([item('a', { estimatedMinutes: 20 }), item('b', { estimatedMinutes: 15 })])).toBe('b')
    expect(pick([item('a', { kind: 'case-study' }), item('b')])).toBe('b')
    expect(pick([item('b'), item('a')])).toBe('a')
  })

  it('prefers items for the age range, and falls back to every item when none match', () => {
    const list = [item('easy'), item('older', { ageGroup: 'secondary', difficulty: 3 })]
    expect(pickSuggestion(list, 'secondary')).toMatchObject({ slug: 'older', matchesAgeGroup: true })
    expect(pickSuggestion(list, 'high_school')).toMatchObject({ slug: 'easy', matchesAgeGroup: false })
  })

  it('skips finished items, keeps started ones, and keeps all when every one is finished', () => {
    const started = [item('a', { status: 'finished' }), item('b', { estimatedMinutes: 30, status: 'in_progress' })]
    expect(pickSuggestion(started, 'primary')).toMatchObject({ slug: 'b', status: 'in_progress' })
    const done = [item('a', { status: 'finished' }), item('b', { estimatedMinutes: 30, status: 'finished' })]
    expect(pickSuggestion(done, 'primary')).toMatchObject({ slug: 'a', status: 'finished' })
  })
})
