// Turns Pin's decision into words: the template (always available) or the model's text, filled with
// the client's own labels. See docs/specs/practice-coach.md, "Without the LLM".
import { type CoachPose, type CoachRequest, type Fact } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { format, type TranslateParams } from '../../i18n/languages'
import { errorFacts, progressCount, type SimModel } from '../simulation/simulation'
import { type SimText } from '../simulation/simText'
import { familyOf, type Decision } from './coach'

const goalOf = (model: SimModel, d: Decision): Fact | null => (d.goalIndex === null ? null : (model.goal[d.goalIndex] ?? null))

/** The values for {device}, {target}, {tried}, {action}, {from} and {to}, in the student's language. */
export function coachParams(model: SimModel, tx: SimText, d: Decision): TranslateParams {
  const goal = goalOf(model, d)
  const params: TranslateParams = {}
  const device = d.device ?? goal?.subject.device ?? d.tried?.subject.device
  if (device) params.device = tx.deviceName(device)
  if (goal?.target) params.target = tx.deviceName(goal.target.device)
  if (d.tried?.target) params.tried = tx.deviceName(d.tried.target.device)
  if (goal) {
    params.action = tx.actionLabel(goal.action)
    if (goal.subject.anchor) params.from = tx.anchorLabel(goal.subject.device, goal.subject.anchor)
    if (goal.target?.anchor) params.to = tx.anchorLabel(goal.target.device, goal.target.anchor)
  }
  return params
}

/** The template for a decision. */
export function templateKey(model: SimModel, d: Decision): MessageKey {
  if (d.guideButton) return 'coach.guideButton'
  switch (d.rule) {
    case 'hover_wrong':
      return 'coach.hoverWrong'
    case 'repeat_mistake':
      return 'coach.repeatMistake'
    case 'wrong_order':
      return 'coach.wrongOrder'
    case 'first_mistake':
      return 'coach.firstMistake'
    case 'milestone':
      return d.cheer === 'clean' ? 'coach.milestone.clean' : 'coach.milestone.half'
    case 'fixed_streak':
      return 'coach.fixedStreak'
    default: {
      const goal = goalOf(model, d)
      if (!goal) return 'coach.hint.fix'
      return `coach.hint.${familyOf(goal.action)}.${d.level}` as MessageKey
    }
  }
}

export function templatePose(d: Decision): CoachPose {
  if (d.kind === 'warn') return 'shake'
  if (d.kind === 'cheer') return 'hop'
  if (d.rule === 'first_mistake') return 'nod'
  return d.level >= 2 ? 'point' : 'think'
}

/** The model's text with its placeholders filled. Unknown ones were rejected by the server. */
export const fillText = (text: string, params: TranslateParams) => format(text, params)

/** Whether a decision needs the model at all: cheers and the Guide pointer are templates only. */
export const needsModel = (d: Decision) => d.kind !== 'cheer' && !d.guideButton

/** The request body for a decision. */
export function coachRequest(
  model: SimModel,
  board: Fact[],
  d: Decision,
  base: Pick<CoachRequest, 'lang' | 'attempt' | 'recent'>,
): CoachRequest {
  return {
    ...base,
    rule: d.rule,
    level: d.level,
    goalIndex: d.goalIndex,
    device: d.device && model.devices.some((x) => x.slug === d.device) ? d.device : null,
    tried: d.tried,
    progress: {
      done: progressCount(model, board),
      total: model.goal.length,
      errors: errorFacts(board, model.start, model.goal).length,
    },
  }
}
