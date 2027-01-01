import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type Paginated } from '../types/caseStudy.js'
import { type LifeScienceExerciseDetail, type LifeScienceExerciseSummary } from '../types/lifeScience.js'
import { pool } from './pool.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const BASE = '/api/life-science-exercises'
const ALL = '?pageSize=48'
const TEXT_FIELDS = ['name', 'task', 'answer', 'cover_image_alt']

describe.skipIf(!process.env.TEST_DATABASE_URL)('life science exercises against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))
  const list = async (qs = '') => {
    const res = await server.get(`${BASE}${qs}`)
    expect(res.status).toBe(200)
    return res.body as Paginated<LifeScienceExerciseSummary>
  }
  const detail = async (slug: string, qs = '') => {
    const res = await server.get(`${BASE}/${slug}${qs}`)
    expect(res.status).toBe(200)
    return res.body as LifeScienceExerciseDetail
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
    const { rows } = await pool.query<{ n: number }>('select count(*)::int as n from life_science_exercise')
    expect(rows[0]?.n).toBe(50)
  })

  it('lists the 50 exercises in book order, 12 a page', async () => {
    const first = await list()
    expect(first).toMatchObject({ page: 1, pageSize: 12, total: 50, totalPages: 5 })
    expect(first.items[0]).toMatchObject({
      slug: 'who-says-moo', name: 'Who says moo?', topic: 'animals', ageRange: '3-5', difficulty: 1, kind: 'match', durationMinutes: null,
    })
    expect((await list('?page=5')).items.map((e) => e.slug)).toEqual(['name-the-kingdom', 'train-your-brain'])
    expect((await list('?page=6')).items).toEqual([])
  })

  it('keeps the age ranges asked for', async () => {
    expect((await list('?age=3-5')).total).toBe(10)
    expect((await list('?age=6-8')).total).toBe(15)
    expect((await list('?age=9-10')).total).toBe(13)
    expect((await list('?age=11-12')).total).toBe(12)
    const two = await list(`${ALL}&age=3-5,11-12`)
    expect(new Set(two.items.map((e) => e.ageRange))).toEqual(new Set(['3-5', '11-12']))
  })

  it('every exercise has a stored cover of its own, its texts in FR and VI, and a full credit', async () => {
    const { rows } = await pool.query<{
      slug: string
      sha: string | null
      credit: LifeScienceExerciseDetail['credit']
      translations: Record<string, Record<string, string>>
    }>('select slug, cover_image_sha256 as sha, credit, translations from life_science_exercise')
    expect(new Set(rows.map((r) => r.sha)).size).toBe(50)
    for (const { slug, sha, credit, translations } of rows) {
      expect(sha, slug).not.toBeNull()
      for (const lang of ['fr', 'vi']) {
        expect(Object.keys(translations[lang] ?? {}).sort(), `${slug} ${lang}`).toEqual([...TEXT_FIELDS].sort())
        // The table checks the English lengths; these are the same limits.
        expect(translations[lang]!.name!.length, `${slug} ${lang}`).toBeLessThanOrEqual(80)
        expect(translations[lang]!.task!.length, `${slug} ${lang}`).toBeLessThanOrEqual(600)
        expect(translations[lang]!.answer!.length, `${slug} ${lang}`).toBeLessThanOrEqual(400)
        expect(translations[lang]!.cover_image_alt!.length, `${slug} ${lang}`).toBeLessThanOrEqual(200)
      }
      expect(credit.title && credit.people && credit.licence, slug).toBeTruthy()
      expect(credit.licenceUrl, slug).toMatch(/^https:\/\/creativecommons\.org\/licenses\//)
      expect(credit.sourceUrl, slug).toMatch(/^https:\/\//)
    }
    const adapted = rows.filter((r) => r.credit.adapted).map((r) => r.slug).sort()
    expect(adapted).toEqual(['butterfly-rest-stop', 'match-the-hiding-place', 'recycled-garden', 'true-or-false', 'who-am-i'])
  })

  it('serves the cover from the database, versioned by its hash', async () => {
    const [exercise] = (await list()).items
    expect(exercise!.coverImage.url).toMatch(/^\/api\/life-science-exercises\/who-says-moo\/images\/cover\?v=[0-9a-f]{12}$/)
    const res = await server.getBytes(exercise!.coverImage.url)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('image/svg+xml')
    expect(res.headers.get('cache-control')).toContain('immutable')
  })

  it('returns an exercise with its answer and credit, in the language asked for', async () => {
    const bean = await detail('watch-a-bean-wake-up')
    expect(bean).toMatchObject({ durationMinutes: 10080, credit: { title: "Let's Go Seed Collecting!", adapted: false } })
    expect(bean.answer).toMatch(/^The root usually/)
    expect((await detail('who-says-moo', '?lang=fr')).name).toBe('Qui fait meuh ?')
    expect((await detail('who-says-moo', '?lang=vi')).answer).toBe('Bò: ụm bò. Chó: gâu gâu. Ếch: ộp ộp.')
  })

  it('every exercise has questions whose right answers exist, with the same options in every language', async () => {
    const slugs = (await list(ALL)).items.concat((await list(`${ALL}&page=2`)).items).map((e) => e.slug)
    expect(slugs).toHaveLength(50)
    for (const slug of slugs) {
      const [en, fr, vi] = await Promise.all(['en', 'fr', 'vi'].map(async (lang) => (await detail(slug, `?lang=${lang}`)).questions))
      expect(en!.length, slug).toBeGreaterThan(0)
      en!.forEach((question, i) => {
        for (const other of [fr![i]!, vi![i]!]) {
          expect(other.prompt.length, slug).toBeGreaterThan(0)
          if (question.type === 'choice' && other.type === 'choice') {
            expect(other.options, slug).toHaveLength(question.options.length)
            expect(Math.max(...question.correct), slug).toBeLessThan(question.options.length)
          } else {
            expect(question.type === 'text' && other.type === 'text' && other.accept.length > 0, slug).toBe(true)
          }
        }
      })
    }
  })

  it('returns the questions in the language asked for, without the other languages', async () => {
    expect((await detail('who-am-i', '?lang=vi')).questions).toEqual([
      { type: 'text', prompt: 'Tôi là ai? Viết tên của tôi.', accept: ['nhện cua', 'con nhện cua'] },
    ])
  })

  it('falls back to English field by field', async () => {
    await pool.query(`update life_science_exercise set translations = translations #- '{fr,task}' where slug = 'who-says-moo'`)
    try {
      const exercise = await detail('who-says-moo', '?lang=fr')
      expect(exercise.name).toBe('Qui fait meuh ?')
      expect(exercise.task).toMatch(/^Match the animal/)
    } finally {
      await seed()
    }
  })

  it('hides a draft from the list, the detail and the cover', async () => {
    await pool.query(`update life_science_exercise set status = 'draft' where slug = 'who-says-moo'`)
    try {
      expect((await list()).total).toBe(49)
      expect((await server.get(`${BASE}/who-says-moo`)).status).toBe(404)
      expect((await server.getBytes(`${BASE}/who-says-moo/images/cover`)).status).toBe(404)
    } finally {
      await seed()
    }
  })
})
