import { createHash } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { pool } from '../db.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type CaseStudyDetail, type CaseStudySummary, type Paginated } from '../types/caseStudy.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'hanoi-study-room'
const HANOI_DEVICES = [
  'gas-sensor',
  'temp-humidity-sensor',
  'motion-sensor',
  'robot-controller',
  'led-module',
  'speaker',
  'ir-module',
]
const HUE = 'hue-night-stairs'
const HUE_DEVICES = ['light-sensor', 'potentiometer', 'push-button', 'arduino-uno', 'led-white', 'resistor-220', 'resistor-10k']

describe.skipIf(!testUrl)('case studies against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const getPage = async (qs = '') => {
    const res = await server.get(`/api/case-studies${qs}`)
    return { status: res.status, body: res.body as Paginated<CaseStudySummary> }
  }
  const slugs = async (qs: string) => {
    const { status, body } = await getPage(`?pageSize=48&${qs}`)
    expect(status).toBe(200)
    expect(body.total).toBe(body.items.length)
    return body.items.map((c) => c.slug)
  }
  const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))
  const asDraft = async (check: () => Promise<void>) => {
    await pool.query(`update case_study set status = 'draft'`)
    try {
      await check()
    } finally {
      await pool.query(`update case_study set status = 'published'`)
    }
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

  it('AC1: migrate and seed can run again without errors or duplicates', async () => {
    const count = async () =>
      (
        await pool.query<{ cases: number; devices: number; links: number; characters: number }>(
          `select (select count(*)::int from case_study) as cases,
                  (select count(*)::int from device) as devices,
                  (select sum(jsonb_array_length(devices))::int from case_study) as links,
                  (select sum(jsonb_array_length(characters))::int from case_study) as characters`,
        )
      ).rows[0]
    const before = await count()
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await seed()
    expect(await count()).toEqual(before)
    expect(before).toEqual({ cases: 2, devices: 14, links: 14, characters: 6 })
  })

  it.each([
    ['a bad status', `update case_study set status = 'archived' where slug = '${SLUG}'`],
    ['difficulty 4', `update case_study set difficulty = 4 where slug = '${SLUG}'`],
    ['a name over 80 characters', `update case_study set name = repeat('x', 81) where slug = '${SLUG}'`],
  ])('AC2: rejects %s', async (_label, sql) => {
    await expect(pool.query(sql)).rejects.toThrow()
  })

  it('AC3: returns page 1 with the right shape and totals', async () => {
    const { status, body } = await getPage()
    expect(status).toBe(200)
    expect(body).toMatchObject({ page: 1, pageSize: 12, total: 2, totalPages: 1 })
    expect(body.items.map((c) => c.slug)).toEqual([SLUG, HUE])
    expect(body.items[0]).toMatchObject({
      id: expect.any(Number),
      slug: SLUG,
      name: 'Fresh air for exam summer',
      shortDescription: expect.stringMatching(/^Minh studies for the grade 10 exam/),
      coverImage: {
        url: expect.stringMatching(/^\/api\/case-studies\/hanoi-study-room\/images\/cover\?v=[0-9a-f]{12}$/),
        alt: 'Front view of Bơ, Minh\'s desk robot, built from the Butter Bot kit',
      },
      locationName: 'Hanoi, Vietnam',
      countryCode: 'VN',
      domain: 'smart_home',
      ageGroup: 'secondary',
      difficulty: 1,
      estimatedMinutes: 45,
      kit: { slug: 'butter-bot', name: 'Butter Bot', maker: 'CircuitMess' },
    })
  })

  it('AC4: never returns or counts drafts', async () => {
    await asDraft(async () => {
      const { body } = await getPage('?pageSize=48')
      expect(body).toMatchObject({ items: [], total: 0 })
      expect(await slugs('q=bedroom')).toEqual([])
      const devices = (await server.get('/api/devices')).body as { items: unknown[] }
      expect(devices.items).toEqual([])
    })
  })

  it('AC5: orders devices by position with quantity', async () => {
    const hanoi = (await getPage()).body.items[0]
    expect(hanoi?.devices.map((d) => [d.slug, d.quantity])).toEqual(HANOI_DEVICES.map((slug) => [slug, 1]))
    expect(hanoi?.devices[0]).toEqual({ slug: 'gas-sensor', name: 'Gas sensor', kind: 'sensor', quantity: 1 })
  })

  it('AC6: pages with a custom size, and returns an empty page past the end', async () => {
    const first = (await getPage('?pageSize=1')).body
    expect(first).toMatchObject({ page: 1, pageSize: 1, total: 2, totalPages: 2 })
    expect(first.items.map((c) => c.slug)).toEqual([SLUG])
    expect((await getPage('?pageSize=1&page=2')).body.items.map((c) => c.slug)).toEqual([HUE])
    const past = await getPage('?page=99')
    expect(past.status).toBe(200)
    expect(past.body).toEqual({ items: [], page: 99, pageSize: 12, total: 2, totalPages: 1 })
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
    it('AC1: matches name, description, location and device names, ignoring case', async () => {
      for (const q of ['fresh%20air', 'bedroom', 'BEDROOM', 'hanoi', 'infrared']) {
        expect(await slugs(`q=${q}`), q).toEqual([SLUG])
      }
      expect(await slugs('q=volcano')).toEqual([])
    })

    it('AC2: ignores accents', async () => {
      expect(await slugs('q=ha%20noi&lang=vi')).toEqual([SLUG])
      expect(await slugs(`q=${encodeURIComponent('Hà Nội')}&lang=vi`)).toEqual([SLUG])
      expect(await slugs(`q=${encodeURIComponent('Hanoï')}&lang=fr`)).toEqual([SLUG])
    })

    it('AC3: treats % and _ literally', async () => {
      expect(await slugs('q=100%25')).toEqual([])
      expect(await slugs('q=_')).toEqual([])
    })

    it('AC4: ORs values within a filter and ANDs across filters', async () => {
      expect(await slugs('difficulty=1,2')).toEqual([SLUG, HUE])
      expect(await slugs('difficulty=2,3')).toEqual([HUE])
      expect(await slugs('difficulty=3')).toEqual([])
      expect(await slugs('age=secondary,primary&difficulty=1')).toEqual([SLUG])
      expect(await slugs('age=primary&difficulty=1')).toEqual([])
    })

    it('AC5: matches cases using any of the chosen devices; unknown slugs match nothing', async () => {
      expect(await slugs('device=speaker,no-such-device')).toEqual([SLUG])
      expect(await slugs('device=no-such-device')).toEqual([])
    })

    it('AC10: still uses at most 3 queries with every filter set', async () => {
      const spy = vi.spyOn(pool, 'query')
      await getPage('?q=sensor&age=secondary,primary&difficulty=1,2,3&device=speaker,gas-sensor')
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    })

    it('AC11: lists devices used by published cases, A–Z', async () => {
      const res = await server.get('/api/devices')
      const body = res.body as { items: { slug: string; name: string; kind: string }[] }
      expect(res.status).toBe(200)
      expect(body.items.map((d) => d.slug).sort()).toEqual([...HANOI_DEVICES, ...HUE_DEVICES].sort())
      const names = body.items.map((d) => d.name)
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
      expect(body.items[0]).toEqual({ slug: expect.any(String), name: expect.any(String), kind: expect.any(String) })
    })
  })

  describe('translations and detail', () => {
    const find = async (lang: string) => (await getPage(`?lang=${lang}`)).body.items[0]

    it('loads the kit and characters', async () => {
      const characters = await pool.query<{ name: string }>(
        `select c->>'name' as name
           from case_study cs, jsonb_array_elements(cs.characters) with ordinality as t(c, o)
          where cs.slug = $1 order by o`,
        [SLUG],
      )
      expect(characters.rows.map((r) => r.name)).toEqual(['Minh', 'Mrs. Lan', 'Bơ'])
    })

    it('returns the case in French and Vietnamese, device names included', async () => {
      const fr = await find('fr')
      expect(fr).toMatchObject({
        name: 'De l\'air frais pour l\'été des examens',
        locationName: 'Hanoï, Viêt Nam',
        kit: { name: 'Butter Bot' },
      })
      expect(fr?.devices[0]).toMatchObject({ slug: 'gas-sensor', name: 'Capteur de gaz', kind: 'sensor' })
      const vi_ = await find('vi')
      expect(vi_).toMatchObject({ name: 'Không khí trong lành cho mùa thi', locationName: 'Hà Nội, Việt Nam' })
      expect(vi_?.devices[0]?.name).toBe('Cảm biến khí')
      expect((await find('en'))?.name).toBe('Fresh air for exam summer')
    })

    it('falls back to English field by field', async () => {
      try {
        await pool.query(
          `update case_study set translations = translations #- '{fr,short_description}' #- '{fr,location_name}'
            where slug = $1`,
          [SLUG],
        )
        await pool.query(
          `update device set translations = translations #- '{fr,name}' where slug = 'gas-sensor'`,
        )
        const fr = await find('fr')
        expect(fr?.name).toBe('De l\'air frais pour l\'été des examens')
        expect(fr?.shortDescription).toMatch(/^Minh studies for the grade 10 exam/)
        expect(fr?.locationName).toBe('Hanoi, Vietnam')
        expect(fr?.devices[0]?.name).toBe('Gas sensor')
        expect(fr?.devices[1]?.name).not.toBe('Temperature & humidity sensor')
      } finally {
        await seed()
      }
    })

    it('searches the text in the chosen language, ignoring accents', async () => {
      expect(await slugs('q=capteur&lang=fr')).toEqual([SLUG])
      expect(await slugs('q=capteur&lang=en')).toEqual([])
      expect(await slugs('q=khong%20khi&lang=vi')).toEqual([SLUG])
      expect(await slugs('q=fresh%20air&lang=fr')).toEqual([])
    })

    it('lists devices named and sorted in the chosen language', async () => {
      const res = await server.get('/api/devices?lang=fr')
      const items = (res.body as { items: { slug: string; name: string }[] }).items
      expect(items.find((d) => d.slug === 'gas-sensor')?.name).toBe('Capteur de gaz')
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
      const res = await server.get(`/api/case-studies/${SLUG}`)
      expect(res.status).toBe(200)
      const body = res.body as CaseStudyDetail
      expect(body).toMatchObject({
        slug: SLUG,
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
      const fr = (await server.get(`/api/case-studies/${SLUG}?lang=fr`)).body as CaseStudyDetail
      expect(fr.story.setting).toMatch(/^C'est le mois de juin/)
      expect(fr.characters[1]?.name).toBe('Mme Lan')
      expect(fr.devices[0]).toMatchObject({ name: 'Capteur de gaz', purpose: expect.stringMatching(/^Indique à Bơ/) })

      try {
        await pool.query(
          `update case_study set translations = translations #- '{vi,mission}' where slug = $1`,
          [SLUG],
        )
        const vi_ = (await server.get(`/api/case-studies/${SLUG}?lang=vi`)).body as CaseStudyDetail
        expect(vi_.name).toBe('Không khí trong lành cho mùa thi')
        expect(vi_.mission).toMatch(/^Make the robot glow/)
      } finally {
        await seed()
      }
    })

    it('detail: returns devices and characters in stored order', async () => {
      const reverse = (column: string) =>
        `${column} = (select jsonb_agg(x order by o desc) from jsonb_array_elements(${column}) with ordinality t(x, o))`
      const before = (await server.get(`/api/case-studies/${SLUG}`)).body as CaseStudyDetail
      try {
        await pool.query(`update case_study set ${reverse('devices')}, ${reverse('characters')} where slug = $1`, [SLUG])
        const after = (await server.get(`/api/case-studies/${SLUG}`)).body as CaseStudyDetail
        expect(after.devices.map((d) => d.slug)).toEqual(before.devices.map((d) => d.slug).reverse())
        expect(after.characters.map((c) => c.name)).toEqual(before.characters.map((c) => c.name).reverse())
        const summary = await find('en')
        expect(summary?.devices.map((d) => d.slug)).toEqual(before.devices.map((d) => d.slug).reverse())
      } finally {
        await seed()
      }
    })

    it('detail: falls back per field for a character', async () => {
      try {
        await pool.query(
          `update case_study set characters = characters #- '{1,translations,fr,role}' where slug = $1`,
          [SLUG],
        )
        const fr = (await server.get(`/api/case-studies/${SLUG}?lang=fr`)).body as CaseStudyDetail
        expect(fr.characters[1]).toMatchObject({ name: 'Mme Lan', role: 'Minh\'s mother' })
      } finally {
        await seed()
      }
    })

    it('detail: 404 for drafts and unknown slugs, 400 for a bad language', async () => {
      const notFound = async (slug: string) => {
        const res = await server.get(`/api/case-studies/${slug}`)
        expect(res.status, slug).toBe(404)
        expect(res.body).toEqual({ error: 'Case study not found' })
      }
      for (const slug of ['no-such-case', '..%2Fetc']) await notFound(slug)
      await asDraft(() => notFound(SLUG))
      expect((await server.get(`/api/case-studies/${SLUG}?lang=de`)).status).toBe(400)
    })

    it('detail: uses at most 3 queries', async () => {
      const spy = vi.spyOn(pool, 'query')
      await server.get(`/api/case-studies/${SLUG}?lang=fr`)
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    })
  })

  describe('cover image', () => {
    it('is stored once and served from the database', async () => {
      await runSqlFiles(pool, await listSqlFiles('seed'))
      const { rows } = await pool.query<{ n: number }>('select count(*)::int as n from case_study_image')
      expect(rows[0]?.n).toBe(1)

      const { body } = await getPage()
      const url = body.items[0]?.coverImage.url ?? ''
      const res = await server.getBytes(url)
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toBe('image/jpeg')
      expect(res.bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
      const sha = createHash('sha256').update(res.bytes).digest('hex')
      expect(url.endsWith(`?v=${sha.slice(0, 12)}`)).toBe(true)
      expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    })

    it('404s for unknown cases and drafts', async () => {
      expect((await server.getBytes('/api/case-studies/no-such-case/images/cover')).status).toBe(404)
      await pool.query(`update case_study set status = 'draft' where slug = $1`, [SLUG])
      try {
        expect((await server.getBytes(`/api/case-studies/${SLUG}/images/cover`)).status).toBe(404)
      } finally {
        await pool.query(`update case_study set status = 'published' where slug = $1`, [SLUG])
      }
    })
  })
})
