import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { pool } from '../db.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type Paginated } from '../types/caseStudy.js'
import { type LifeScienceCourseSummary } from '../types/lifeScience.js'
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
})
