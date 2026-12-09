// The AI Basics tone tables (PillTone differs from the web's); the pure helpers (aiModes, aiStatusLabel,
// aiListProgress, aiCtaKey, aiSkipKey) come from `shared`.
import { type AiLessonStatus } from '../../shared'
import { type PillTone } from '../ui'

export const statusTones: Record<AiLessonStatus, PillTone> = { finished: 'green', in_progress: 'amber', not_started: 'neutral' }

/** The feedback line's look: a ✕ / ⚠ / ✓ always comes with the colour (NFR-3). */
export const feedbackIcons = { error: '✕', warn: '⚠', ok: '✓' } as const
