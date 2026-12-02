// Small display helpers for AI Basics (docs/specs/ai-basics.md, 4).
import { type AiLessonStatus, type AiLessonSummary, type AiMode } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type PillTone } from '../ui/Pill'

/** Each mode's label and the picture on its lesson cards. */
export const aiModes: Record<AiMode, { labelKey: MessageKey; emoji: string }> = {
  sort: { labelKey: 'ai.mode.sort', emoji: '🗂️' },
  train: { labelKey: 'ai.mode.train', emoji: '🧠' },
  sequence: { labelKey: 'ai.mode.sequence', emoji: '🤖' },
  pixels: { labelKey: 'ai.mode.pixels', emoji: '🟦' },
  'next-word': { labelKey: 'ai.mode.nextWord', emoji: '💬' },
}

export type AiStatusView = { labelKey: MessageKey; tone: PillTone; icon: string | null }

/** The status pill of a lesson; null for a signed-out visitor. */
export function aiStatusView(status: AiLessonStatus | null): AiStatusView | null {
  if (status === null) return null
  if (status === 'finished') return { labelKey: 'practiceList.statusFinished', tone: 'green', icon: '✓' }
  if (status === 'in_progress') return { labelKey: 'practiceList.statusInProgress', tone: 'amber', icon: '●' }
  return { labelKey: 'ai.status.notStarted', tone: 'sand', icon: null }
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
