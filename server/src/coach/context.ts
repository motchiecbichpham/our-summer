// What the model may know for one message, by hint level. The surest way to keep the answer
// from leaking is not to give it: target anchors only reach the model at level 3.
// See docs/specs/practice-coach.md, "What the LLM may know, by level".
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

/**
 * Placeholders the client fills with its own translated labels.
 * {device}: the part; {target}: what it joins; {tried}: where the student put it;
 * {action}, {from}, {to}: the exact step (level 3).
 */
export type Placeholder = 'device' | 'target' | 'tried' | 'action' | 'from' | 'to'

/** One part of the situation, named so the model knows what it is but writes the placeholder. */
type Named = { placeholder: Placeholder; name: string; purpose?: string | null }

export type Situation = {
  kind: CoachKind
  rule: CoachRequest['rule']
  level: CoachRequest['level']
  lang: CoachRequest['lang']
  progress: CoachRequest['progress']
  family: ActionFamily | null
  /** Exact fact action, level 3 only */
  action: FactAction | null
  named: Named[]
  /** The placeholders the text may use */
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
  // A wrong fact can point at scenery the goal never uses: then the warning just doesn't name it.
  const tried =
    req.tried && known(req.tried.subject.device) && (!req.tried.target || known(req.tried.target.device)) ? req.tried : null

  const goal: Fact | null = req.goalIndex === null ? null : (caseStudy.goal[req.goalIndex] ?? null)
  const named: Named[] = []
  const allowed: Placeholder[] = []
  const add = (placeholder: Placeholder, device: CoachDevice | undefined, withPurpose: boolean) => {
    // Scenery parts (a module panel) have no device row: the model gets the role, the client the name.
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
