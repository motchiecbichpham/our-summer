import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { pool } from './pool.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type Paginated } from '../types/caseStudy.js'
import { type LifeScienceCourseDetail, type LifeScienceCourseSummary } from '../types/lifeScience.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const testUrl = process.env.TEST_DATABASE_URL

// The 4 real starter courses (docs/life-science/), oldest first.
const COURSES = ['how-a-seed-grows', 'where-animals-live', 'how-your-heart-pumps', 'caterpillar-to-butterfly']
const SEED = 'how-a-seed-grows'

describe.skipIf(!testUrl)('life science courses against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))
  const list = async (qs = '') => {
    const res = await server.get(`/api/life-science-courses${qs}`)
    expect(res.status).toBe(200)
    return res.body as Paginated<LifeScienceCourseSummary>
  }
  const detail = async (slug: string, qs = '') => {
    const res = await server.get(`/api/life-science-courses/${slug}${qs}`)
    expect(res.status).toBe(200)
    return res.body as LifeScienceCourseDetail
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await seed()
    server = await startTestServer()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('migrate and seed run again without errors or duplicates', async () => {
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await seed()
    const count = await pool.query<{ n: number }>('select count(*)::int as n from life_science_course')
    expect(count.rows[0]?.n).toBe(4)
  })

  it('T-1: lists the 4 published courses oldest first, with their lesson counts', async () => {
    const body = await list()
    expect(body).toMatchObject({ page: 1, pageSize: 12, total: 4, totalPages: 1 })
    expect(body.items.map((c) => c.slug)).toEqual(COURSES)
    expect(body.items.map((c) => c.lessonCount)).toEqual([4, 4, 4, 4])
    expect(body.items[0]).toMatchObject({
      name: 'How a seed grows',
      topic: 'plants',
      ageGroup: 'primary',
      difficulty: 1,
      estimatedMinutes: 20,
    })
    expect(body.items.map((c) => c.topic)).toEqual(['plants', 'animals', 'human_body', 'ecosystems_life_cycles'])
  })

  it('T-2: returns FR and VI text, and falls back to English field by field', async () => {
    expect((await list('?lang=fr')).items[0]?.name).toBe('Comment pousse une graine')
    const vi = (await list('?lang=vi')).items[0]
    expect(vi?.name).toBe('Hạt nảy mầm như thế nào')
    expect(vi?.coverImage.alt).toMatch(/^Bốn chậu cây/)

    await pool.query(`update life_science_course set translations = translations #- '{vi,name}' where slug = $1`, [SEED])
    try {
      const fallback = (await list('?lang=vi')).items[0]
      expect(fallback?.name).toBe('How a seed grows')
      expect(fallback?.shortDescription).toMatch(/^Theo chân một hạt đậu/)
    } finally {
      await seed()
    }
  })

  it('T-3: a page past the end is empty and reports the last page', async () => {
    const body = await list('?pageSize=1&page=99')
    expect(body).toMatchObject({ items: [], total: 4, totalPages: 4 })
    expect((await list('?pageSize=1&page=4')).items.map((c) => c.slug)).toEqual(['caterpillar-to-butterfly'])
  })

  it('T-8: each cover URL serves the stored SVG, versioned by its hash', async () => {
    for (const course of (await list()).items) {
      expect(course.coverImage.url).toMatch(new RegExp(`^/api/life-science-courses/${course.slug}/images/cover\\?v=[0-9a-f]{12}$`))
      const res = await server.getBytes(course.coverImage.url)
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain('image/svg+xml')
      expect(res.headers.get('cache-control')).toContain('immutable')
    }
    expect((await server.getBytes('/api/life-science-courses/no-such-course/images/cover')).status).toBe(404)
  })

  it('a draft course is not listed, not counted, and its cover is not served', async () => {
    await pool.query(`update life_science_course set status = 'draft' where slug = $1`, [SEED])
    try {
      const body = await list()
      expect(body.total).toBe(3)
      expect(body.items.map((c) => c.slug)).not.toContain(SEED)
      expect((await server.getBytes(`/api/life-science-courses/${SEED}/images/cover`)).status).toBe(404)
    } finally {
      await pool.query(`update life_science_course set status = 'published' where slug = $1`, [SEED])
    }
  })

  describe('GET /api/life-science-courses/:slug', () => {
    it('detail T-1: returns the 4 lessons in seed order, and fields matching the list item', async () => {
      const course = await detail(SEED)
      expect(course.lessons).toEqual([
        { position: 1, title: 'What is inside a seed' },
        { position: 2, title: 'Water wakes the seed up' },
        { position: 3, title: 'Roots go down, the shoot goes up' },
        { position: 4, title: 'Leaves make food from sunlight' },
      ])
      const { lessonCount, ...item } = (await list()).items[0]!
      const { lessons, ...head } = course
      expect(head).toEqual(item)
      expect(lessons).toHaveLength(lessonCount)
    })

    it('detail T-2: returns FR and VI text, and a lesson title missing in a translation falls back to English', async () => {
      const fr = await detail(SEED, '?lang=fr')
      expect(fr.name).toBe('Comment pousse une graine')
      expect(fr.lessons[0]?.title).toBe("Ce qu'il y a dans une graine")
      expect((await detail(SEED, '?lang=vi')).lessons[1]?.title).toBe('Nước đánh thức hạt')

      await pool.query(
        `update life_science_course set lessons = jsonb_set(lessons, '{1,translations}', (lessons #> '{1,translations}') - 'vi') where slug = $1`,
        [SEED],
      )
      try {
        const vi = await detail(SEED, '?lang=vi')
        expect(vi.name).toBe('Hạt nảy mầm như thế nào')
        expect(vi.lessons.map((l) => l.title)).toEqual([
          'Bên trong hạt có gì',
          'Water wakes the seed up',
          'Rễ đâm xuống, thân vươn lên',
          'Lá dùng ánh nắng để làm thức ăn',
        ])
      } finally {
        await seed()
      }
    })

    it('detail T-3: a draft, unknown or malformed slug is 404, a bad lang is 400', async () => {
      await pool.query(`update life_science_course set status = 'draft' where slug = $1`, [SEED])
      try {
        const draft = await server.get(`/api/life-science-courses/${SEED}`)
        expect(draft.status).toBe(404)
        expect(draft.body).toEqual({ error: 'Course not found' })
      } finally {
        await pool.query(`update life_science_course set status = 'published' where slug = $1`, [SEED])
      }
      expect((await server.get('/api/life-science-courses/unknown-slug')).status).toBe(404)
      expect((await server.get('/api/life-science-courses/Bad_Slug')).status).toBe(404)
      expect((await server.get(`/api/life-science-courses/${SEED}?lang=de`)).status).toBe(400)
    })
  })
})
