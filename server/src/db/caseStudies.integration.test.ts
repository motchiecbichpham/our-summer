// Runs against a real PostgreSQL test database (TEST_DATABASE_URL, name must end in _test).
// Skipped when TEST_DATABASE_URL is not set.
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { pool } from '../db.js'
import { startTestServer } from '../test/http.js'
import { type CaseStudyDetail, type CaseStudySummary, type Paginated } from '../types/caseStudy.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const testUrl = process.env.TEST_DATABASE_URL

/** Only the dev_ filler seeds: tests must not depend on real content, which keeps changing. */
const fixtureSeeds = async () =>
  (await listSqlFiles('seed:dev')).filter((file) => path.basename(file).startsWith('dev_'))
const dbName = testUrl ? new URL(testUrl).pathname.slice(1) : ''

describe.skipIf(!testUrl)('case studies against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const getPage = async (qs = '') => {
    const res = await server.get(`/api/case-studies${qs}`)
    return { status: res.status, body: res.body as Paginated<CaseStudySummary> }
  }

  beforeAll(async () => {
    if (!dbName.endsWith('_test')) {
      throw new Error(`Refusing to reset "${dbName}": the test database name must end in _test`)
    }
    await pool.query(
      'drop table if exists practice_fact, case_study_progress, user_session, app_user, case_study_device_translation, device_translation, case_study_character_translation, case_study_translation, case_study_device, case_study_character, device, case_study, kit cascade',
    )
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await fixtureSeeds())
    server = await startTestServer()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: migrate and seed can run again without errors or duplicates', async () => {
    const count = async () =>
      (
        await pool.query<{ cases: number; devices: number; links: number; characters: number }>(
          `select (select count(*)::int from case_study) as cases,
                  (select count(*)::int from device) as devices,
                  (select count(*)::int from case_study_device) as links,
                  (select count(*)::int from case_study_character) as characters`,
        )
      ).rows[0]
    const before = await count()
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await fixtureSeeds())
    expect(await count()).toEqual(before)

    expect(before).toMatchObject({ cases: 15 })
  })

  it.each([
    ['a bad status', `update case_study set status = 'archived' where slug = 'filler-case-02'`],
    ['difficulty 4', `update case_study set difficulty = 4 where slug = 'filler-case-02'`],
    ['a name over 80 characters', `update case_study set name = repeat('x', 81) where slug = 'filler-case-02'`],
    ['a duplicate slug', `update case_study set slug = 'filler-case-01' where slug = 'filler-case-02'`],
    ['a quantity of 0', `update case_study_device set quantity = 0`],
  ])('AC2: rejects %s', async (_label, sql) => {
    await expect(pool.query(sql)).rejects.toThrow()
  })

  it('AC3: returns page 1 in sort order with the right shape and totals', async () => {
    const { status, body } = await getPage()
    expect(status).toBe(200)
    expect(body.items).toHaveLength(12)
    expect(body).toMatchObject({ page: 1, pageSize: 12, total: 14, totalPages: 2 })
    expect(body.items.slice(0, 3).map((c) => c.slug)).toEqual([
      'filler-case-01',
      'filler-case-02',
      'filler-case-03',
    ])
    expect(body.items[1]).toEqual({
      id: expect.any(Number),
      slug: 'filler-case-02',
      name: 'Filler case 02',
      shortDescription: expect.any(String),
      coverImage: { url: '/images/cases/filler.jpg', alt: 'Placeholder cover image' },
      locationName: 'Test town',
      countryCode: 'FR',
      domain: 'smart_farm',
      ageGroup: 'secondary',
      difficulty: 3,
      estimatedMinutes: 30,
      devices: [
        { slug: 'temperature-sensor', name: 'Temperature sensor', kind: 'sensor', quantity: 2 },
        { slug: 'soil-moisture-sensor', name: 'Soil moisture sensor', kind: 'sensor', quantity: 1 },
        { slug: 'microcontroller', name: 'Microcontroller', kind: 'controller', quantity: 1 },
      ],
      kit: null,
    })
  })

  it('AC4: never returns or counts drafts', async () => {
    const { body } = await getPage('?pageSize=48')
    expect(body.total).toBe(14)
    expect(body.items.map((c) => c.slug)).not.toContain('filler-draft')
  })

  it('AC5: orders devices by position with quantity, and returns [] for a case without devices', async () => {
    const { body } = await getPage('?pageSize=48')
    const five = body.items.find((c) => c.slug === 'filler-case-05')
    expect(five?.devices.map((d) => [d.slug, d.quantity])).toEqual([
      ['temperature-sensor', 2],
      ['soil-moisture-sensor', 1],
      ['microcontroller', 1],
      ['relay', 1],
      ['electric-heater', 1],
      ['water-pump', 1],
    ])
    expect(body.items.find((c) => c.slug === 'filler-case-01')?.devices).toEqual([])
  })

  it('AC6: pages with a custom size, and returns an empty page past the end', async () => {
    const all = (await getPage('?pageSize=48')).body.items.map((c) => c.slug)
    const page2 = await getPage('?page=2&pageSize=5')
    expect(page2.body.items.map((c) => c.slug)).toEqual(all.slice(5, 10))
    expect(page2.body).toMatchObject({ page: 2, pageSize: 5, total: 14, totalPages: 3 })

    const past = await getPage('?page=99')
    expect(past.status).toBe(200)
    expect(past.body).toEqual({ items: [], page: 99, pageSize: 12, total: 14, totalPages: 2 })
  })

  it('AC9: uses at most 3 queries for any page size', async () => {
    for (const size of [1, 12, 48]) {
      const spy = vi.spyOn(pool, 'query')
      await getPage(`?pageSize=${size}`)
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    }
  })
  describe('search and filters', () => {
    let all: CaseStudySummary[]
    const fold = (text: string) =>
      text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
    const matches = (c: CaseStudySummary, q: string) =>
      [c.name, c.shortDescription, c.locationName, ...c.devices.map((d) => d.name)].some((text) =>
        fold(text).includes(fold(q)),
      )
    const slugs = async (qs: string) => {
      const { status, body } = await getPage(`?pageSize=48&${qs}`)
      expect(status).toBe(200)
      expect(body.total).toBe(body.items.length)
      return body.items.map((c) => c.slug)
    }

    beforeAll(async () => {
      all = (await getPage('?pageSize=48')).body.items
    })

    it('AC1: matches name, description, location and device names, ignoring case', async () => {
      const expected = all.filter((c) => matches(c, 'pump')).map((c) => c.slug)
      expect(expected).toContain('filler-case-05')
      expect(expected.length).toBeLessThan(all.length)
      expect(await slugs('q=pump')).toEqual(expected)
      expect(await slugs('q=PUMP')).toEqual(expected)
      expect(await slugs('q=filler%20case%2014')).toEqual(['filler-case-14'])
    })

    it('AC2: ignores accents', async () => {
      expect(await slugs('q=ha%20giang')).toEqual(['filler-case-03'])
      expect(await slugs(`q=${encodeURIComponent('Hà Giang')}`)).toEqual(['filler-case-03'])
    })

    it('AC3: treats % and _ literally', async () => {
      expect(await slugs('q=100%25')).toEqual([])
      expect(await slugs('q=_')).toEqual([])
    })

    it('AC4: ORs values within a filter and ANDs across filters', async () => {
      const byDifficulty = all.filter((c) => c.difficulty === 1 || c.difficulty === 2)
      expect(await slugs('difficulty=1,2')).toEqual(byDifficulty.map((c) => c.slug))

      const both = all.filter((c) => c.ageGroup === 'secondary' && c.difficulty === 1)
      expect(both.length).toBeGreaterThan(0)
      expect(both.length).toBeLessThan(byDifficulty.length)
      expect(await slugs('age=secondary&difficulty=1')).toEqual(both.map((c) => c.slug))
    })

    it('AC5: matches cases using any of the chosen devices; unknown slugs match nothing', async () => {
      const expected = all.filter((c) =>
        c.devices.some((d) => d.slug === 'water-pump' || d.slug === 'relay'),
      )
      expect(await slugs('device=water-pump,relay')).toEqual(expected.map((c) => c.slug))
      expect(await slugs('device=no-such-device')).toEqual([])
    })

    it('AC6: counts only matches and keeps the sort order across pages', async () => {
      const expected = all.filter((c) => c.difficulty === 2).map((c) => c.slug)
      const first = await getPage('?difficulty=2&pageSize=2')
      const second = await getPage('?difficulty=2&pageSize=2&page=2')
      expect(first.body).toMatchObject({ total: expected.length, totalPages: Math.ceil(expected.length / 2) })
      expect([...first.body.items, ...second.body.items].map((c) => c.slug)).toEqual(expected.slice(0, 4))
    })

    it('AC8: accepts fr and vi, searching the English text for now', async () => {
      const en = await slugs('q=pump')
      expect(await slugs('q=pump&lang=fr')).toEqual(en)
      expect(await slugs('q=pump&lang=vi')).toEqual(en)
    })

    it('AC9: never matches drafts', async () => {
      expect(await slugs('q=draft')).toEqual([])
    })

    it('AC10: still uses at most 3 queries with every filter set', async () => {
      const spy = vi.spyOn(pool, 'query')
      await getPage('?q=sensor&age=secondary,primary&difficulty=1,2,3&device=relay,water-pump')
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    })

    it('AC11: lists devices used by published cases, A–Z', async () => {
      const res = await server.get('/api/devices')
      const body = res.body as { items: { slug: string; name: string; kind: string }[] }
      expect(res.status).toBe(200)
      const used = new Set(all.flatMap((c) => c.devices.map((d) => d.slug)))
      expect(body.items.map((d) => d.slug).sort()).toEqual([...used].sort())
      const names = body.items.map((d) => d.name)
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
      expect(body.items[0]).toEqual({ slug: expect.any(String), name: expect.any(String), kind: expect.any(String) })
    })
  })

  describe('real content seeds (run last: they add real cases)', () => {
    it('load cleanly, twice, with the kit, characters and devices', async () => {
      await runSqlFiles(pool, await listSqlFiles('seed'))
      await runSqlFiles(pool, await listSqlFiles('seed'))

      const hanoi = (await getPage('?pageSize=48')).body.items.find((c) => c.slug === 'hanoi-study-room')
      expect(hanoi).toMatchObject({
        name: 'Fresh air for exam summer',
        countryCode: 'VN',
        kit: { slug: 'butter-bot', name: 'Butter Bot', maker: 'CircuitMess' },
      })
      expect(hanoi?.devices.map((d) => d.slug)).toEqual([
        'gas-sensor',
        'temp-humidity-sensor',
        'motion-sensor',
        'robot-controller',
        'led-module',
        'speaker',
        'ir-module',
      ])

      const characters = await pool.query<{ name: string }>(
        `select c.name from case_study_character c join case_study cs on cs.id = c.case_study_id
          where cs.slug = 'hanoi-study-room' order by c.position`,
      )
      expect(characters.rows.map((r) => r.name)).toEqual(['Minh', 'Mrs. Lan', 'Bơ'])
    })

    it('returns the case in French and Vietnamese, device names included', async () => {
      const find = async (lang: string) =>
        (await getPage(`?pageSize=48&lang=${lang}`)).body.items.find((c) => c.slug === 'hanoi-study-room')
      const fr = await find('fr')
      expect(fr).toMatchObject({
        name: 'De l\'air frais pour l\'été des examens',
        locationName: 'Hanoï, Viêt Nam',
        kit: { name: 'Butter Bot' },
      })
      expect(fr?.devices[0]).toMatchObject({ slug: 'gas-sensor', name: 'Capteur de gaz', kind: 'sensor' })
      const vi = await find('vi')
      expect(vi).toMatchObject({ name: 'Không khí trong lành cho mùa thi', locationName: 'Hà Nội, Việt Nam' })
      expect(vi?.devices[0]?.name).toBe('Cảm biến khí')
      expect((await find('en'))?.name).toBe('Fresh air for exam summer')
    })

    it('falls back to English field by field', async () => {
      // A filler with no translation at all stays English.
      const untranslated = (await getPage('?pageSize=48&lang=fr')).body.items.find((c) => c.slug === 'filler-case-02')
      expect(untranslated?.name).toBe('Filler case 02')
      expect(untranslated?.devices[0]?.name).toBe('Temperature sensor')

      // A partial translation: only the name.
      await pool.query(
        `insert into case_study_translation (case_study_id, lang, name)
         select id, 'vi', 'Tình huống thử 02' from case_study where slug = 'filler-case-02'`,
      )
      const partial = (await getPage('?pageSize=48&lang=vi')).body.items.find((c) => c.slug === 'filler-case-02')
      expect(partial?.name).toBe('Tình huống thử 02')
      expect(partial?.shortDescription).toMatch(/^A placeholder case/)
      expect(partial?.locationName).toBe('Test town')
    })

    it('searches the text in the chosen language, ignoring accents', async () => {
      const slugs = async (qs: string) => (await getPage(`?pageSize=48&${qs}`)).body.items.map((c) => c.slug)
      expect(await slugs('q=capteur&lang=fr')).toEqual(['hanoi-study-room'])
      expect(await slugs('q=capteur&lang=en')).toEqual([])
      expect(await slugs('q=khong%20khi&lang=vi')).toEqual(['hanoi-study-room'])
      expect(await slugs('q=fresh%20air&lang=fr')).toEqual([])
      // Untranslated fields still match in English.
      expect(await slugs('q=filler%20case%2014&lang=fr')).toEqual(['filler-case-14'])
    })

    it('lists devices named and sorted in the chosen language', async () => {
      const res = await server.get('/api/devices?lang=fr')
      const items = (res.body as { items: { slug: string; name: string }[] }).items
      const gas = items.find((d) => d.slug === 'gas-sensor')
      expect(gas?.name).toBe('Capteur de gaz')
      const names = items.map((d) => d.name)
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'fr')))
    })

    it('still uses at most 3 queries for a translated search', async () => {
      const spy = vi.spyOn(pool, 'query')
      await getPage('?q=capteur&lang=fr&difficulty=1&device=gas-sensor')
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    })

    it('detail: returns the whole case with story, characters and devices', async () => {
      const res = await server.get('/api/case-studies/hanoi-study-room')
      expect(res.status).toBe(200)
      const body = res.body as CaseStudyDetail
      expect(body).toMatchObject({
        slug: 'hanoi-study-room',
        name: 'Fresh air for exam summer',
        mission: expect.stringMatching(/^Make the robot glow/),
        kit: { slug: 'butter-bot' },
        learnerCount: 0,
        myStatus: null,
      })
      expect(body.story.setting.split('\n\n')).toHaveLength(3)
      expect(body.story.realWorldNote).toMatch(/420 parts per million/)
      expect(body.characters.map((c) => c.name)).toEqual(['Minh', 'Mrs. Lan', 'Bơ'])
      expect(body.characters[0]).toEqual({
        name: 'Minh',
        role: expect.any(String),
        description: expect.any(String),
        avatarUrl: null,
      })
      expect(body.devices).toHaveLength(7)
      expect(body.devices[0]).toEqual({
        slug: 'gas-sensor',
        name: 'Gas sensor',
        kind: 'sensor',
        quantity: 1,
        shortDescription: 'Measures gases in the air to tell how fresh or stale it is.',
        purpose: 'Tells Bơ how stale the air in the room is getting.',
        icon: 'wind',
        modelUrl: null,
      })
    })

    it('detail: translates every part, falling back to English per field', async () => {
      const fr = (await server.get('/api/case-studies/hanoi-study-room?lang=fr')).body as CaseStudyDetail
      expect(fr.story.setting).toMatch(/^C'est le mois de juin/)
      expect(fr.characters[1]?.name).toBe('Mme Lan')
      expect(fr.devices[0]).toMatchObject({ name: 'Capteur de gaz', purpose: expect.stringMatching(/^Indique à Bơ/) })

      await pool.query(
        `update case_study_translation set mission = null
          where lang = 'vi' and case_study_id = (select id from case_study where slug = 'hanoi-study-room')`,
      )
      const vi = (await server.get('/api/case-studies/hanoi-study-room?lang=vi')).body as CaseStudyDetail
      expect(vi.name).toBe('Không khí trong lành cho mùa thi')
      expect(vi.mission).toMatch(/^Make the robot glow/)
      // Restore it for any later test.
      await runSqlFiles(pool, await listSqlFiles('seed'))
    })

    it('detail: 404 for drafts and unknown slugs, 400 for a bad language', async () => {
      for (const slug of ['filler-draft', 'no-such-case', '..%2Fetc']) {
        const res = await server.get(`/api/case-studies/${slug}`)
        expect(res.status, slug).toBe(404)
        expect(res.body).toEqual({ error: 'Case study not found' })
      }
      expect((await server.get('/api/case-studies/hanoi-study-room?lang=de')).status).toBe(400)
    })

    it('detail: uses at most 3 queries', async () => {
      const spy = vi.spyOn(pool, 'query')
      await server.get('/api/case-studies/hanoi-study-room?lang=fr')
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    })

    it('keeps paragraphs in the story text', async () => {
      const result = await pool.query<{ story_setting: string }>(
        `select story_setting from case_study where slug = 'hanoi-study-room'`,
      )
      expect(result.rows[0]?.story_setting.split('\n\n')).toHaveLength(3)
    })
  })
})
