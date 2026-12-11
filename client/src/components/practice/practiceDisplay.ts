import { type PracticeItem, type ProgressStatus } from '../../api/types'
import { type MessageKey } from '../../i18n/messages'
import { aiPlayPath, labPracticePath, practiceAgainPath, practicePath } from '../../lib/paths'

export type PracticeTab = 'all' | ProgressStatus

export const practiceTabs: readonly PracticeTab[] = ['all', 'in_progress', 'finished']

export function parsePracticeTab(value: string | null): PracticeTab {
  return value === 'in_progress' || value === 'finished' ? value : 'all'
}

export const practiceTabSearch = (tab: PracticeTab) => (tab === 'all' ? '' : `?status=${tab}`)

export function filterPractice(items: PracticeItem[], tab: PracticeTab): PracticeItem[] {
  return tab === 'all' ? items : items.filter((item) => item.status === tab)
}

/** A stable key for a Practice item: case studies, experiments and AI lessons can share an id. */
export const practiceItemKey = (item: PracticeItem) =>
  item.type === 'experiment'
    ? `experiment:${item.experiment.id}`
    : item.type === 'ai_lesson'
      ? `ai:${item.aiLesson.slug}`
      : `case:${item.caseStudy.id}`

/** Where a Practice card's action goes: continue, or try again from the "Start again?" screen. */
export function practiceItemLinks(item: PracticeItem): { practice: string; again: string } {
  if (item.type === 'experiment' || item.type === 'ai_lesson') {
    const path = item.type === 'experiment' ? labPracticePath(item.experiment.slug) : aiPlayPath(item.aiLesson.slug)
    return { practice: path, again: `${path}?again=1` }
  }
  return { practice: practicePath(item.caseStudy.slug), again: practiceAgainPath(item.caseStudy.slug) }
}

export function ctaLabelKey(status: ProgressStatus | null): MessageKey {
  if (status === 'in_progress') return 'cta.continue'
  if (status === 'finished') return 'cta.again'
  return 'cta.start'
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]

export function relativeTime(iso: string, lang: string, now: Date = new Date()): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000)
  const format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
  }
  return format.format(0, 'minute')
}

export function shortDate(iso: string, lang: string): string {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
}
