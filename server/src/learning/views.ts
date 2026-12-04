// What the student sees of an experiment's learning content (docs/specs/lab-learning-loop.md). Pure, so the rule
// "no right answer before the student has answered" (FR-8) lives in one place and is unit-tested.
import {
  type ExperimentLearning,
  LEARNING_OPTION_FIELDS,
  LEARNING_QUESTION_FIELDS,
  LEARNING_RECALL_FIELDS,
  LEARNING_WHAT_IF_FIELDS,
  type LearningOptionObject,
} from '../content/shapes.js'
import { localize } from '../db/localize.js'
import { type AiReplayQuestion } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'
import {
  type LabLearning,
  type LearningGuess,
  type LearningOption,
  type PredictionView,
  type RecallRound,
  type RecallView,
} from '../types/learning.js'

/** A student's `experiment_learning` row, as the views need it. */
export type LearningState = {
  guessOption: string | null
  guessCorrect: boolean | null
  guessAttempt: number | null
  whatIfs: Record<string, { guess: string; done_at: string }>
}

export const NO_STATE: LearningState = { guessOption: null, guessCorrect: null, guessAttempt: null, whatIfs: {} }

export const optionsFor = (options: LearningOptionObject[], lang: ContentLang): LearningOption[] =>
  options.map((o) => ({ id: o.id, text: localize(o, lang, LEARNING_OPTION_FIELDS).text }))

export const correctOption = (options: LearningOptionObject[]): LearningOptionObject | undefined =>
  options.find((o) => o.correct)

/** The saved guess, or null when it names an option that no longer exists (E-4). */
export function guessOf(learning: Pick<ExperimentLearning, 'prediction'>, state: LearningState): LearningGuess | null {
  const option = learning.prediction.options.find((o) => o.id === state.guessOption)
  return option ? { optionId: option.id, correct: option.correct } : null
}

export function predictionView(
  learning: Pick<ExperimentLearning, 'prediction'>,
  state: LearningState,
  finished: boolean,
  lang: ContentLang,
): PredictionView {
  const p = learning.prediction
  const myGuess = guessOf(learning, state)
  return {
    question: localize(p, lang, LEARNING_QUESTION_FIELDS).question,
    options: optionsFor(p.options, lang),
    myGuess,
    correctOptionId: myGuess || finished ? (correctOption(p.options)?.id ?? null) : null,
  }
}

export function recallView(learning: Pick<ExperimentLearning, 'recall'>, round: RecallRound, lang: ContentLang): RecallView {
  return {
    round,
    questions: learning.recall.map((q) => ({
      id: q.id,
      text: localize(q, lang, LEARNING_RECALL_FIELDS).question,
      options: optionsFor(q.options, lang),
    })),
  }
}

/** The recall questions with their answers and whys: only for a recap replay (docs/specs/ai-lesson-recap.md, FR-6). */
export function replayQuestions(learning: Pick<ExperimentLearning, 'recall'>, lang: ContentLang): AiReplayQuestion[] {
  return recallView(learning, 1, lang).questions.map((q, i) => {
    const object = learning.recall[i] as ExperimentLearning['recall'][number]
    return {
      ...q,
      correctOptionId: correctOption(object.options)?.id ?? '',
      why: localize(object, lang, LEARNING_RECALL_FIELDS).why,
    }
  })
}

export function labLearningView(learning: ExperimentLearning | null, state: LearningState, lang: ContentLang): LabLearning {
  if (!learning) return { prediction: null, whatIfs: [] }
  const myGuess = guessOf(learning, state)
  return {
    prediction: {
      question: localize(learning.prediction, lang, LEARNING_QUESTION_FIELDS).question,
      options: optionsFor(learning.prediction.options, lang),
      myGuess,
      guessedInAttempt: myGuess ? state.guessAttempt : null,
    },
    whatIfs: learning.what_ifs.map((w) => {
      const text = localize(w, lang, LEARNING_WHAT_IF_FIELDS)
      const saved = state.whatIfs[w.id]
      return {
        id: w.id,
        label: text.label,
        question: text.question,
        options: optionsFor(w.options, lang),
        remove: w.remove,
        swap: w.swap,
        watch: w.watch,
        done: !!saved,
        myGuess: saved && w.options.some((o) => o.id === saved.guess) ? saved.guess : null,
      }
    }),
  }
}
