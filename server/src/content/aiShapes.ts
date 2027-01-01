// AI Basics lessons as stored (docs/specs/ai-basics.md): English in the main fields, FR and VI in each object's
// `translations`, as everywhere else (docs/data-model/translations.md). `localizeActivity` gives the API's shapes.
import { localize } from '../db/localize.js'
import {
  type AiActivity,
  type AiMode,
  type AiNextWordActivity,
  type AiState,
} from '../types/aiBasics.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import {
  type LearningOptionObject,
  type LearningQuestionObject,
  type LearningRecallObject,
  type Translations,
} from './shapes.js'

export const AI_LESSON_FIELDS = ['title', 'summary', 'goal', 'task', 'hook', 'big_idea', 'mission'] as const
export const AI_LABEL_FIELDS = ['label'] as const
export const AI_BIN_FIELDS = ['label', 'means'] as const
export const AI_CARD_FIELDS = ['label', 'why'] as const
export const AI_STEP_FIELDS = ['label', 'fail'] as const
export const AI_SEQUENCE_FIELDS = ['unfinished', 'success'] as const
export const AI_WORD_FIELDS = ['text'] as const
export const AI_SCENE_FIELDS = ['text'] as const
export const AI_CHOICE_FIELDS = ['text', 'result'] as const
export const AI_PRACTICE_FIELDS = ['text', 'why'] as const
export const AI_OPTION_FIELDS = ['text', 'means'] as const
export const AI_QUESTION_FIELDS = ['question'] as const
export const AI_HINT_FIELDS = ['hint'] as const
export const AI_PREDICTION_FIELDS = ['question', 'why'] as const
export const AI_WHAT_IF_FIELDS = ['label', 'question', 'why'] as const

type Tr<F extends readonly string[]> = { translations?: Translations<F[number]> }

export type AiBinObject = { id: string; label: string; means: string } & Tr<typeof AI_BIN_FIELDS>
export type AiCardObject = { id: string; emoji: string; label: string; bin: string; why: string } & Tr<typeof AI_CARD_FIELDS>
export type AiClassObject = { id: string; emoji: string; label: string } & Tr<typeof AI_LABEL_FIELDS>
export type AiSampleObject = { id: string; emoji: string; label: string; answer: string; features: number[] } & Tr<
  typeof AI_LABEL_FIELDS
>
export type AiStepObject = { id: string; label: string; needs: string[]; fail: string } & Tr<typeof AI_STEP_FIELDS>
export type AiWordObject = { id: string; text: string } & Tr<typeof AI_WORD_FIELDS>

export type AiChoiceObject = { id: string; text: string; good: boolean; result: string } & Tr<typeof AI_CHOICE_FIELDS>
export type AiSceneObject = { id: string; text: string; choices: AiChoiceObject[] } & Tr<typeof AI_SCENE_FIELDS>

export type AiActivityObject =
  | { mode: 'sort'; bins: AiBinObject[]; cards: AiCardObject[] }
  | {
      mode: 'train'
      classes: AiClassObject[]
      examples: AiSampleObject[]
      tests: AiSampleObject[]
      start: string[]
      target: number
    }
  | ({
      mode: 'sequence'
      steps: AiStepObject[]
      goal: string[]
      unfinished: string
      success: string
    } & Tr<typeof AI_SEQUENCE_FIELDS>)
  | (Omit<AiNextWordActivity, 'words'> & { words: AiWordObject[] })
  | { mode: 'story'; scenes: AiSceneObject[] }

export type AiPredictionObject = Omit<LearningQuestionObject, 'translations'> & {
  why: string
  translations?: Translations<(typeof AI_PREDICTION_FIELDS)[number]>
}
export type AiWhatIfObject = {
  id: string
  label: string
  question: string
  why: string
  options: LearningOptionObject[]
  /** The changed run the student watches; null for a question with no run. */
  state: AiState | null
  translations?: Translations<(typeof AI_WHAT_IF_FIELDS)[number]>
}
export type AiLearningObject = {
  /** null in Primary: a worked example comes first instead of a guess. */
  prediction: AiPredictionObject | null
  what_ifs: AiWhatIfObject[]
  recall: LearningRecallObject[]
}

/** One practice question: `answer` is an option id; the first questions have a `hint`. */
export type AiPracticeItemObject = {
  id: string
  answer: string
  text: string
  why: string
  hint: string | null
  translations?: Translations<'text' | 'why' | 'hint'>
}
export type AiPracticeOptionObject = { id: string; text: string; means: string } & Tr<typeof AI_OPTION_FIELDS>
/** The practice after the lesson: the same `question` about every item, answered from the same options. */
export type AiPracticeObject = { question: string; options: AiPracticeOptionObject[]; items: AiPracticeItemObject[] } & Tr<
  typeof AI_QUESTION_FIELDS
>

/** An `ai_lesson` row's content, as the validator checks it. */
export type AiLessonObject = {
  slug: string
  level: AgeGroup
  unit: number
  number: number
  title: string
  summary: string
  goal: string
  task: string
  hook: string
  big_idea: string
  worked_example: string | null
  mission: string
  mode: AiMode
  minutes: number
  activity: AiActivityObject | null
  learning: AiLearningObject
  practice: AiPracticeObject
  translations: Translations<(typeof AI_LESSON_FIELDS)[number] | 'worked_example'>
}

/** The activity in `lang`, falling back to English field by field. */
export function localizeActivity(activity: AiActivityObject, lang: ContentLang): AiActivity {
  switch (activity.mode) {
    case 'sort':
      return {
        mode: 'sort',
        bins: activity.bins.map((b) => localize(b, lang, AI_BIN_FIELDS)),
        cards: activity.cards.map((c) => localize(c, lang, AI_CARD_FIELDS)),
      }
    case 'train':
      return {
        ...activity,
        classes: activity.classes.map((c) => localize(c, lang, AI_LABEL_FIELDS)),
        examples: activity.examples.map((e) => localize(e, lang, AI_LABEL_FIELDS)),
        tests: activity.tests.map((e) => localize(e, lang, AI_LABEL_FIELDS)),
      }
    case 'sequence':
      return {
        ...localize(activity, lang, AI_SEQUENCE_FIELDS),
        steps: activity.steps.map((s) => localize(s, lang, AI_STEP_FIELDS)),
      }
    case 'next-word':
      return { ...activity, words: activity.words.map((w) => localize(w, lang, AI_WORD_FIELDS)) }
    case 'story':
      return {
        mode: 'story',
        scenes: activity.scenes.map((s) => ({
          ...localize(s, lang, AI_SCENE_FIELDS),
          choices: s.choices.map((c) => localize(c, lang, AI_CHOICE_FIELDS)),
        })),
      }
  }
}
