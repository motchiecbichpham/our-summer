import { type CoachCase, type CoachDevice } from '../db/coach.js'
import { RULE_KIND, type CoachKind, type CoachRequest } from '../types/coach.js'
import { type Fact, type FactAction } from '../types/simulation.js'

export type ActionFamily = 'place' | 'join' | 'fasten'

const FAMILY: Record<FactAction, ActionFamily> = {
  insert: 'place',
  attach: 'place',
  mount: 'place',
  connect: 'place',
  connect_cable: 'join',
  connect_wire: 'join',
  plug_in: 'join',
  tighten: 'fasten',
  secure: 'fasten',
  push: 'fasten',
}

export const familyOf = (action: FactAction): ActionFamily => FAMILY[action]

export type Placeholder = 'device' | 'target' | 'tried' | 'action' | 'from' | 'to'

type Named = { placeholder: Placeholder; name: string; purpose?: string | null }

export type Situation = {
  kind: CoachKind
  rule: CoachRequest['rule']
  level: CoachRequest['level']
  lang: CoachRequest['lang']
  progress: CoachRequest['progress']
  family: ActionFamily | null
  action: FactAction | null
  named: Named[]
  allowed: Placeholder[]
}

export type ContextResult = { ok: true; situation: Situation } | { ok: false; error: string }

export function buildSituation(req: CoachRequest, caseStudy: CoachCase): ContextResult {
  const kind = RULE_KIND[req.rule]
  const deviceBySlug = new Map(caseStudy.devices.map((d) => [d.slug, d]))
  const goalTargets = new Set(caseStudy.goal.flatMap((f) => (f.target ? [f.target.device] : [])))
  const known = (slug: string) => deviceBySlug.has(slug) || goalTargets.has(slug)

  if (req.device !== null && !deviceBySlug.has(req.device)) return { ok: false, error: `Unknown device: ${req.device}` }
  if (req.goalIndex !== null && req.goalIndex >= caseStudy.goal.length) return { ok: false, error: 'goalIndex out of range' }
  const tried =
    req.tried && known(req.tried.subject.device) && (!req.tried.target || known(req.tried.target.device)) ? req.tried : null

  const goal: Fact | null = req.goalIndex === null ? null : (caseStudy.goal[req.goalIndex] ?? null)
  const named: Named[] = []
  const allowed: Placeholder[] = []
  const add = (placeholder: Placeholder, device: CoachDevice | undefined, withPurpose: boolean) => {
    named.push({ placeholder, name: device?.name ?? '(a part of the kit)', purpose: withPurpose ? device?.purpose : undefined })
    allowed.push(placeholder)
  }

  const subject = req.device ?? goal?.subject.device ?? tried?.subject.device ?? null
  if (kind !== 'cheer' && subject) add('device', deviceBySlug.get(subject), true)

  if (kind === 'warn' && tried?.target) add('tried', deviceBySlug.get(tried.target.device), false)

  if (kind === 'guide' && goal && req.level >= 2 && goal.target) add('target', deviceBySlug.get(goal.target.device), true)

  if (kind === 'guide' && goal && req.level === 3) {
    allowed.push('action')
    if (goal.subject.anchor) allowed.push('from')
    if (goal.target?.anchor) allowed.push('to')
  }

  return {
    ok: true,
    situation: {
      kind,
      rule: req.rule,
      level: req.level,
      lang: req.lang,
      progress: req.progress,
      family: kind === 'guide' && goal ? familyOf(goal.action) : null,
      action: kind === 'guide' && goal && req.level === 3 ? goal.action : null,
      named,
      allowed,
    },
  }
}
