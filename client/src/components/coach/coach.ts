import { RULE_KIND, type CoachKind, type CoachPose, type CoachRule, type Fact, type FactAction, type HintLevel } from '../../api/types'
import {
  applyIntent,
  errorFacts,
  factKey,
  isError,
  isOnBoard,
  partKey,
  progressCount,
  type Intent,
  type Outcome,
  type SimModel,
} from '../simulation/simulation'

export const QUIET = {
  gapMs: 20_000,
  hoverGapMs: 8_000,
  ruleGapMs: 120_000,
  maxUnasked: 12,
  maxCheers: 3,
  hoverDwellMs: 1_200,
  idleMs: 90_000,
  circleWindowMs: 120_000,
} as const

export type CoachMode = 'on' | 'hidden' | 'off'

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

export type Decision = {
  rule: CoachRule
  kind: CoachKind
  level: HintLevel
  goalIndex: number | null
  device: string | null
  tried: Fact | null
  focusKey: string | null
  guideButton: boolean
  cheer: 'half' | 'clean' | null
}

/** Pin's pose for a template message (the case board's and the lab's). */
export function templatePose(d: Pick<Decision, 'kind' | 'rule' | 'level'>): CoachPose {
  if (d.kind === 'warn') return 'shake'
  if (d.kind === 'cheer') return 'hop'
  if (d.rule === 'first_mistake') return 'nod'
  return d.level >= 2 ? 'point' : 'think'
}

export function predictError(model: SimModel, board: Fact[], intent: Intent | null): Fact | null {
  if (!intent) return null
  const outcome = applyIntent(model, board, intent)
  return outcome.kind === 'refused' ? outcome.tried : null
}

const subjectKey = (f: Fact) => partKey(f.subject)

/**
 * When the coach may speak (the "quiet" rules of docs/specs/practice-coach.md), shared by the case board
 * (`CoachBrain`) and the lab bench (`LabCoachBrain`): mode, gesture, gaps, per-rule gap, caps, and idle stages.
 */
export class CoachGate {
  mode: CoachMode = 'on'
  protected gesture = false
  private lastSpokeAt: number | null = null
  private lastByRule = new Map<CoachRule, number>()
  private unasked = 0
  private cheers = 0
  private lastActivityAt: number
  private idleStage = 0

  constructor(now: number) {
    this.lastActivityAt = now
  }

  activity(now: number) {
    this.lastActivityAt = now
    this.idleStage = 0
  }

  setGesture(on: boolean) {
    this.gesture = on
  }

  /** Whether an unasked message may be said now; if so it is counted and noted. */
  protected allow(rule: CoachRule, kind: CoachKind, now: number): boolean {
    if (this.mode !== 'on') return false
    const hover = rule === 'hover_wrong'
    if (this.gesture && !hover) return false
    if (this.lastSpokeAt !== null && now - this.lastSpokeAt < (hover ? QUIET.hoverGapMs : QUIET.gapMs)) return false
    const sameRule = this.lastByRule.get(rule)
    if (sameRule !== undefined && now - sameRule < QUIET.ruleGapMs) return false
    if (this.unasked >= QUIET.maxUnasked) return false
    if (kind === 'cheer' && this.cheers >= QUIET.maxCheers) return false
    this.unasked++
    if (kind === 'cheer') this.cheers++
    this.note(rule, now)
    return true
  }

  protected note(rule: CoachRule, now: number) {
    this.lastSpokeAt = now
    this.lastByRule.set(rule, now)
  }

  /** The idle hint level due now (1, then 2), or null. Call `idleSpoken` once it was said. */
  protected idleDue(now: number): HintLevel | null {
    if (this.gesture || this.idleStage >= 2) return null
    return now - this.lastActivityAt >= QUIET.idleMs * (this.idleStage + 1) ? ((this.idleStage + 1) as HintLevel) : null
  }

  protected idleSpoken() {
    this.idleStage++
  }
}

export class CoachBrain extends CoachGate {
  private readonly model: SimModel
  private hadMistake = false
  private halfwayCheered = false
  private mistakesByKey = new Map<string, number>()
  private refusals = 0
  private madeWrong = new Set<string>()
  private fixedStreak = 0
  private peakErrors = 0
  private warnStreak: { key: string; count: number } | null = null
  private undone: { key: string; at: number }[] = []
  private hints = new Map<number, HintLevel>()
  private hoverWarned = new Set<string>()
  private aim: { wrong: Fact | null; part: string; since: number } | null = null
  private stuckCount = 0

  constructor(model: SimModel, now: number) {
    super(now)
    this.model = model
  }

  outcome(board: Fact[], _intent: Intent, outcome: Outcome, now: number): Decision | null {
    if (outcome.kind === 'ignored') return null
    this.activity(now)
    this.aim = null
    if (outcome.kind === 'warning') {
      const key = `${outcome.feedback.key}|${outcome.flash[0] ?? ''}`
      this.warnStreak = this.warnStreak?.key === key ? { key, count: this.warnStreak.count + 1 } : { key, count: 1 }
      if (this.warnStreak.count >= 3) {
        this.warnStreak = null
        const device = outcome.flash[0]?.split('#')[0] ?? null
        return this.speak(this.decide('wrong_order', board, device, { level: 2 }), now)
      }
      return null
    }
    this.warnStreak = null
    if (outcome.kind === 'refused') {
      this.fixedStreak = 0
      this.refusals++
      const wrong = outcome.tried
      const key = factKey(wrong)
      const count = (this.mistakesByKey.get(key) ?? 0) + 1
      this.mistakesByKey.set(key, count)
      this.madeWrong.add(key)
      if (count >= 2) {
        return this.speak(
          this.decide('repeat_mistake', board, wrong.subject.device, { level: 2, tried: wrong, focusKey: subjectKey(wrong) }),
          now,
        )
      }
      if (this.refusals >= 3) {
        this.refusals = 0
        this.stuckCount++
        return this.speak(
          this.decide('stuck_errors', board, wrong.subject.device, {
            level: 1,
            focusKey: subjectKey(wrong),
            guideButton: this.stuckCount >= 2,
          }),
          now,
        )
      }
      if (!this.hadMistake) {
        this.hadMistake = true
        return this.speak(this.decide('first_mistake', board, wrong.subject.device, { level: 1 }), now)
      }
      return null
    }
    const errors = errorFacts(board, this.model.start, this.model.goal)
    this.peakErrors = Math.max(this.peakErrors, errors.length)

    for (const f of outcome.removed) this.undone.push({ key: factKey(f), at: now })
    this.undone = this.undone.filter((u) => now - u.at <= QUIET.circleWindowMs)

    const fixed = outcome.removed.some((f) => isError(this.model, f))
    if (fixed) {
      this.fixedStreak++
      if (errors.length === 0 && this.peakErrors >= 2) {
        this.peakErrors = 0
        return this.speak(this.decide('milestone', board, null, { cheer: 'clean' }), now)
      }
      if (this.fixedStreak >= 3) {
        this.fixedStreak = 0
        return this.speak(this.decide('fixed_streak', board, null, {}), now)
      }
    }

    const circling = outcome.removed.find((f) => this.undone.filter((u) => u.key === factKey(f)).length >= 3)
    if (circling) {
      this.undone = this.undone.filter((u) => u.key !== factKey(circling))
      return this.speak(
        this.decide('going_in_circles', board, circling.subject.device, { level: 2, focusKey: subjectKey(circling) }),
        now,
      )
    }

    const done = progressCount(this.model, board)
    if (!this.halfwayCheered && this.model.goal.length >= 4 && done * 2 >= this.model.goal.length && errors.length === 0) {
      this.halfwayCheered = true
      return this.speak(this.decide('milestone', board, null, { cheer: 'half' }), now)
    }
    return null
  }

  aimAt(part: string | null, wrong: Fact | null, now: number) {
    this.gesture = part !== null
    if (!part) {
      this.aim = null
      return
    }
    this.activity(now)
    const same = this.aim && this.aim.part === part && (this.aim.wrong ? factKey(this.aim.wrong) : '') === (wrong ? factKey(wrong) : '')
    if (!same) this.aim = { part, wrong, since: now }
  }

  override setGesture(on: boolean) {
    super.setGesture(on)
    if (!on) this.aim = null
  }

  tick(board: Fact[], now: number): Decision | null {
    const aim = this.aim
    if (aim?.wrong && now - aim.since >= QUIET.hoverDwellMs) {
      const part = partKey(aim.wrong.subject)
      const errors = errorFacts(board, this.model.start, this.model.goal).length
      if (!this.hoverWarned.has(part) && (this.madeWrong.has(factKey(aim.wrong)) || errors >= 2)) {
        const decision = this.speak(
          this.decide('hover_wrong', board, aim.wrong.subject.device, { level: 1, tried: aim.wrong, focusKey: part }),
          now,
        )
        if (decision) this.hoverWarned.add(part)
        this.aim = null
        return decision
      }
    }
    const level = this.idleDue(now)
    if (level === null) return null
    const decision = this.speak(this.decide('idle', board, null, { level }), now)
    if (decision) this.idleSpoken()
    return decision
  }

  ask(board: Fact[], focusDevice: string | null, now: number): Decision {
    this.activity(now)
    const decision = this.decide('asked', board, focusDevice, { level: 0 as HintLevel })
    this.record(decision, now)
    return decision
  }

  pickGoal(board: Fact[], focusDevice: string | null): number | null {
    const present = new Set(board.map(factKey))
    const missing = this.model.goal.map((f, i) => ({ f, i })).filter(({ f }) => !present.has(factKey(f)))
    if (missing.length === 0) return null
    const onBoard = (f: Fact) => isOnBoard(this.model, board, f.subject)
    const byFocus = focusDevice
      ? (missing.find(({ f }) => f.subject.device === focusDevice && onBoard(f)) ??
        missing.find(({ f }) => f.subject.device === focusDevice) ??
        missing.find(({ f }) => f.target?.device === focusDevice))
      : undefined
    return (byFocus ?? missing.find(({ f }) => onBoard(f)) ?? missing[0])?.i ?? null
  }

  private decide(
    rule: CoachRule,
    board: Fact[],
    focusDevice: string | null,
    extra: Partial<Pick<Decision, 'level' | 'tried' | 'focusKey' | 'guideButton' | 'cheer'>>,
  ): Decision {
    const kind = RULE_KIND[rule]
    const goalIndex = kind === 'guide' ? this.pickGoal(board, focusDevice) : null
    const goal = goalIndex === null ? null : (this.model.goal[goalIndex] ?? null)
    let level: HintLevel = extra.level && extra.level > 0 ? extra.level : 1
    if (rule === 'asked' && goalIndex !== null) {
      const before = this.hints.get(goalIndex) ?? 0
      level = Math.min(3, before + 1) as HintLevel
    }
    return {
      rule,
      kind,
      level,
      goalIndex,
      device: focusDevice ?? goal?.subject.device ?? null,
      tried: extra.tried ?? null,
      focusKey: extra.focusKey ?? (goal && level >= 2 ? partKey(goal.subject) : null),
      guideButton: extra.guideButton ?? false,
      cheer: extra.cheer ?? null,
    }
  }

  private speak(decision: Decision, now: number): Decision | null {
    if (decision.kind === 'guide' && decision.goalIndex === null && decision.rule !== 'first_mistake') return null
    if (!this.allow(decision.rule, decision.kind, now)) return null
    this.hint(decision)
    return decision
  }

  private record(decision: Decision, now: number) {
    this.note(decision.rule, now)
    this.hint(decision)
  }

  private hint(decision: Decision) {
    if (decision.goalIndex !== null && decision.kind === 'guide' && decision.rule !== 'first_mistake') {
      const before = this.hints.get(decision.goalIndex) ?? 0
      this.hints.set(decision.goalIndex, Math.max(before, decision.level) as HintLevel)
    }
  }
}
