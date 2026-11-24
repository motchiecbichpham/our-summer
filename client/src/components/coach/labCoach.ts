// Pin on the lab bench: when to speak and about what, from the lab's own events (docs/specs/experiment-practice.md,
// "Pin, the coach, in the lab"). The quiet rules are the case coach's (`CoachGate`); only the rules that read the
// bench are the lab's. Pure, so it is tested without a page.
import { RULE_KIND, type CoachKind, type CoachRule, type HintLevel, type LabFact, type LabGoal, type LabRef } from '../../api/types'
import {
  benchErrors,
  filledContainers,
  isWrong,
  refKey,
  rowMet,
  tickedSteps,
  type LabModel,
  type Outcome,
} from '../lab/practice/labBench'
import { CoachGate } from './coach'

export type LabDecision = {
  rule: CoachRule
  kind: CoachKind
  level: HintLevel
  /** The goal row the hint is about (index in `model.goal`), or null. */
  row: number | null
  /** A container with something wrong in it, to fix first. */
  fix: LabRef | null
  /** The item a mistake was about. */
  item: string | null
  focusKey: string | null
  stepsButton: boolean
  cheer: 'half' | 'clean' | null
}

type Extra = Partial<Pick<LabDecision, 'level' | 'item' | 'stepsButton' | 'cheer'>>

/** A goal row is done when it is met (adds and stirs: in a container with nothing wrong). */
export function rowDone(model: LabModel, bench: LabFact[], row: LabGoal): boolean {
  if (row.action === 'place') return rowMet(bench, row)
  return filledContainers(bench)
    .filter((c) => !isWrong(model, bench, c))
    .some((c) => rowMet(bench, row, c))
}

export class LabCoachBrain extends CoachGate {
  private readonly model: LabModel
  private readonly stepCount: number
  private hadMistake = false
  private halfwayCheered = false
  private mistakesByKey = new Map<string, number>()
  private errors = 0
  private stuckCount = 0
  private fixedStreak = 0
  private peakProblems = 0
  private warnStreak: { key: string; count: number } | null = null
  private hints = new Map<number, HintLevel>()

  constructor(model: LabModel, stepCount: number, now: number) {
    super(now)
    this.model = model
    this.stepCount = stepCount
  }

  outcome(bench: LabFact[], outcome: Outcome, now: number): LabDecision | null {
    if (outcome.kind === 'ignored') return null
    this.activity(now)
    if (outcome.kind === 'warning') {
      const key = `${outcome.warning.code}|${outcome.flash[0] ?? ''}`
      this.warnStreak = this.warnStreak?.key === key ? { key, count: this.warnStreak.count + 1 } : { key, count: 1 }
      if (this.warnStreak.count < 3) return null
      this.warnStreak = null
      return this.speak(this.decide('wrong_order', bench, null, { level: 2 }), now)
    }
    this.warnStreak = null
    const problems = new Set(benchErrors(outcome.bench, this.model).map((e) => refKey(e.fact.target))).size
    this.peakProblems = Math.max(this.peakProblems, problems)

    if (outcome.error) {
      this.fixedStreak = 0
      this.errors++
      const item = outcome.error.fact.subject.item
      const key = `${outcome.error.kind}|${item}|${outcome.error.fact.target.item}`
      const count = (this.mistakesByKey.get(key) ?? 0) + 1
      this.mistakesByKey.set(key, count)
      if (count >= 2) return this.speak(this.decide('repeat_mistake', bench, item, { level: 2, item }), now)
      if (this.errors >= 3) {
        this.errors = 0
        this.stuckCount++
        return this.speak(this.decide('stuck_errors', bench, item, { level: 1, stepsButton: this.stuckCount >= 2 }), now)
      }
      if (!this.hadMistake) {
        this.hadMistake = true
        return this.speak(this.decide('first_mistake', bench, item, { item }), now)
      }
      return null
    }

    if (outcome.fixed) {
      this.fixedStreak++
      if (problems === 0 && this.peakProblems >= 2) {
        this.peakProblems = 0
        return this.speak(this.decide('milestone', bench, null, { cheer: 'clean' }), now)
      }
      if (this.fixedStreak >= 3) {
        this.fixedStreak = 0
        return this.speak(this.decide('fixed_streak', bench, null, {}), now)
      }
    }

    const total = Math.max(this.stepCount, ...this.model.goal.map((g) => g.step))
    const ticked = tickedSteps(this.model, outcome.bench, this.stepCount).size
    if (!this.halfwayCheered && total >= 4 && ticked * 2 >= total && ticked < total && problems === 0) {
      this.halfwayCheered = true
      return this.speak(this.decide('milestone', bench, null, { cheer: 'half' }), now)
    }
    return null
  }

  tick(bench: LabFact[], now: number): LabDecision | null {
    const level = this.idleDue(now)
    if (level === null) return null
    const decision = this.speak(this.decide('idle', bench, null, { level }), now)
    if (decision) this.idleSpoken()
    return decision
  }

  ask(bench: LabFact[], focusItem: string | null, now: number): LabDecision {
    this.activity(now)
    const decision = this.decide('asked', bench, focusItem, {})
    this.note(decision.rule, now)
    this.hint(decision)
    return decision
  }

  /** The goal row to hint at: about the focus item if one is missing, else the first missing one in step order. */
  pickRow(bench: LabFact[], focusItem: string | null): number | null {
    const missing = this.model.goal
      .map((row, i) => ({ row, i }))
      .filter(({ row }) => !rowDone(this.model, bench, row))
      .sort((a, b) => a.row.step - b.row.step || a.i - b.i)
    if (missing.length === 0) return null
    const byFocus = focusItem
      ? (missing.find(({ row }) => row.subject === focusItem) ?? missing.find(({ row }) => row.target === focusItem))
      : undefined
    return (byFocus ?? missing[0])?.i ?? null
  }

  private decide(rule: CoachRule, bench: LabFact[], focusItem: string | null, extra: Extra): LabDecision {
    const kind = RULE_KIND[rule]
    const wrong = filledContainers(bench).find((c) => isWrong(this.model, bench, c)) ?? null
    const fix = kind === 'guide' && rule !== 'first_mistake' ? wrong : null
    const row = kind === 'guide' && !fix && rule !== 'first_mistake' ? this.pickRow(bench, focusItem) : null
    let level: HintLevel = extra.level ?? 1
    if (rule === 'asked' && row !== null) level = Math.min(3, (this.hints.get(row) ?? 0) + 1) as HintLevel
    const goal = row === null ? null : (this.model.goal[row] ?? null)
    return {
      rule,
      kind,
      level,
      row,
      fix,
      item: extra.item ?? null,
      focusKey: fix ? refKey(fix) : goal && level >= 2 ? this.focusOf(bench, goal) : null,
      stepsButton: extra.stepsButton ?? false,
      cheer: extra.cheer ?? null,
    }
  }

  /** The bench key Pin points at for a row: the container for an add or a stir, if one is on the bench. */
  private focusOf(bench: LabFact[], goal: LabGoal): string | null {
    if (goal.action === 'place' || !goal.target) return null
    const container = filledContainers(bench).find((c) => c.item === goal.target)
    if (container) return refKey(container)
    const placed = bench.find((f) => f.action === 'place' && f.subject.item === goal.target)
    return placed?.action === 'place' ? refKey(placed.subject) : null
  }

  private speak(decision: LabDecision, now: number): LabDecision | null {
    if (decision.kind === 'guide' && decision.row === null && !decision.fix && decision.rule !== 'first_mistake') return null
    if (!this.allow(decision.rule, decision.kind, now)) return null
    this.hint(decision)
    return decision
  }

  private hint(decision: LabDecision) {
    if (decision.row === null || decision.kind !== 'guide' || decision.rule === 'first_mistake') return
    this.hints.set(decision.row, Math.max(this.hints.get(decision.row) ?? 0, decision.level) as HintLevel)
  }
}
