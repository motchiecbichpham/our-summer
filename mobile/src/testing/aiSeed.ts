// The AI Basics lessons as the API returns them in English, read at test time from the real seed
// (server/db/seeds/042_ai-basics.sql): no hand-written lesson data. The seed holds every lesson in one
// `$json$[...]$json$` array; this drops the FR/VI `translations` and the answer flags the API never sends.
import fs from 'node:fs'
import path from 'node:path'

import {
  type AiActivity,
  type AiLessonDetail,
  type AiLessonSummary,
  type AiProgress,
  type AiSession,
  type AiState,
  type LearningOption,
} from '../shared'

const SEED = path.resolve(__dirname, '../../../server/db/seeds/042_ai-basics.sql')

type SeedOption = LearningOption & { correct: boolean }
type SeedQuestion = { id: string; question: string; why: string; options: SeedOption[] }
type SeedWhatIf = SeedQuestion & { label: string; state: AiState | null }
type SeedLesson = {
  slug: string
  number: number
  title: string
  summary: string
  hook: string
  big_idea: string
  mode: AiLessonSummary['mode']
  minutes: number
  activity: AiActivity
  learning: { prediction: SeedQuestion; what_ifs: SeedWhatIf[]; recall: SeedQuestion[] }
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

/** Every seeded lesson, in lesson order. */
export function seedLessons(): SeedLesson[] {
  if (cache) return cache
  const sql = fs.readFileSync(SEED, 'utf8')
  const json = /\$json\$(\[.*\])\$json\$/s.exec(sql)?.[1]
  if (!json) throw new Error(`No $json$ lesson array in ${SEED}`)
  cache = english(JSON.parse(json) as SeedLesson[]).sort((a, b) => a.number - b.number)
  return cache
}

export function seedLesson(slug: string): SeedLesson {
  const lesson = seedLessons().find((l) => l.slug === slug)
  if (!lesson) throw new Error(`No seeded AI lesson ${slug}`)
  return lesson
}

const options = (list: SeedOption[]): LearningOption[] => list.map(({ id, text }) => ({ id, text }))

/** The right option of a seeded question. */
export const correctOptionOf = (question: SeedQuestion): string => question.options.find((o) => o.correct)?.id ?? ''

export const aiActivity = (slug: string): AiActivity => seedLesson(slug).activity

export function aiSummary(slug: string, changes: Partial<AiLessonSummary> = {}): AiLessonSummary {
  const l = seedLesson(slug)
  return {
    slug: l.slug,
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
  const next = seedLessons().find((x) => x.number === l.number + 1)
  return {
    slug: l.slug,
    number: l.number,
    total: seedLessons().length,
    title: l.title,
    summary: l.summary,
    hook: l.hook,
    bigIdea: l.big_idea,
    mode: l.mode,
    minutes: l.minutes,
    hasActivity: true,
    status: 'not_started',
    prediction: { question: l.learning.prediction.question, options: options(l.learning.prediction.options), myGuess: null, correctOptionId: null },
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
  return {
    lesson: { slug: l.slug, number: l.number, title: l.title, hook: l.hook, summary: l.summary, minutes: l.minutes },
    activity: l.activity,
    progress: aiProgress(progress),
    learning: {
      prediction: { question: l.learning.prediction.question, options: options(l.learning.prediction.options), myGuess: null },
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
