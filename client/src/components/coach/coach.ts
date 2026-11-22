// Pin's brain: watches the mission and decides when to speak, about what, and how much to say.
// Pure logic (no React, no three.js), driven by events and an injected clock.
// See docs/specs/practice-coach.md, "What the coach watches" and "When the coach speaks".
import { RULE_KIND, type CoachKind, type CoachRule, type Fact, type FactAction, type HintLevel } from '../../api/types'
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
  /** Between two messages, except `asked` */
  gapMs: 20_000,
  /** Before a `hover_wrong`, after another message */
  hoverGapMs: 8_000,
  /** Same rule again */
  ruleGapMs: 120_000,
  /** Unasked messages per attempt */
  maxUnasked: 12,
  maxCheers: 3,
  /** Pointer resting on a wrong spot */
  hoverDwellMs: 1_200,
  idleMs: 90_000,
  circleWindowMs: 120_000,
} as const

/** On; hidden (collapsed, speaks only when asked); off (never). */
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

/** What Pin decided to say. */
export type Decision = {
  rule: CoachRule
  kind: CoachKind
  level: HintLevel
  /** The goal fact the hint is about */
  goalIndex: number | null
  /** The part the message is about */
  device: string | null
  /** For warnings: the wrong fact made, or about to be made */
  tried: Fact | null
  /** The part or anchor to point at and glow: "gas-sensor#1" or "gas-sensor#1@port" */
  focusKey: string | null
  /** The second `stuck_errors`: point to the Guide button instead (a template, no model call) */
  guideButton: boolean
  /** Which cheer, for its template */
  cheer: 'half' | 'clean' | null
}

/** The wrong fact an intent would make right now, or null if it would be fine, refused or ignored. */
export function predictError(model: SimModel, board: Fact[], intent: Intent | null): Fact | null {
  if (!intent) return null
  const outcome = applyIntent(model, board, intent)
  if (outcome.kind !== 'applied' || !outcome.mistake) return null
  return outcome.added.find((f) => isError(model, f)) ?? null
}

const subjectKey = (f: Fact) => partKey(f.subject)

export class CoachBrain {
  private readonly model: SimModel
  mode: CoachMode = 'on'
  /** A drag, a cable or a hold is going on */
  private gesture = false
  private lastSpokeAt: number | null = null
  private lastByRule = new Map<CoachRule, number>()
  private unasked = 0
  private cheers = 0
  private hadMistake = false
  private halfwayCheered = false
  private mistakesByKey = new Map<string, number>()
  private madeWrong = new Set<string>()
  private fixedStreak = 0
  private peakErrors = 0
  private warnStreak: { key: string; count: number } | null = null
  private undone: { key: string; at: number }[] = []
  private hints = new Map<number, HintLevel>()
  private hoverWarned = new Set<string>()
  private aim: { wrong: Fact | null; part: string; since: number } | null = null
  private lastActivityAt: number
  private idleStage = 0
  private stuckCount = 0

  constructor(model: SimModel, now: number) {
    this.model = model
    this.lastActivityAt = now
  }

  // ---------- Events ----------

  /** Anything the student does on the board, the tray, a menu or a tooltip: they are not idle. */
  activity(now: number) {
    this.lastActivityAt = now
    this.idleStage = 0
  }

  /** The result of an action (applied or refused). */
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
    const errors = errorFacts(board, this.model.start, this.model.goal)
    this.peakErrors = Math.max(this.peakErrors, errors.length)

    // Going in circles: the student keeps taking off something they put on.
    for (const f of outcome.removed) this.undone.push({ key: factKey(f), at: now })
    this.undone = this.undone.filter((u) => now - u.at <= QUIET.circleWindowMs)

    if (outcome.mistake) {
      this.fixedStreak = 0
      const wrong = outcome.added.find((f) => isError(this.model, f)) ?? null
      if (wrong) {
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
      }
      if (errors.length >= 3) {
        this.stuckCount++
        const red = errors[0] as Fact
        return this.speak(
          this.decide('stuck_errors', board, red.subject.device, {
            level: 1,
            focusKey: subjectKey(red),
            guideButton: this.stuckCount >= 2,
          }),
          now,
        )
      }
      if (!this.hadMistake) {
        this.hadMistake = true
        return this.speak(this.decide('first_mistake', board, wrong?.subject.device ?? null, { level: 1 }), now)
      }
      return null
    }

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

  /**
   * A drag or cable is going on (`part` is its part or anchor key), or it stopped (null).
   * `wrong` is the wrong fact a drop on the spot under the pointer would make.
   */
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

  /** A hold, a menu "pick a target", or another gesture without a hover. */
  setGesture(on: boolean) {
    this.gesture = on
    if (!on) this.aim = null
  }

  /** Called about once a second while the mission timer counts. */
  tick(board: Fact[], now: number): Decision | null {
    const aim = this.aim
    if (aim?.wrong && now - aim.since >= QUIET.hoverDwellMs) {
      const part = partKey(aim.wrong.subject)
      const errors = errorFacts(board, this.model.start, this.model.goal).length
      // Never on a first try at a spot: hovering must not become a way to find the right one.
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
    if (this.gesture) return null
    const idle = now - this.lastActivityAt
    if (this.idleStage < 2 && idle >= QUIET.idleMs * (this.idleStage + 1)) {
      const level = (this.idleStage + 1) as HintLevel
      const decision = this.speak(this.decide('idle', board, null, { level }), now)
      // A dropped idle hint (too soon after another message) is tried again on the next tick.
      if (decision) this.idleStage++
      return decision
    }
    return null
  }

  /** **Help me**: always speaks, one level higher each time for the same step. */
  ask(board: Fact[], focusDevice: string | null, now: number): Decision {
    this.activity(now)
    const decision = this.decide('asked', board, focusDevice, { level: 0 as HintLevel })
    this.record(decision, now)
    return decision
  }

  // ---------- Deciding ----------

  /** The goal step a hint is about: the focus part's, else the first missing step whose part is on the board, else the first. */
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

  /** The quiet rules: drops a decision when Pin spoke too recently, too often, or shouldn't speak now. */
  private speak(decision: Decision, now: number): Decision | null {
    if (this.mode !== 'on') return null
    const hover = decision.rule === 'hover_wrong'
    if (this.gesture && !hover) return null
    if (this.lastSpokeAt !== null && now - this.lastSpokeAt < (hover ? QUIET.hoverGapMs : QUIET.gapMs)) return null
    const sameRule = this.lastByRule.get(decision.rule)
    if (sameRule !== undefined && now - sameRule < QUIET.ruleGapMs) return null
    if (this.unasked >= QUIET.maxUnasked) return null
    if (decision.kind === 'cheer' && this.cheers >= QUIET.maxCheers) return null
    if (decision.kind === 'guide' && decision.goalIndex === null && decision.rule !== 'first_mistake') return null
    this.unasked++
    if (decision.kind === 'cheer') this.cheers++
    this.record(decision, now)
    return decision
  }

  private record(decision: Decision, now: number) {
    this.lastSpokeAt = now
    this.lastByRule.set(decision.rule, now)
    if (decision.goalIndex !== null && decision.kind === 'guide' && decision.rule !== 'first_mistake') {
      const before = this.hints.get(decision.goalIndex) ?? 0
      this.hints.set(decision.goalIndex, Math.max(before, decision.level) as HintLevel)
    }
  }
}
