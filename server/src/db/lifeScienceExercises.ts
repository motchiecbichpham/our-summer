import { type Paginated } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import {
  type ExerciseAgeRange,
  type ExerciseCredit,
  type ExerciseKind,
  type ExerciseQuestion,
  type ExerciseTopic,
  type LifeScienceExerciseDetail,
  type LifeScienceExerciseSummary,
} from '../types/lifeScience.js'
import { lifeScienceExerciseCoverUrl } from './images.js'
import { pool } from './pool.js'
import { translated } from './sql.js'

type ExerciseRow = {
  id: number
  slug: string
  name: string
  task: string
  cover_sha256: string | null
  cover_image_alt: string
  topic: ExerciseTopic
  age_range: ExerciseAgeRange
  difficulty: number
  kind: ExerciseKind
  duration_minutes: number | null
}

/** As stored: in English, with the texts of the other languages beside them. */
type StoredQuestion = ExerciseQuestion & { translations?: Partial<Record<ContentLang, Partial<ExerciseQuestion>>> }

type ExerciseDetailRow = ExerciseRow & { answer: string; credit: ExerciseCredit; questions: StoredQuestion[] }

const tr = (column: string) => translated('e', '$1', column)

const COLUMNS = `e.id, e.slug, ${tr('name')} as name, ${tr('task')} as task, e.cover_image_sha256 as cover_sha256,
            ${tr('cover_image_alt')} as cover_image_alt, e.topic, e.age_range, e.difficulty, e.kind, e.duration_minutes`

export type ExerciseListOptions = { lang: ContentLang; ages: ExerciseAgeRange[]; page: number; pageSize: number }

/** Published exercises in book order, youngest first; `ages` keeps those age ranges, and an empty list keeps all. */
export async function listPublishedExercises({
  lang,
  ages,
  page,
  pageSize,
}: ExerciseListOptions): Promise<Paginated<LifeScienceExerciseSummary>> {
  const count = await pool.query<{ total: number }>(
    `select count(*)::int as total from life_science_exercise
      where status = 'published' and (cardinality($1::text[]) = 0 or age_range = any($1))`,
    [ages],
  )
  const total = count.rows[0]?.total ?? 0
  const totalPages = Math.ceil(total / pageSize)
  const offset = (page - 1) * pageSize
  if (offset >= total) return { items: [], page, pageSize, total, totalPages }

  const result = await pool.query<ExerciseRow>(
    `select ${COLUMNS}
       from life_science_exercise e
      where e.status = 'published' and (cardinality($2::text[]) = 0 or e.age_range = any($2))
      order by e.position, e.id
      limit $3 offset $4`,
    [lang, ages, pageSize, offset],
  )
  return { items: result.rows.map(toSummary), page, pageSize, total, totalPages }
}

/** A published exercise with its questions, answer and credit; null for an unknown or draft slug. */
export async function getPublishedExercise(slug: string, lang: ContentLang): Promise<LifeScienceExerciseDetail | null> {
  const result = await pool.query<ExerciseDetailRow>(
    `select ${COLUMNS}, ${tr('answer')} as answer, e.credit, e.questions
       from life_science_exercise e
      where e.slug = $2 and e.status = 'published'`,
    [lang, slug],
  )
  const row = result.rows[0]
  if (!row) return null
  return { ...toSummary(row), answer: row.answer, credit: row.credit, questions: row.questions.map((q) => inLanguage(q, lang)) }
}

/** The question in `lang`; a text missing in that language stays in English. */
function inLanguage({ translations, ...question }: StoredQuestion, lang: ContentLang): ExerciseQuestion {
  return { ...question, ...translations?.[lang] } as ExerciseQuestion
}

function toSummary(row: ExerciseRow): LifeScienceExerciseSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    task: row.task,
    coverImage: { url: lifeScienceExerciseCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
    topic: row.topic,
    ageRange: row.age_range,
    difficulty: row.difficulty,
    kind: row.kind,
    durationMinutes: row.duration_minutes,
  }
}
