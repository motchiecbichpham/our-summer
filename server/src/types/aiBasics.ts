// AI Basics (docs/specs/ai-basics.md, "API contracts"). Mirrored in client/src/api/types.ts.
import { type LearningOption, type PredictionView, type RecallQuestion, type RecallView } from './learning.js'
import { type ProgressStatus } from './practice.js'

export const AI_MODES = ['sort', 'train', 'sequence', 'pixels', 'next-word'] as const
export type AiMode = (typeof AI_MODES)[number]

// --- Activities (the rules each mode runs on; text already in the request's language) ---

export type AiBin = { id: string; label: string }
/** A Sort card: `bin` is the right bin, `why` the line shown when it lands in a wrong one. */
export type AiCard = { id: string; emoji: string; label: string; bin: string; why: string }
export type AiSortActivity = { mode: 'sort'; bins: AiBin[]; cards: AiCard[] }

export type AiClass = { id: string; emoji: string; label: string }
/** A Train example or test item: what it is (`answer`, a class id) and the features the machine compares. */
export type AiSample = { id: string; emoji: string; label: string; answer: string; features: number[] }
export type AiTrainActivity = {
  mode: 'train'
  classes: AiClass[]
  examples: AiSample[]
  tests: AiSample[]
  /** The examples already in the training set when the lesson starts. */
  start: string[]
  /** Right labels out of the test set that finish the lesson. */
  target: number
}

/** A Sequence step: it fails (with `fail`) when a step it `needs` has not run before it. */
export type AiStep = { id: string; label: string; needs: string[]; fail: string }
export type AiSequenceActivity = {
  mode: 'sequence'
  steps: AiStep[]
  /** The steps a run must play for the robot to reach the goal. */
  goal: string[]
  /** What the robot says when a run plays every goal step but stops short ("The sandwich isn't finished"). */
  unfinished: string
  success: string
}

export type AiPixelsActivity = {
  mode: 'pixels'
  width: number
  height: number
  /** The picture to paint, row by row, as `0` and `1`. */
  target: string
}

export type AiWord = { id: string; text: string }
export type AiNextWord = { word: string; percent: number }
/** The machine's table: after `word`, its 3 likeliest next words, most likely first. */
export type AiWordRow = { word: string; next: AiNextWord[] }
/** `likely`: pick any of the 3; `unlikely`: always pick the least likely one. */
export type AiSentence = { id: string; kind: 'likely' | 'unlikely'; start: string; length: number }
export type AiNextWordActivity = { mode: 'next-word'; words: AiWord[]; table: AiWordRow[]; sentences: AiSentence[] }

export type AiActivity = AiSortActivity | AiTrainActivity | AiSequenceActivity | AiPixelsActivity | AiNextWordActivity

// --- States (what the student did; saved as is) ---

export type AiPlacement = { card: string; bin: string }
export type AiSortState = { mode: 'sort'; placed: AiPlacement[] }
/** `tests`: the training set at each press of "Test it", oldest first. */
export type AiTrainState = { mode: 'train'; training: string[]; tests: string[][] }
/** `runs`: the program at each press of "Run", oldest first. */
export type AiSequenceState = { mode: 'sequence'; program: string[]; runs: string[][] }
/** `checks`: the grid at each press of "Check", oldest first. */
export type AiPixelsState = { mode: 'pixels'; grid: string; checks: string[] }
export type AiSentenceState = { sentence: string; words: string[] }
export type AiNextWordState = { mode: 'next-word'; sentences: AiSentenceState[] }

export type AiState = AiSortState | AiTrainState | AiSequenceState | AiPixelsState | AiNextWordState

// --- Lessons ---

export type AiLessonStatus = ProgressStatus | 'not_started'

export type AiLessonSummary = {
  slug: string
  number: number
  title: string
  summary: string
  mode: AiMode
  minutes: number
  hasActivity: boolean
  /** null for a signed-out visitor. */
  status: AiLessonStatus | null
  recallDue: boolean
}

export type AiLessonList = { data: AiLessonSummary[] }

export type AiLessonDetail = {
  slug: string
  number: number
  total: number
  title: string
  summary: string
  hook: string
  bigIdea: string
  mode: AiMode
  minutes: number
  hasActivity: boolean
  status: AiLessonStatus | null
  prediction: PredictionView | null
  recall: RecallView | null
  /** Pin's recap in the requested language, or null. */
  recap: AiRecap | null
  /** The recall questions with their answers, for "Watch again": only when the lesson is finished, no round is due and a recap exists. */
  replay: AiReplayQuestion[] | null
  next: { slug: string; title: string } | null
}

// --- Pin's recap (docs/specs/ai-lesson-recap.md) ---

export const AI_RECAP_POSES = ['talk', 'nod', 'point', 'think'] as const
export type AiRecapPose = (typeof AI_RECAP_POSES)[number]

/** From `at` seconds, Pin takes `pose` until the next cue. */
export type AiRecapCue = { at: number; pose: AiRecapPose }

/** A lesson's recap in one language (null in `AiLessonDetail` when that language has no narration audio). */
export type AiRecap = {
  durationSeconds: number
  /** The 2 stop times in seconds, increasing: stop N asks recall question N. */
  stops: number[]
  cues: AiRecapCue[]
  /** WebVTT, timed to the narration. */
  captionsUrl: string
  audioUrl: string
  /** The whole narration, from the same text as the captions. */
  transcript: string
  voice: 'ai'
}

/** A recall question with its answer: only for a replay on a finished lesson with no round due (FR-6). */
export type AiReplayQuestion = RecallQuestion & { correctOptionId: string; why: string }

/** The result of one recall answer, the same on the server and in a replay. */
export type RecallMark = { questionId: string; correct: boolean; correctOptionId: string; why: string }

export type AiPredictionResult = {
  myGuess: { optionId: string; correct: boolean }
  correctOptionId: string
  why: string
}

// --- The activity session ---

export type AiProgress = {
  status: ProgressStatus
  attempt: number
  state: AiState | null
  stateVersion: number
  activeSeconds: number
  mistakes: number
  bestSeconds: number | null
  attemptFinishedAt: string | null
}

export type AiWhatIfView = {
  id: string
  label: string
  question: string
  options: LearningOption[]
  /** The changed run the student watches (null: a question to think about, with no run). */
  state: AiState | null
  done: boolean
  myGuess: string | null
}

export type AiSessionLearning = {
  prediction: {
    question: string
    options: LearningOption[]
    myGuess: { optionId: string; correct: boolean } | null
  } | null
  whatIfs: AiWhatIfView[]
}

export type AiSession = {
  lesson: { slug: string; number: number; title: string; hook: string; summary: string; minutes: number }
  activity: AiActivity
  progress: AiProgress
  learning: AiSessionLearning
}
