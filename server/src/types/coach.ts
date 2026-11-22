import { type ContentLang } from './caseStudy.js'
import { type Fact } from './simulation.js'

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

export const COACH_POSES = ['point', 'nod', 'shake', 'hop', 'think'] as const
export type CoachPose = (typeof COACH_POSES)[number]

export type CoachRequest = {
  lang: ContentLang
  attempt: number
  rule: CoachRule
  level: HintLevel
  goalIndex: number | null
  device: string | null
  tried: Fact | null
  progress: { done: number; total: number; errors: number }
  recent: string[]
}

export type CoachReply = { id: string; source: 'llm'; text: string; pose: CoachPose } | { source: 'template' }
