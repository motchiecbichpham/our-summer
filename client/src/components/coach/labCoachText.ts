// Pin's words on the lab bench: the template and its values for each `LabDecision`. Cheers and poses are the case
// coach's (`coachText.ts`). The lab has no server rewording yet: every message is a template.
import { type MessageKey } from '../../i18n/messages'
import { type TranslateParams } from '../../i18n/languages'
import { type LabModel } from '../lab/practice/labBench'
import { type LabText } from '../lab/practice/labText'
import { type LabDecision } from './labCoach'

const goalOf = (model: LabModel, d: LabDecision) => (d.row === null ? null : (model.goal[d.row] ?? null))

export function labCoachParams(model: LabModel, tx: LabText, d: LabDecision): TranslateParams {
  const params: TranslateParams = {}
  const goal = goalOf(model, d)
  if (d.fix) params.container = tx.inline(d.fix.item)
  if (d.item) params.item = tx.inline(d.item)
  if (goal) {
    params.step = goal.step
    if (goal.subject) {
      params.item = tx.inline(goal.subject)
      params.amount = tx.amountOf(goal.subject, goal.minUnits ?? 1)
    }
    if (goal.target) {
      params.container = tx.inline(goal.target)
      params.surface = tx.inline(goal.target)
    }
  }
  const stirrer = model.items.find((i) => i.roles.includes('stirrer'))
  if (stirrer) params.stirrer = tx.inline(stirrer.slug)
  return params
}

export function labCoachKey(model: LabModel, d: LabDecision): MessageKey {
  if (d.stepsButton) return 'coach.lab.stepsButton'
  switch (d.rule) {
    case 'repeat_mistake':
      return 'coach.lab.repeatMistake'
    case 'wrong_order':
      return 'coach.lab.sameWarning'
    case 'first_mistake':
      return 'coach.lab.firstMistake'
    case 'milestone':
      return d.cheer === 'clean' ? 'coach.milestone.clean' : 'coach.milestone.half'
    case 'fixed_streak':
      return 'coach.fixedStreak'
    default: {
      if (d.fix) return 'coach.lab.hint.fix'
      const goal = goalOf(model, d)
      if (!goal) return 'coach.lab.hint.none'
      if (d.level === 1) return 'coach.lab.hint.1'
      if (goal.action === 'place') {
        if (d.level === 2) return 'coach.lab.hint.place.2'
        return goal.target ? 'coach.lab.hint.placeOn.3' : 'coach.lab.hint.place.3'
      }
      if (goal.action === 'stir') {
        return d.level === 3 && model.items.some((i) => i.roles.includes('stirrer')) ? 'coach.lab.hint.stir.3' : 'coach.lab.hint.stir.2'
      }
      return d.level === 2 ? 'coach.lab.hint.add.2' : 'coach.lab.hint.add.3'
    }
  }
}
