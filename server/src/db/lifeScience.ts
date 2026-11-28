import { pool } from '../db.js'
import { type AgeGroup, type Paginated } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { type LifeScienceCourseSummary, type LifeScienceTopic } from '../types/lifeScience.js'
import { lifeScienceCoverUrl } from './images.js'
import { translated } from './sql.js'

type CourseRow = {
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
  lesson_count: number
}

const tr = (column: string) => translated('c', '$1', column)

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
    `select c.id, c.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            c.cover_image_sha256 as cover_sha256, ${tr('cover_image_alt')} as cover_image_alt,
            c.topic, c.age_group, c.difficulty, c.estimated_minutes,
            jsonb_array_length(c.lessons) as lesson_count
       from life_science_course c
      where c.status = 'published'
      order by c.created_at, c.id
      limit $2 offset $3`,
    [lang, pageSize, offset],
  )
  return { items: result.rows.map(toSummary), page, pageSize, total, totalPages }
}

function toSummary(row: CourseRow): LifeScienceCourseSummary {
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
    lessonCount: row.lesson_count,
  }
}
