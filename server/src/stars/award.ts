// The Summer Stars rules (docs/specs/achievements.md, "Stars"). Pure: the db layer feeds in the row before the
// save and inserts what comes out, with `on conflict do nothing` as the guard against double awards.
// client/src/components/stars/starRules.ts mirrors STAR_VALUES; starRules.contract.test.ts checks they agree.

export type StarContentKind = 'case' | 'experiment' | 'ai_lesson'
export type StarAwardKey = 'first' | 'clean' | 'faster-1' | 'faster-2' | 'faster-3' | 'recall-1' | 'recall-2' | 'recall-3'

export const STAR_VALUES = {
  /** A lab's or an AI lesson's first finish. */
  firstExperiment: 100,
  firstCase: 150,
  clean: 50,
  faster: 25,
  /** How many `faster` awards one lab or case can give. */
  fasterTimes: 3,
  /** A replay earns `faster` when its time is at most this share of the previous best. */
  fasterShare: 0.9,
  /** A "Remember it?" round with every answer right (docs/specs/lab-learning-loop.md, BR-3). */
  recall: 10,
} as const

export type AwardInput = {
  kind: StarContentKind
  /** `finished_at` was null before this save. */
  firstFinish: boolean
  /** The finished attempt's mistakes. */
  mistakes: number
  /** The finished attempt's active seconds. */
  seconds: number
  /** `best_seconds` before this attempt's update. */
  previousBest: number | null
  /** The `faster-n` awards already given for this content. */
  fasterCount: number
}

export type ProposedAward = { award: StarAwardKey; stars: number }

/** The awards a finished attempt may earn. `clean` may already exist: the insert then adds nothing. */
export function awardsFor(input: AwardInput): ProposedAward[] {
  const awards: ProposedAward[] = []
  if (input.firstFinish) {
    awards.push({ award: 'first', stars: input.kind === 'case' ? STAR_VALUES.firstCase : STAR_VALUES.firstExperiment })
  }
  if (input.mistakes === 0) awards.push({ award: 'clean', stars: STAR_VALUES.clean })
  if (
    input.previousBest !== null &&
    input.seconds <= Math.floor(input.previousBest * STAR_VALUES.fasterShare) &&
    input.fasterCount < STAR_VALUES.fasterTimes
  ) {
    awards.push({ award: `faster-${input.fasterCount + 1}` as StarAwardKey, stars: STAR_VALUES.faster })
  }
  return awards
}

/** The level a total reaches: the highest one whose threshold it meets, 1 when none is known. */
export function levelFor(total: number, levels: readonly { level: number; minStars: number }[]): number {
  let level = 1
  for (const l of levels) if (total >= l.minStars && l.level > level) level = l.level
  return level
}
