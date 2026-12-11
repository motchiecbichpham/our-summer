// Small display helpers for AI Basics (docs/specs/ai-basics.md, 4). The pure ones live in lib/aiText.ts so the mobile
// app shares them; re-exported here for the web callers, with the web's pill tones.
import { type AiLessonStatus } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { aiStatusLabel } from '../../lib/aiText'
import { type PillTone } from '../ui/Pill'

export { aiCtaKey, aiListProgress, aiModes, aiSkipKey } from '../../lib/aiText'

export type AiStatusView = { labelKey: MessageKey; tone: PillTone; icon: string | null }

const TONES: Record<AiLessonStatus, PillTone> = { finished: 'green', in_progress: 'amber', not_started: 'sand' }

/** The status pill of a lesson; null for a signed-out visitor. */
export function aiStatusView(status: AiLessonStatus | null): AiStatusView | null {
  const label = aiStatusLabel(status)
  return label && { labelKey: label.labelKey, tone: TONES[label.status], icon: label.icon }
}
