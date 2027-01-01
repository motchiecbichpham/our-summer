// The AI Basics lessons as the API returns them in English, read at test time from the real seeds
// (server/db/seeds/044 to 046): no hand-written lesson data. Each seed holds a level's lessons in one
// `$json$[...]$json$` array; this drops the FR/VI `translations` and the answer flags the API never sends.
import fs from 'node:fs'
import path from 'node:path'

import {
  type AgeGroup,
  type AiActivity,
  type AiLessonDetail,
  type AiLessonSummary,
  type AiPracticeItem,
  type AiPracticeOption,
  type AiProgress,
  type AiSession,
  type AiState,
  type LearningOption,
} from '../shared'

const SEEDS = ['044_ai-primary.sql', '045_ai-secondary.sql', '046_ai-high-school.sql'].map((file) => path.resolve(__dirname, '../../../server/db/seeds', file))

type SeedOption = LearningOption & { correct: boolean }
type SeedQuestion = { id: string; question: string; why: string; options: SeedOption[] }
type SeedWhatIf = SeedQuestion & { label: string; state: AiState | null }
type SeedItem = { id: string; text: string; hint: string | null; answer: string; why: string }
type SeedLesson = {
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
  mode: AiLessonSummary['mode']
  minutes: number
  activity: AiActivity
  practice: { question: string; options: AiPracticeOption[]; items: SeedItem[] }
  learning: { prediction: SeedQuestion | null; what_ifs: SeedWhatIf[]; recall: SeedQuestion[] }
}

/** A copy of `value` without any `translations` key, at any depth (the English text stays). */
function english<T>(value: T): T {
  if (Array.isArray(value)) return value.map(english) as T
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([key]) => key !== 'translations')
    return Object.fromEntries(entries.map(([key, v]) => [key, english(v)])) as T
  }
  return value
}

let cache: SeedLesson[] | null = null

const lessonsIn = (seed: string): SeedLesson[] => {
  const json = /\$json\$(\[.*\])\$json\$/s.exec(fs.readFileSync(seed, 'utf8'))?.[1]
  if (!json) throw new Error(`No $json$ lesson array in ${seed}`)
  return english(JSON.parse(json) as SeedLesson[]).sort((a, b) => a.number - b.number)
}

/** Every seeded lesson, by level and in lesson order. */
export function seedLessons(): SeedLesson[] {
  cache ??= SEEDS.flatMap(lessonsIn)
  return cache
}

export const seedLevel = (level: AgeGroup): SeedLesson[] => seedLessons().filter((l) => l.level === level)

export function seedLesson(slug: string): SeedLesson {
  const lesson = seedLessons().find((l) => l.slug === slug)
  if (!lesson) throw new Error(`No seeded AI lesson ${slug}`)
  return lesson
}

const options = (list: SeedOption[]): LearningOption[] => list.map(({ id, text }) => ({ id, text }))

/** The right option of a seeded question. */
export const correctOptionOf = (question: SeedQuestion): string => question.options.find((o) => o.correct)?.id ?? ''

/** The guess of a lesson that has one (Secondary and High school). */
export function seedPrediction(slug: string): SeedQuestion {
  const { prediction } = seedLesson(slug).learning
  if (!prediction) throw new Error(`No guess in ${slug}`)
  return prediction
}

/** The lesson's practice questions as the API sends them: without the answers. */
export const aiPracticeItems = (slug: string): AiPracticeItem[] => {
  const { title, practice } = seedLesson(slug)
  return practice.items.map(({ id, text, hint }) => ({ lesson: { slug, title }, id, question: practice.question, text, hint, options: practice.options, lastCorrect: null }))
}

export const aiActivity = (slug: string): AiActivity => seedLesson(slug).activity

export function aiSummary(slug: string, changes: Partial<AiLessonSummary> = {}): AiLessonSummary {
  const l = seedLesson(slug)
  return {
    slug: l.slug,
    level: l.level,
    unit: l.unit,
    number: l.number,
    title: l.title,
    summary: l.summary,
    mode: l.mode,
    minutes: l.minutes,
    hasActivity: true,
    status: 'not_started',
    recallDue: false,
    ...changes,
  }
}

export function aiDetail(slug: string, changes: Partial<AiLessonDetail> = {}): AiLessonDetail {
  const l = seedLesson(slug)
  const { prediction } = l.learning
  const next = seedLevel(l.level).find((x) => x.number === l.number + 1)
  return {
    slug: l.slug,
    level: l.level,
    unit: l.unit,
    number: l.number,
    total: seedLevel(l.level).length,
    title: l.title,
    summary: l.summary,
    goal: l.goal,
    task: l.task,
    hook: l.hook,
    bigIdea: l.big_idea,
    workedExample: l.worked_example,
    mission: l.mission,
    mode: l.mode,
    minutes: l.minutes,
    hasActivity: true,
    status: 'not_started',
    prediction: prediction && { question: prediction.question, options: options(prediction.options), myGuess: null, correctOptionId: null },
    recall: null,
    next: next ? { slug: next.slug, title: next.title } : null,
    ...changes,
  }
}

/** Round `round` of the lesson's "Remember it?" (the same 2 questions every round). */
export function aiRecall(slug: string, round: 1 | 2 | 3 = 1): AiLessonDetail['recall'] {
  return { round, questions: seedLesson(slug).learning.recall.map((q) => ({ id: q.id, text: q.question, options: options(q.options) })) }
}

export function aiProgress(changes: Partial<AiProgress> = {}): AiProgress {
  return {
    status: 'in_progress',
    attempt: 1,
    state: null,
    stateVersion: 0,
    activeSeconds: 0,
    mistakes: 0,
    bestSeconds: null,
    attemptFinishedAt: null,
    ...changes,
  }
}

export function aiSession(slug: string, progress: Partial<AiProgress> = {}): AiSession {
  const l = seedLesson(slug)
  const { prediction } = l.learning
  return {
    lesson: { slug: l.slug, level: l.level, workedExample: l.worked_example, number: l.number, title: l.title, goal: l.goal, task: l.task, bigIdea: l.big_idea, hook: l.hook, summary: l.summary, minutes: l.minutes },
    activity: l.activity,
    progress: aiProgress(progress),
    learning: {
      prediction: prediction && { question: prediction.question, options: options(prediction.options), myGuess: null },
      whatIfs: l.learning.what_ifs.map((w) => ({
        id: w.id,
        label: w.label,
        question: w.question,
        options: options(w.options),
        state: w.state,
        done: false,
        myGuess: null,
      })),
    },
  }
}
