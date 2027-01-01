// Small display helpers for AI Basics (docs/specs/ai-basics.md, 4). The pure ones live in lib/aiText.ts so the mobile
// app shares them; re-exported here for the web callers, with the web's pill tones.
import { type AiLessonStatus, type AiLessonSummary } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { aiStatusLabel } from '../../lib/aiText'
import { type FactTone } from '../ui/FactTiles'
import { type IconName } from '../ui/Icon'
import { type PillTone } from '../ui/Pill'

export { aiCtaKey, aiListProgress, aiModes, aiSkipKey, aiUnits, defaultAiLevel, isAiMixOpen, lessonsAt, type AiUnit } from '../../lib/aiText'

export type AiStatusView = { labelKey: MessageKey; tone: PillTone; icon: string | null }

const TONES: Record<AiLessonStatus, PillTone> = { finished: 'green', in_progress: 'amber', not_started: 'sand' }

/** The status pill of a lesson; null for a signed-out visitor. */
export function aiStatusView(status: AiLessonStatus | null): AiStatusView | null {
  const label = aiStatusLabel(status)
  return label && { labelKey: label.labelKey, tone: TONES[label.status], icon: label.icon }
}

/** Each kind of game's own icon and colour, on its card and its lesson page. */
export const aiModeLook: Record<AiLessonSummary['mode'], { icon: IconName; tone: FactTone }> = {
  sort: { icon: 'sort', tone: 'sky' },
  sequence: { icon: 'list', tone: 'sun' },
  train: { icon: 'robot', tone: 'purple' },
  story: { icon: 'book', tone: 'green' },
  'next-word': { icon: 'chat', tone: 'coral' },
}
