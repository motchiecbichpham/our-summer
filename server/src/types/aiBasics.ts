// AI Basics (docs/specs/ai-basics.md, "API contracts"). Mirrored in client/src/api/types.ts.
import { type AgeGroup } from './caseStudy.js'
import { type LearningOption, type PredictionView, type RecallView } from './learning.js'
import { type ProgressStatus } from './practice.js'

export const AI_MODES = ['sort', 'train', 'sequence', 'next-word', 'story'] as const
export type AiMode = (typeof AI_MODES)[number]

// --- Activities (the rules each mode runs on; text already in the request's language) ---

/** `means`: what belongs in the bin, in a few words. */
export type AiBin = { id: string; label: string; means: string }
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

export type AiWord = { id: string; text: string }
export type AiNextWord = { word: string; percent: number }
/** The machine's table: after `word`, its 3 likeliest next words, most likely first. */
export type AiWordRow = { word: string; next: AiNextWord[] }
/** `likely`: pick any of the 3; `unlikely`: always pick the least likely one. */
export type AiSentence = { id: string; kind: 'likely' | 'unlikely'; start: string; length: number }
export type AiNextWordActivity = { mode: 'next-word'; words: AiWord[]; table: AiWordRow[]; sentences: AiSentence[] }

/** What a character can do in a scene, and what happens then. A `good` choice moves the story on. */
export type AiChoice = { id: string; text: string; good: boolean; result: string }
export type AiScene = { id: string; text: string; choices: AiChoice[] }
export type AiStoryActivity = { mode: 'story'; scenes: AiScene[] }

export type AiActivity = AiSortActivity | AiTrainActivity | AiSequenceActivity | AiNextWordActivity | AiStoryActivity

// --- States (what the student did; saved as is) ---

export type AiPlacement = { card: string; bin: string }
export type AiSortState = { mode: 'sort'; placed: AiPlacement[] }
/** `tests`: the training set at each press of "Test it", oldest first. */
export type AiTrainState = { mode: 'train'; training: string[]; tests: string[][] }
/** `runs`: the program at each press of "Run", oldest first. */
export type AiSequenceState = { mode: 'sequence'; program: string[]; runs: string[][] }
export type AiSentenceState = { sentence: string; words: string[] }
export type AiNextWordState = { mode: 'next-word'; sentences: AiSentenceState[] }
export type AiPick = { scene: string; choice: string }
/** `picks`: every choice made, oldest first; a scene is over at its first good one. */
export type AiStoryState = { mode: 'story'; picks: AiPick[] }

export type AiState = AiSortState | AiTrainState | AiSequenceState | AiNextWordState | AiStoryState

// --- Lessons ---

export type AiLessonStatus = ProgressStatus | 'not_started'

export type AiLessonSummary = {
  slug: string
  level: AgeGroup
  /** The curriculum unit, 1 to 8: the same units come back at every level. */
  unit: number
  /** The lesson's place in its level, from 1. */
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
  level: AgeGroup
  unit: number
  number: number
  /** Lessons in this level. */
  total: number
  title: string
  summary: string
  /** What the student learns. */
  goal: string
  /** What to do in the activity, and when it is done. */
  task: string
  hook: string
  bigIdea: string
  /** An example solved step by step, shown before the activity (Primary only). */
  workedExample: string | null
  /** Something to do away from the app. */
  mission: string
  mode: AiMode
  minutes: number
  hasActivity: boolean
  status: AiLessonStatus | null
  prediction: PredictionView | null
  recall: RecallView | null
  next: { slug: string; title: string } | null
}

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
  lesson: {
    slug: string
    level: AgeGroup
    number: number
    title: string
    goal: string
    task: string
    hook: string
    summary: string
    bigIdea: string
    minutes: number
    workedExample: string | null
  }
  activity: AiActivity
  progress: AiProgress
  learning: AiSessionLearning
}

// --- Practice after the lesson ---

/** `means`: when this answer is the right one. */
export type AiPracticeOption = LearningOption & { means: string }

export type AiPracticeItem = {
  /** The lesson the question comes from. */
  lesson: { slug: string; title: string }
  id: string
  /** What is asked about `text`. */
  question: string
  text: string
  /** Help for the first questions; null once the student works alone. */
  hint: string | null
  options: AiPracticeOption[]
  /** null: never answered. */
  lastCorrect: boolean | null
}

/** A lesson's practice, or a level's mix of finished lessons. Never says which option is right. */
export type AiPracticeSet = {
  /** What to remember at the end; null for a mix. */
  bigIdea: string | null
  items: AiPracticeItem[]
}

export type AiPracticeResult = { correct: boolean; correctOptionId: string; why: string }
