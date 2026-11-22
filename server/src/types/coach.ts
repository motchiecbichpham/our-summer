// API types for the mission coach. The client keeps a matching copy in client/src/api/types.ts.
// See docs/specs/practice-coach.md.
import { type ContentLang } from './caseStudy.js'
import { type Fact } from './simulation.js'

/** Why the coach speaks. Decided on the client by coach.ts. */
export const COACH_RULES = [
  'asked',
  'hover_wrong',
  'repeat_mistake',
  'stuck_errors',
  'wrong_order',
  'going_in_circles',
  'idle',
  'first_mistake',
  'milestone',
  'fixed_streak',
] as const
export type CoachRule = (typeof COACH_RULES)[number]

export type CoachKind = 'guide' | 'warn' | 'cheer'

export const RULE_KIND: Record<CoachRule, CoachKind> = {
  asked: 'guide',
  hover_wrong: 'warn',
  repeat_mistake: 'warn',
  stuck_errors: 'guide',
  wrong_order: 'warn',
  going_in_circles: 'guide',
  idle: 'guide',
  first_mistake: 'guide',
  milestone: 'cheer',
  fixed_streak: 'cheer',
}

export type HintLevel = 1 | 2 | 3

/** How Pin moves while it says the message. */
export const COACH_POSES = ['point', 'nod', 'shake', 'hop', 'think'] as const
export type CoachPose = (typeof COACH_POSES)[number]

/** `POST /api/practice/:slug/coach`. Enums and slugs only: never text. */
export type CoachRequest = {
  lang: ContentLang
  attempt: number
  rule: CoachRule
  level: HintLevel
  /** Index into the case's goal facts: the step the hint is about */
  goalIndex: number | null
  /** The part the message is about */
  device: string | null
  /** For warnings: what the student did, or is about to do */
  tried: Fact | null
  progress: { done: number; total: number; errors: number }
  /** Ids of the last messages the coach said this attempt */
  recent: string[]
}

/**
 * The coach's message. LLM text may hold the placeholders {action}, {from} and {to} (level 3 only),
 * which the client fills with its own labels. `template` means the client shows its own template.
 */
export type CoachReply = { id: string; source: 'llm'; text: string; pose: CoachPose } | { source: 'template' }
