import { type AiLessonSummary } from '../../shared'
import { type IconName, type Tone } from '../ui'

// How the AI Basics screens draw each kind of lesson; the pure helpers (aiModes, aiStatusLabel, aiListProgress,
// aiCtaKey, aiSkipKey) come from `shared`.

export const modeViews: Record<AiLessonSummary['mode'], { icon: IconName; tone: Tone }> = {
  sort: { icon: 'sort', tone: 'sky' },
  sequence: { icon: 'list', tone: 'sun' },
  train: { icon: 'teach', tone: 'purple' },
  story: { icon: 'lessons', tone: 'green' },
  'next-word': { icon: 'chat', tone: 'coral' },
}
