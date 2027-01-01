// Pure display helpers for AI Basics (docs/specs/ai-basics.md, 4), with no React or UI imports so the mobile app can
// share them (see mobile/src/shared/index.ts). Pill tones stay with each app's own UI.
import { type AgeGroup, type AiLessonStatus, type AiLessonSummary, type AiMode } from '../api/types'
import { type MessageKey } from '../i18n/messages'

/** Each mode's label and the picture on its lesson cards. */
export const aiModes: Record<AiMode, { labelKey: MessageKey; emoji: string }> = {
  sort: { labelKey: 'ai.mode.sort', emoji: '🗂️' },
  train: { labelKey: 'ai.mode.train', emoji: '🧠' },
  sequence: { labelKey: 'ai.mode.sequence', emoji: '🤖' },
  story: { labelKey: 'ai.mode.story', emoji: '📖' },
  'next-word': { labelKey: 'ai.mode.nextWord', emoji: '💬' },
}

export type AiStatusLabel = { status: AiLessonStatus; labelKey: MessageKey; icon: string | null }

/** The status of a lesson as a label and icon; null for a signed-out visitor. */
export function aiStatusLabel(status: AiLessonStatus | null): AiStatusLabel | null {
  if (status === null) return null
  if (status === 'finished') return { status, labelKey: 'practiceList.statusFinished', icon: '✓' }
  if (status === 'in_progress') return { status, labelKey: 'practiceList.statusInProgress', icon: '●' }
  return { status, labelKey: 'ai.status.notStarted', icon: null }
}

/** "x of 9 finished" in a level: lessons without an activity don't count (BR-5). */
export function aiListProgress(lessons: AiLessonSummary[]): { finished: number; total: number } {
  const counted = lessons.filter((l) => l.hasActivity)
  return { finished: counted.filter((l) => l.status === 'finished').length, total: counted.length }
}

/** The lesson page's start button, by status. */
export function aiCtaKey(status: AiLessonStatus | null): MessageKey {
  if (status === 'in_progress') return 'ai.lesson.continue'
  if (status === 'finished') return 'ai.lesson.again'
  return 'ai.lesson.start'
}

/** "Skip for now" keys: an AI lesson's never meets a lab's of the same slug. */
export const aiSkipKey = (slug: string) => `ai:${slug}`

// --- Levels and units ---

/** The level AI Basics opens at: the student's age range, or the middle one when we don't know it. */
export const defaultAiLevel = (ageGroup: AgeGroup | null | undefined): AgeGroup => ageGroup ?? 'secondary'

/** One level's lessons, in order. */
export const lessonsAt = (lessons: readonly AiLessonSummary[], level: AgeGroup): AiLessonSummary[] =>
  lessons.filter((l) => l.level === level).sort((a, b) => a.number - b.number)

const UNIT_KEYS: readonly MessageKey[] = ['ai.unit.1', 'ai.unit.2', 'ai.unit.3', 'ai.unit.4', 'ai.unit.5', 'ai.unit.6', 'ai.unit.7', 'ai.unit.8']

export type AiUnit = { unit: number; titleKey: MessageKey; lessons: AiLessonSummary[] }

/** A level's lessons grouped by curriculum unit; units without a lesson are left out. */
export const aiUnits = (lessons: readonly AiLessonSummary[]): AiUnit[] =>
  UNIT_KEYS.map((titleKey, i) => ({ unit: i + 1, titleKey, lessons: lessons.filter((l) => l.unit === i + 1) })).filter((u) => u.lessons.length > 0)

/** The mix needs questions from at least this many finished lessons (MIX_LESSONS_MIN on the server). */
const MIX_LESSONS_MIN = 2

export const isAiMixOpen = (lessons: readonly AiLessonSummary[]): boolean =>
  lessons.filter((l) => l.status === 'finished').length >= MIX_LESSONS_MIN
