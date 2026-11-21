// Runs against a real PostgreSQL test database (TEST_DATABASE_URL, name must end in _test).
// Skipped when TEST_DATABASE_URL is not set.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { pool } from '../db.js'
import { startTestServer } from '../test/http.js'
import { type CaseStudySummary, type Paginated } from '../types/caseStudy.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const testUrl = process.env.TEST_DATABASE_URL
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
      'drop table if exists case_study_device, case_study_character, device, case_study cascade',
    )
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('seed:dev'))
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
    await runSqlFiles(pool, await listSqlFiles('seed:dev'))
    expect(await count()).toEqual(before)

    const real = await pool.query<{ slug: string; characters: number; devices: number }>(
      `select cs.slug,
              (select count(*)::int from case_study_character c where c.case_study_id = cs.id) as characters,
              (select count(*)::int from case_study_device d where d.case_study_id = cs.id) as devices
         from case_study cs where cs.slug in ('siberia-heating', 'tet-cabbage') order by cs.slug`,
    )
    expect(real.rows).toEqual([
      { slug: 'siberia-heating', characters: 2, devices: 4 },
      { slug: 'tet-cabbage', characters: 2, devices: 5 },
    ])
  })

  it.each([
    ['a bad status', `update case_study set status = 'archived' where slug = 'tet-cabbage'`],
    ['difficulty 4', `update case_study set difficulty = 4 where slug = 'tet-cabbage'`],
    ['a name over 80 characters', `update case_study set name = repeat('x', 81) where slug = 'tet-cabbage'`],
    ['a duplicate slug', `update case_study set slug = 'siberia-heating' where slug = 'tet-cabbage'`],
    ['a quantity of 0', `update case_study_device set quantity = 0`],
  ])('AC2: rejects %s', async (_label, sql) => {
    await expect(pool.query(sql)).rejects.toThrow()
  })

  it('AC3: returns page 1 in sort order with the right shape and totals', async () => {
    const { status, body } = await getPage()
    expect(status).toBe(200)
    expect(body.items).toHaveLength(12)
    expect(body).toMatchObject({ page: 1, pageSize: 12, total: 16, totalPages: 2 })
    expect(body.items.slice(0, 3).map((c) => c.slug)).toEqual([
      'siberia-heating',
      'tet-cabbage',
      'filler-case-01',
    ])
    expect(body.items[0]).toEqual({
      id: expect.any(Number),
      slug: 'siberia-heating',
      name: 'Keep warm in Oymyakon',
      shortDescription: expect.any(String),
      coverImage: { url: '/images/cases/siberia-heating.jpg', alt: expect.any(String) },
      locationName: 'Oymyakon, Siberia',
      countryCode: 'RU',
      domain: 'smart_home',
      ageGroup: 'secondary',
      difficulty: 1,
      estimatedMinutes: 30,
      devices: [
        { slug: 'temperature-sensor', name: 'Temperature sensor', kind: 'sensor', quantity: 1 },
        { slug: 'microcontroller', name: 'Microcontroller', kind: 'controller', quantity: 1 },
        { slug: 'relay', name: 'Relay', kind: 'actuator', quantity: 1 },
        { slug: 'electric-heater', name: 'Electric heater', kind: 'actuator', quantity: 1 },
      ],
    })
  })

  it('AC4: never returns or counts drafts', async () => {
    const { body } = await getPage('?pageSize=48')
    expect(body.total).toBe(16)
    expect(body.items.map((c) => c.slug)).not.toContain('filler-draft')
  })

  it('AC5: orders devices by position with quantity, and returns [] for a case without devices', async () => {
    const { body } = await getPage('?pageSize=48')
    const tet = body.items.find((c) => c.slug === 'tet-cabbage')
    expect(tet?.devices.map((d) => [d.slug, d.quantity])).toEqual([
      ['soil-moisture-sensor', 2],
      ['microcontroller', 1],
      ['water-pump', 1],
      ['nutrient-doser', 1],
      ['wifi-gateway', 1],
    ])
    expect(body.items.find((c) => c.slug === 'filler-case-01')?.devices).toEqual([])
  })

  it('AC6: pages with a custom size, and returns an empty page past the end', async () => {
    const all = (await getPage('?pageSize=48')).body.items.map((c) => c.slug)
    const page2 = await getPage('?page=2&pageSize=5')
    expect(page2.body.items.map((c) => c.slug)).toEqual(all.slice(5, 10))
    expect(page2.body).toMatchObject({ page: 2, pageSize: 5, total: 16, totalPages: 4 })

    const past = await getPage('?page=99')
    expect(past.status).toBe(200)
    expect(past.body).toEqual({ items: [], page: 99, pageSize: 12, total: 16, totalPages: 2 })
  })

  it('AC9: uses at most 3 queries for any page size', async () => {
    for (const size of [1, 12, 48]) {
      const spy = vi.spyOn(pool, 'query')
      await getPage(`?pageSize=${size}`)
      expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
      spy.mockRestore()
    }
  })
})
