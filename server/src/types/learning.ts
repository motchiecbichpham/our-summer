// The lab learning loop (docs/specs/lab-learning-loop.md, "API contracts"). Mirrored in client/src/api/types.ts.
import { type LabEffect } from './labPractice.js'
import { type StarResult } from './stars.js'

/** An answer option as the student sees it: never says whether it is right. */
export type LearningOption = { id: string; text: string }

export type LearningGuess = { optionId: string; correct: boolean }

/** The detail page's "What happens and why": the question, and the answer once guessed or finished. */
export type PredictionView = {
  question: string
  options: LearningOption[]
  myGuess: LearningGuess | null
  /** Only once the student has guessed or finished the lab. */
  correctOptionId: string | null
}

export type RecallQuestion = { id: string; text: string; options: LearningOption[] }

export type RecallRound = 1 | 2 | 3

/** A due "Remember it?" round. */
export type RecallView = { round: RecallRound; questions: RecallQuestion[] }

export type PredictionResult = { myGuess: LearningGuess; correctOptionId: string; phenomenon: string }

export type RecallAnswer = { questionId: string; optionId: string }

export type RecallResult = {
  results: { questionId: string; correct: boolean; correctOptionId: string; why: string }[]
  stars: StarResult | null
  nextDueAt: string | null
}

/** An item replaced by another shelf item in a What if's goal rows. */
export type WhatIfSwap = { from: string; to: string }

/** The container a What if's result is read from; `instance` null: the first one that holds something. */
export type WhatIfWatch = { item: string; instance: number | null }

/** The change a What if makes to the lab rules (`whatIfRules`). */
export type WhatIfChange = { remove: string[]; swap: WhatIfSwap[] }

export type WhatIfView = WhatIfChange & {
  id: string
  label: string
  question: string
  options: LearningOption[]
  watch: WhatIfWatch
  done: boolean
  myGuess: string | null
}

/** The learning parts of a lab session. */
export type LabLearning = {
  prediction: {
    question: string
    options: LearningOption[]
    myGuess: LearningGuess | null
    /** The lab attempt the guess was made in (null: on the detail page, or none). */
    guessedInAttempt: number | null
  } | null
  whatIfs: WhatIfView[]
}

export type WhatIfResult = { correct: boolean; correctOptionId: string; why: string }

/** What a What if's bench shows at the end: the leading reaction in the watched container, or `none`. */
export type WhatIfOutcome = { effect: LabEffect | 'none'; colourToken: string | null }
