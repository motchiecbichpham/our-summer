// The practice questions after an AI lesson, and a level's mix of finished lessons (docs/specs/ai-basics.md,
// "Practice"). Answers are checked here one at a time; the questions sent never say which option is right.
import { AI_OPTION_FIELDS, AI_QUESTION_FIELDS, type AiPracticeItemObject, type AiPracticeObject } from '../content/aiShapes.js'
import { clock } from '../practice/tick.js'
import { type AiPracticeItem, type AiPracticeResult, type AiPracticeSet } from '../types/aiBasics.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { localize } from './localize.js'
import { pool } from './pool.js'
import { translated } from './sql.js'

export const MIX_SIZE = 8
/** A mix needs questions from at least this many finished lessons. */
export const MIX_LESSONS_MIN = 2

type SetRow = { id: number; slug: string; title: string; big_idea: string; practice: AiPracticeObject; finished: boolean }
type Answer = { correct: boolean; at: number }
type Answers = ReadonlyMap<string, Answer>

const SET_COLUMNS = (lang: string) => `al.id, al.slug, ${translated('al', lang, 'title')} as title, ${translated('al', lang, 'big_idea')} as big_idea, al.practice,
            p.finished_at is not null as finished`

const answerKey = (lessonId: number, itemId: string) => `${lessonId}:${itemId}`

async function loadAnswers(userId: number, lessonIds: number[]): Promise<Answers> {
  const { rows } = await pool.query<{ lesson_id: number; item_id: string; last_correct: boolean; answered_at: Date }>(
    `select lesson_id, item_id, last_correct, answered_at from ai_practice_answer
      where user_id = $1 and lesson_id = any($2::int[])`,
    [userId, lessonIds],
  )
  return new Map(rows.map((r) => [answerKey(r.lesson_id, r.item_id), { correct: r.last_correct, at: r.answered_at.getTime() }]))
}

function toItem(row: SetRow, item: AiPracticeItemObject, answers: Answers, lang: ContentLang): AiPracticeItem {
  const text = localize(item, lang, ['text', 'hint'])
  return {
    lesson: { slug: row.slug, title: row.title },
    id: item.id,
    question: localize(row.practice, lang, AI_QUESTION_FIELDS).question,
    text: text.text,
    hint: text.hint,
    options: row.practice.options.map((o) => localize(o, lang, AI_OPTION_FIELDS)),
    lastCorrect: answers.get(answerKey(row.id, item.id))?.correct ?? null,
  }
}

export type PracticeSetResult = { kind: 'ok'; set: AiPracticeSet } | { kind: 'not-found' } | { kind: 'not-finished' }

/** A finished lesson's questions in their order: with hints first, then alone. */
export async function getPracticeItems(userId: number, slug: string, lang: ContentLang): Promise<PracticeSetResult> {
  const { rows } = await pool.query<SetRow>(
    `select ${SET_COLUMNS('$2')}
       from ai_lesson al
       left join ai_lesson_progress p on p.lesson_id = al.id and p.user_id = $3
      where al.slug = $1 and al.status = 'published'`,
    [slug, lang, userId],
  )
  const row = rows[0]
  if (!row) return { kind: 'not-found' }
  if (!row.finished) return { kind: 'not-finished' }
  const answers = await loadAnswers(userId, [row.id])
  return { kind: 'ok', set: { bigIdea: row.big_idea, items: row.practice.items.map((item) => toItem(row, item, answers, lang)) } }
}

/** Missed questions first, then new ones, then the ones answered longest ago. */
const rankOf = (answer: Answer | undefined) => (answer ? (answer.correct ? 2 : 0) : 1)

/** Takes one question from each lesson in turn, so neighbours come from different lessons. */
function interleave<T>(lists: readonly T[][], size: number): T[] {
  const longest = Math.max(0, ...lists.map((l) => l.length))
  const turns = Array.from({ length: longest }, (_, i) => lists.flatMap((l) => l.slice(i, i + 1)))
  return turns.flat().slice(0, size)
}

/** Up to 8 questions from the level's finished lessons, without hints (none until 2 lessons are finished). */
export async function getPracticeMix(userId: number, level: AgeGroup, lang: ContentLang): Promise<AiPracticeSet> {
  const { rows } = await pool.query<SetRow>(
    `select ${SET_COLUMNS('$2')}
       from ai_lesson al
       join ai_lesson_progress p on p.lesson_id = al.id and p.user_id = $3 and p.finished_at is not null
      where al.level = $1 and al.status = 'published'
      order by p.finished_at desc, al.number`,
    [level, lang, userId],
  )
  if (rows.length < MIX_LESSONS_MIN) return { bigIdea: null, items: [] }
  const answers = await loadAnswers(userId, rows.map((r) => r.id))
  const ranked = rows.map((row) =>
    row.practice.items
      .map((item) => ({ row, item, answer: answers.get(answerKey(row.id, item.id)) }))
      .sort((a, b) => rankOf(a.answer) - rankOf(b.answer) || (a.answer?.at ?? 0) - (b.answer?.at ?? 0)),
  )
  const missed = interleave(ranked.map((l) => l.filter((x) => x.answer?.correct === false)), MIX_SIZE)
  const others = interleave(ranked.map((l) => l.filter((x) => x.answer?.correct !== false)), MIX_SIZE)
  return {
    bigIdea: null,
    items: [...missed, ...others].slice(0, MIX_SIZE).map(({ row, item }) => ({ ...toItem(row, item, answers, lang), hint: null })),
  }
}

export type PracticeCheck =
  | { kind: 'ok'; result: AiPracticeResult }
  | { kind: 'not-found' }
  | { kind: 'not-finished' }
  | { kind: 'invalid'; field: 'itemId' | 'optionId'; message: string }

/** Checks one answer and saves it: the first try is kept for good, the last one decides what comes back. */
export async function checkPracticeAnswer(
  userId: number,
  slug: string,
  answer: { itemId: string; optionId: string },
  lang: ContentLang,
): Promise<PracticeCheck> {
  const { rows } = await pool.query<SetRow>(
    `select ${SET_COLUMNS('$2')}
       from ai_lesson al
       left join ai_lesson_progress p on p.lesson_id = al.id and p.user_id = $3
      where al.slug = $1 and al.status = 'published'`,
    [slug, lang, userId],
  )
  const row = rows[0]
  if (!row) return { kind: 'not-found' }
  if (!row.finished) return { kind: 'not-finished' }
  const item = row.practice.items.find((i) => i.id === answer.itemId)
  if (!item) return { kind: 'invalid', field: 'itemId', message: 'Not one of the questions' }
  if (!row.practice.options.some((o) => o.id === answer.optionId)) {
    return { kind: 'invalid', field: 'optionId', message: 'Not one of the options' }
  }
  const correct = item.answer === answer.optionId
  await pool.query(
    `insert into ai_practice_answer (user_id, lesson_id, item_id, first_correct, last_correct, answered_at)
     values ($1, $2, $3, $4, $4, $5)
     on conflict (user_id, lesson_id, item_id) do update
       set last_correct = excluded.last_correct, tries = ai_practice_answer.tries + 1, answered_at = excluded.answered_at`,
    [userId, row.id, item.id, correct, clock.now()],
  )
  return { kind: 'ok', result: { correct, correctOptionId: item.answer, why: localize(item, lang, ['why']).why } }
}
