import { pool } from './pool.js'
import { type AgeGroup, type Paginated } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import {
  type LifeScienceCourseDetail,
  type LifeScienceCourseSummary,
  type LifeScienceLesson,
  type LifeScienceTopic,
} from '../types/lifeScience.js'
import { lifeScienceCoverUrl } from './images.js'
import { translated } from './sql.js'

type CourseHeadRow = {
  id: number
  slug: string
  name: string
  short_description: string
  cover_sha256: string | null
  cover_image_alt: string
  topic: LifeScienceTopic
  age_group: AgeGroup
  difficulty: number
  estimated_minutes: number
}

type CourseRow = CourseHeadRow & { lesson_count: number }

type CourseDetailRow = CourseHeadRow & { lessons: LifeScienceLesson[] }

const tr = (column: string) => translated('c', '$1', column)

const HEAD_COLUMNS = `c.id, c.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            c.cover_image_sha256 as cover_sha256, ${tr('cover_image_alt')} as cover_image_alt,
            c.topic, c.age_group, c.difficulty, c.estimated_minutes`

/** Published courses, oldest first, with each text field in `lang` or English. Two queries: count, then the page. */
export async function listPublishedCourses(
  lang: ContentLang,
  page: number,
  pageSize: number,
): Promise<Paginated<LifeScienceCourseSummary>> {
  const count = await pool.query<{ total: string }>(
    `select count(*) as total from life_science_course where status = 'published'`,
  )
  const total = Number(count.rows[0]?.total ?? 0)
  const totalPages = Math.ceil(total / pageSize)
  const offset = (page - 1) * pageSize
  if (offset >= total) return { items: [], page, pageSize, total, totalPages }

  const result = await pool.query<CourseRow>(
    `select ${HEAD_COLUMNS},
            jsonb_array_length(c.lessons) as lesson_count
       from life_science_course c
      where c.status = 'published'
      order by c.created_at, c.id
      limit $2 offset $3`,
    [lang, pageSize, offset],
  )
  return { items: result.rows.map(toSummary), page, pageSize, total, totalPages }
}

/**
 * A published course with its lessons in seed order, each text field in `lang` or English; null for an unknown or
 * draft slug. One query: the lessons are aggregated in a subquery.
 */
export async function getPublishedCourse(slug: string, lang: ContentLang): Promise<LifeScienceCourseDetail | null> {
  const result = await pool.query<CourseDetailRow>(
    `select ${HEAD_COLUMNS},
            (select jsonb_agg(
                      jsonb_build_object(
                        'position', l.position,
                        'title', coalesce(l.lesson #>> array['translations', $1::text, 'title'], l.lesson->>'title'))
                      order by l.position)
               from jsonb_array_elements(c.lessons) with ordinality as l(lesson, position)) as lessons
       from life_science_course c
      where c.slug = $2 and c.status = 'published'`,
    [lang, slug],
  )
  const row = result.rows[0]
  if (!row) return null
  return { ...toHead(row), lessons: row.lessons }
}

function toSummary(row: CourseRow): LifeScienceCourseSummary {
  return { ...toHead(row), lessonCount: row.lesson_count }
}

function toHead(row: CourseHeadRow): Omit<LifeScienceCourseSummary, 'lessonCount'> {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: lifeScienceCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
    topic: row.topic,
    ageGroup: row.age_group,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
  }
}
