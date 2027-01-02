import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import {
  type AdminContentSummary,
  type AdminExperiment,
  type AdminExperimentInput,
} from '../types/admin.js'
import { type ApiErrorBody } from '../types/errors.js'
import { type ExperimentDetail } from '../types/experiment.js'

const testUrl = process.env.TEST_DATABASE_URL

describe.skipIf(!testUrl)('admin CRUD against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let admin: string

  const cookieFrom = (setCookies: string[]) => {
    const header = setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const signIn = async (email: string, password: string) => {
    const res = await server.post('/api/auth/sign-in', { email, password })
    expect(res.status).toBe(200)
    return { cookie: cookieFrom(res.setCookies), user: (res.body as { user: { isAdmin: boolean } }).user }
  }
  const inputOf = (record: AdminExperiment): AdminExperimentInput => {
    const { coverImageUrl: _url, updatedAt: _at, slug: _slug, ...fields } = record
    return fields
  }
  const getExperiment = async (slug: string) => {
    const res = await server.get(`/api/admin/experiments/${slug}`, { cookie: admin })
    expect(res.status).toBe(200)
    return res.body as AdminExperiment
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    // The seeds are safe to run twice: the admin stays one admin.
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    const signedIn = await signIn('admin@gmail.com', 'password')
    expect(signedIn.user.isAdmin).toBe(true)
    admin = signedIn.cookie
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('needs an admin: 401 signed out, 403 for a learner', async () => {
    expect((await server.get('/api/admin/experiments')).status).toBe(401)
    expect((await server.delete('/api/admin/experiments/mini-volcano')).status).toBe(401)

    const res = await server.post('/api/auth/sign-up', {
      nickname: 'Minh', email: 'minh@example.com', password: 'password123', lang: 'vi', ageGroup: 'secondary',
    })
    const learner = cookieFrom(res.setCookies)
    expect((res.body as { user: { isAdmin: boolean } }).user.isAdmin).toBe(false)
    expect((await server.get('/api/admin/case-studies', { cookie: learner })).status).toBe(403)
    expect((await server.put('/api/admin/experiments/mini-volcano', {}, { cookie: learner })).status).toBe(403)
    expect((await server.delete('/api/admin/experiments/mini-volcano', { cookie: learner })).status).toBe(403)
    expect((await server.get('/api/experiments/mini-volcano')).status).toBe(200)
  })

  it('refuses admin routes for a bearer session, even for an admin', async () => {
    const res = await server.post(
      '/api/auth/sign-in',
      { email: 'admin@gmail.com', password: 'password' },
      { headers: { 'x-session-transport': 'bearer' } },
    )
    const { token } = res.body as { token: string }
    const bearer = { headers: { authorization: `Bearer ${token}` } }

    const refused = await server.get('/api/admin/case-studies', bearer)
    expect(refused.status).toBe(403)
    const error = (refused.body as ApiErrorBody).error
    expect(error.code).toBe('forbidden')
    expect(error.message).toBe('Admin tools are only on the web')
    expect((await server.get('/api/admin/experiments', bearer)).status).toBe(403)
  })

  it('lets the same admin in with the cookie', async () => {
    expect((await server.get('/api/admin/case-studies', { cookie: admin })).status).toBe(200)
  })

  it('lists every experiment, and no case studies while none are seeded', async () => {
    const experiments = await server.get('/api/admin/experiments', { cookie: admin })
    const slugs = (experiments.body as { items: AdminContentSummary[] }).items.map((i) => i.slug)
    expect(slugs).toHaveLength(34)
    expect(slugs).toEqual(expect.arrayContaining(['mini-volcano', 'floating-egg', 'milk-plastic', 'iodine-clock']))
    const cases = await server.get('/api/admin/case-studies', { cookie: admin })
    expect(cases.body).toEqual({ items: [] })
    expect((await server.get('/api/admin/case-studies/hanoi-study-room', { cookie: admin })).status).toBe(404)
  })

  it('edits an experiment, and the public page shows the change', async () => {
    const volcano = await getExperiment('mini-volcano')
    expect(volcano.coverImageUrl).toMatch(/^\/api\/admin\/experiments\/mini-volcano\/cover\?v=/)

    const res = await server.put(
      '/api/admin/experiments/mini-volcano',
      { ...inputOf(volcano), estimatedMinutes: volcano.estimatedMinutes + 5 },
      { cookie: admin },
    )
    expect(res.status).toBe(200)
    expect((res.body as AdminExperiment).estimatedMinutes).toBe(volcano.estimatedMinutes + 5)
    expect((res.body as AdminExperiment).coverImageUrl).toBe(volcano.coverImageUrl)
    const page = await server.get('/api/experiments/mini-volcano')
    expect((page.body as ExperimentDetail).estimatedMinutes).toBe(volcano.estimatedMinutes + 5)

    await server.put('/api/admin/experiments/mini-volcano', inputOf(volcano), { cookie: admin })
  })

  it('refuses bad input and broken content rules, keeps the slug, and changes nothing', async () => {
    const volcano = await getExperiment('mini-volcano')
    const put = (body: unknown) => server.put('/api/admin/experiments/mini-volcano', body, { cookie: admin })

    const missing = await put({ ...inputOf(volcano), name: '' })
    expect(missing.status).toBe(422)
    expect((missing.body as ApiErrorBody).error).toMatchObject({
      code: 'validation_failed',
      details: [expect.objectContaining({ field: 'name', code: 'invalid' })],
    })

    const unknownMaterial = await put({
      ...inputOf(volcano),
      materials: [...volcano.materials, { material: 'unobtainium', amount: null }],
    })
    expect(unknownMaterial.status).toBe(422)
    expect((unknownMaterial.body as ApiErrorBody).error.details).toEqual([
      expect.objectContaining({ field: `materials[${volcano.materials.length}].material`, code: 'content_rule' }),
    ])

    // The slug isn't input: an update keeps it, whatever the body says.
    const renamed = await put({ ...inputOf(volcano), slug: 'rainbow-milk' })
    expect(renamed.status).toBe(200)
    expect((renamed.body as AdminExperiment).slug).toBe('mini-volcano')

    expect({ ...(await getExperiment('mini-volcano')), updatedAt: '' }).toEqual({ ...volcano, updatedAt: '' })
  })

  it('deletes an experiment and creates it again, cover included', async () => {
    const milk = await getExperiment('rainbow-milk')
    const cover = await server.getBytes(milk.coverImageUrl ?? '', { headers: { cookie: admin } })
    expect(cover.status).toBe(200)
    expect(cover.headers.get('cache-control')).toMatch(/^private/)

    expect((await server.delete('/api/admin/experiments/rainbow-milk', { cookie: admin })).status).toBe(204)
    expect((await server.get('/api/experiments/rainbow-milk')).status).toBe(404)
    expect((await server.delete('/api/admin/experiments/rainbow-milk', { cookie: admin })).status).toBe(404)

    const created = await server.post(
      '/api/admin/experiments',
      {
        ...inputOf(milk),
        cover: { type: cover.headers.get('content-type'), data: cover.bytes.toString('base64') },
      },
      { cookie: admin },
    )
    expect(created.status).toBe(201)
    const { updatedAt: _a, ...before } = milk
    const { updatedAt: _b, ...after } = created.body as AdminExperiment
    expect(after).toEqual(before)
    expect((await server.get('/api/experiments/rainbow-milk')).status).toBe(200)
  })

  it('checks a case study against the Device Hub before saving it', async () => {
    const res = await server.post(
      '/api/admin/case-studies',
      {
        status: 'draft',
        name: 'x',
        shortDescription: 'x',
        storySetting: 'x',
        storyProblem: 'x',
        storyStakes: 'x',
        realWorldNote: null,
        mission: 'x',
        coverImageAlt: 'x',
        locationName: 'x',
        countryCode: 'VN',
        domain: 'smart_home',
        ageGroup: 'primary',
        difficulty: 1,
        estimatedMinutes: 10,
        kitSlug: null,
        outputImageUrl: null,
        outputImageAlt: null,
        translations: {},
        characters: [],
        devices: [{ device: 'not-on-the-hub', quantity: 1, purpose: null }],
        practice: { start: [], goal: [] },
      },
      { cookie: admin },
    )
    expect(res.status).toBe(422)
    expect((res.body as ApiErrorBody).error.details[0]?.field).toBe('devices[0].device')
    expect((await server.get('/api/admin/case-studies', { cookie: admin })).body).toEqual({ items: [] })
  })

  it('makes a new record\'s slug from its name, unique in its table', async () => {
    const milk = await getExperiment('rainbow-milk')
    const create = (name: string) => server.post('/api/admin/experiments', { ...inputOf(milk), name, status: 'draft' }, { cookie: admin })

    const again = await create('Rainbow milk')
    expect(again.status).toBe(201)
    expect((again.body as AdminExperiment).slug).toBe('rainbow-milk-2')
    const vi = await create('Sữa cầu vồng!')
    expect((vi.body as AdminExperiment).slug).toBe('sua-cau-vong')

    for (const slug of ['rainbow-milk-2', 'sua-cau-vong']) {
      expect((await server.delete(`/api/admin/experiments/${slug}`, { cookie: admin })).status).toBe(204)
    }
  })

  it('lists a lab-shelf hub object as a material, with its quantity and unit, making its material row', async () => {
    // Every lab-shelf object has its material in the seeds, so take one away first.
    await pool.query('delete from material where slug = $1', ['sugar'])
    const milk = await getExperiment('rainbow-milk')
    const res = await server.put(
      '/api/admin/experiments/rainbow-milk',
      {
        ...inputOf(milk),
        materials: [
          ...milk.materials,
          { material: 'sugar', quantity: 2, unit: 'tbsp', amount: null, translations: { fr: { amount: ' ' } } },
        ],
      },
      { cookie: admin },
    )
    expect(res.status).toBe(200)
    // Empty translations are left out.
    expect((res.body as AdminExperiment).materials.at(-1)).toEqual({ material: 'sugar', quantity: 2, unit: 'tbsp', amount: null })

    const sugar = await pool.query<{ name: string; kind: string; translations: unknown }>(
      'select name, kind, translations from material where slug = $1',
      ['sugar'],
    )
    expect(sugar.rows[0]).toMatchObject({ name: 'Sugar', kind: 'ingredient', translations: { fr: { name: 'Sucre' } } })

    const detail = (await server.get('/api/experiments/rainbow-milk?lang=fr')).body as ExperimentDetail
    expect(detail.materials.at(-1)).toMatchObject({ slug: 'sugar', name: 'Sucre', quantity: 2, unit: 'tbsp', amount: null })
  })

  it('refuses a quantity without a unit, and a material that is on no hub shelf', async () => {
    const milk = await getExperiment('rainbow-milk')
    const put = (materials: unknown[]) =>
      server.put('/api/admin/experiments/rainbow-milk', { ...inputOf(milk), materials }, { cookie: admin })

    const noUnit = await put([{ material: 'water', quantity: 2, unit: null, amount: null }])
    expect(noUnit.status).toBe(422)
    expect((noUnit.body as ApiErrorBody).error.details[0]?.field).toBe('materials[0].quantity')

    const unknown = await put([{ material: 'not-on-the-hub', quantity: null, unit: null, amount: null }])
    expect(unknown.status).toBe(422)
    expect((unknown.body as ApiErrorBody).error.details[0]).toMatchObject({ field: 'materials[0].material', code: 'content_rule' })
  })
})
