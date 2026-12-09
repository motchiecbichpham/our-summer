// Pure display helpers for AI Basics (docs/specs/ai-basics.md, 4), with no React or UI imports so the mobile app can
// share them (see mobile/src/shared/index.ts). Pill tones stay with each app's own UI.
import { type AiLessonStatus, type AiLessonSummary, type AiMode } from '../api/types'
import { type MessageKey } from '../i18n/messages'

/** Each mode's label and the picture on its lesson cards. */
export const aiModes: Record<AiMode, { labelKey: MessageKey; emoji: string }> = {
  sort: { labelKey: 'ai.mode.sort', emoji: '🗂️' },
  train: { labelKey: 'ai.mode.train', emoji: '🧠' },
  sequence: { labelKey: 'ai.mode.sequence', emoji: '🤖' },
  pixels: { labelKey: 'ai.mode.pixels', emoji: '🟦' },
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

/** "x of 9 finished": lessons without an activity don't count (BR-5). */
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
