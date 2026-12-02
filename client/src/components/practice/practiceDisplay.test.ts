import { describe, expect, it } from 'vitest'
import { type PracticeItem } from '../../api/types'
import {
  ctaLabelKey,
  filterPractice,
  parsePracticeTab,
  practiceItemKey,
  practiceItemLinks,
  practiceTabSearch,
  relativeTime,
  shortDate,
} from './practiceDisplay'

const item = (slug: string, status: PracticeItem['status']) =>
  ({ status, type: 'case_study', caseStudy: { slug } }) as unknown as PracticeItem
const slugOf = (i: PracticeItem) =>
  i.type === 'experiment' ? i.experiment.slug : i.type === 'ai_lesson' ? i.aiLesson.slug : i.caseStudy.slug

describe('practice tabs', () => {
  it('parses ?status= and falls back to all', () => {
    expect(parsePracticeTab(null)).toBe('all')
    expect(parsePracticeTab('in_progress')).toBe('in_progress')
    expect(parsePracticeTab('finished')).toBe('finished')
    expect(parsePracticeTab('done')).toBe('all')
  })

  it('builds the search for each tab', () => {
    expect(practiceTabSearch('all')).toBe('')
    expect(practiceTabSearch('finished')).toBe('?status=finished')
  })

  it('filters items, keeping their order', () => {
    const items = [item('a', 'in_progress'), item('b', 'finished'), item('c', 'in_progress')]
    expect(filterPractice(items, 'all')).toEqual(items)
    expect(filterPractice(items, 'in_progress').map(slugOf)).toEqual(['a', 'c'])
    expect(filterPractice(items, 'finished').map(slugOf)).toEqual(['b'])
  })
})

describe('practice items of every kind', () => {
  const volcano = { status: 'finished', type: 'experiment', experiment: { id: 1, slug: 'mini-volcano' } } as unknown as PracticeItem
  const hanoi = { status: 'finished', type: 'case_study', caseStudy: { id: 1, slug: 'hanoi-study-room' } } as unknown as PracticeItem

  const lesson = { status: 'in_progress', type: 'ai_lesson', aiLesson: { slug: 'is-it-ai' } } as unknown as PracticeItem

  it('keys them apart even with the same id', () => {
    expect(practiceItemKey(volcano)).not.toBe(practiceItemKey(hanoi))
    expect(practiceItemKey(lesson)).toBe('ai:is-it-ai')
  })

  it('links each to its own practice page', () => {
    expect(practiceItemLinks(volcano)).toEqual({
      practice: '/chemistry-lab/mini-volcano/practice',
      again: '/chemistry-lab/mini-volcano/practice?again=1',
    })
    expect(practiceItemLinks(hanoi).practice).toBe('/case-studies/hanoi-study-room/practice')
    expect(practiceItemLinks(lesson)).toEqual({ practice: '/ai-basics/is-it-ai/play', again: '/ai-basics/is-it-ai/play?again=1' })
  })
})

describe('ctaLabelKey', () => {
  it('follows the progress state', () => {
    expect(ctaLabelKey(null)).toBe('cta.start')
    expect(ctaLabelKey('in_progress')).toBe('cta.continue')
    expect(ctaLabelKey('finished')).toBe('cta.again')
  })
})

describe('relativeTime', () => {
  const now = new Date('2026-11-21T12:00:00Z')

  it('picks the largest unit, in each language', () => {
    expect(relativeTime('2026-11-21T10:00:00Z', 'en', now)).toBe('2 hours ago')
    expect(relativeTime('2026-11-18T12:00:00Z', 'en', now)).toBe('3 days ago')
    expect(relativeTime('2026-11-20T12:00:00Z', 'en', now)).toBe('yesterday')
    expect(relativeTime('2026-11-21T11:59:40Z', 'en', now)).toBe('this minute')
    expect(relativeTime('2026-11-21T10:00:00Z', 'fr', now)).toBe('il y a 2 heures')
    expect(relativeTime('2026-11-21T10:00:00Z', 'vi', now)).toBe('2 giờ trước')
  })
})

describe('shortDate', () => {
  it('formats in the interface language', () => {
    expect(shortDate('2026-11-12T12:00:00Z', 'en')).toBe('Nov 12, 2026')
    expect(shortDate('2026-11-12T12:00:00Z', 'fr')).toBe('12 nov. 2026')
    expect(shortDate('2026-11-12T12:00:00Z', 'vi')).toMatch(/12/)
  })
})
