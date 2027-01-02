import { createHash } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { pool } from './pool.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type Paginated } from '../types/caseStudy.js'
import {
  type ExperimentDetail,
  type ExperimentSummary,
  MATERIAL_VIEWS,
  type MaterialOption,
} from '../types/experiment.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const testUrl = process.env.TEST_DATABASE_URL

const SLUG = 'mini-volcano'
const VOLCANO_MATERIALS = ['bottle-or-cup', 'baking-soda', 'food-colouring', 'dish-soap', 'vinegar']
const PAGE_SIZE = 12
// Seed order: the 4 first experiments, then the 30 of docs/experiments/005-thirty-experiments.md by age level.
const PRIMARY = [
  'mini-volcano', 'red-cabbage-indicator', 'elephant-toothpaste', 'rainbow-milk',
  'floating-egg', 'pepper-runaway', 'oobleck', 'dancing-raisins', 'balloon-blow-up',
  'lava-lamp', 'liquid-tower', 'fizzing-chalk', 'rubber-egg', 'sleepy-powders',
]
const SECONDARY = [
  'milk-plastic', 'epsom-crystals', 'rock-candy', 'hungry-yeast', 'turmeric-message',
  'lemon-ink', 'marker-colours', 'shiny-copper', 'cold-reaction', 'salt-and-ice',
]
const HIGH_SCHOOL = [
  'vitamin-c-titration', 'vinegar-titration', 'catalyst-race', 'surface-area', 'lemon-battery',
  'when-iron-rusts', 'splitting-water', 'egg-osmosis', 'buffer-challenge', 'iodine-clock',
]
const PUBLISHED = [...PRIMARY, ...SECONDARY, ...HIGH_SCHOOL]
const WITH_VINEGAR = [
  'mini-volcano', 'red-cabbage-indicator', 'balloon-blow-up', 'lava-lamp', 'fizzing-chalk', 'rubber-egg',
  'milk-plastic', 'shiny-copper', 'vinegar-titration', 'buffer-challenge',
]
// Baking soda or its solution, in French.
const WITH_BICARBONATE = [
  'mini-volcano', 'red-cabbage-indicator', 'balloon-blow-up', 'lava-lamp', 'sleepy-powders',
  'turmeric-message', 'cold-reaction', 'vinegar-titration', 'splitting-water', 'buffer-challenge',
]
// The materials used by the published experiments: every material the seeds hold.
const PUBLISHED_MATERIALS = 53


describe.skipIf(!testUrl)('experiments against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const getPage = async (qs = '') => {
    const res = await server.get(`/api/experiments${qs}`)
    return { status: res.status, body: res.body as Paginated<ExperimentSummary> }
  }
  const slugs = async (qs: string) => {
    const { status, body } = await getPage(`?pageSize=48&${qs}`)
    expect(status).toBe(200)
    expect(body.total).toBe(body.items.length)
    return body.items.map((e) => e.slug)
  }
  const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))
  const asDraft = async (check: () => Promise<void>) => {
    await pool.query(`update experiment set status = 'draft' where slug = $1`, [SLUG])
    try {
      await check()
    } finally {
      await pool.query(`update experiment set status = 'published' where slug = $1`, [SLUG])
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
        await pool.query<{ experiments: number; materials: number; links: number; steps: number; translations: number }>(
          `select (select count(*)::int from experiment) as experiments,
                  (select count(*)::int from material) as materials,
                  (select sum(jsonb_array_length(materials))::int from experiment) as links,
                  (select sum(jsonb_array_length(steps))::int from experiment) as steps,
                  (select count(*)::int from experiment e, jsonb_array_elements(e.steps) s,
                          jsonb_object_keys(s->'translations') k) as translations`,
        )
      ).rows[0]
    const before = await count()
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await seed()
    expect(await count()).toEqual(before)
    expect(before).toEqual({ experiments: 34, materials: 53, links: 176, steps: 124, translations: 248 })
  })

  it.each([
    ['a bad topic', `update experiment set topic = 'magic' where slug = '${SLUG}'`],
    ['a bad status', `update experiment set status = 'archived' where slug = '${SLUG}'`],
    ['difficulty 4', `update experiment set difficulty = 4 where slug = '${SLUG}'`],
    ['a name over 80 characters', `update experiment set name = repeat('x', 81) where slug = '${SLUG}'`],
    ['a bad material kind', `update material set kind = 'tool' where slug = 'vinegar'`],
  ])('AC2: rejects %s', async (_label, sql) => {
    await expect(pool.query(sql)).rejects.toThrow()
  })

  it('AC3: returns page 1 in sort order with the right shape and totals, without drafts', async () => {
    const { status, body } = await getPage()
    expect(status).toBe(200)
    expect(body.items.map((i) => i.slug)).toEqual(PUBLISHED.slice(0, PAGE_SIZE))
    expect(body).toMatchObject({ page: 1, pageSize: PAGE_SIZE, total: 34, totalPages: 3 })
    expect(body.items[0]).toEqual({
      id: expect.any(Number),
      slug: 'mini-volcano',
      name: 'Mini volcano',
      shortDescription: 'Mix baking soda and vinegar in a bottle and watch coloured foam "lava" pour out.',
      coverImage: {
        url: expect.stringMatching(/^\/api\/experiments\/mini-volcano\/images\/cover\?v=[0-9a-f]{12}$/),
        alt: 'A bottle overflowing with coloured foam on a tray',
      },
      topic: 'acid_base',
      ageGroup: 'primary',
      difficulty: 1,
      estimatedMinutes: 15,
      stepCount: 3,
      materials: [
        { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment' },
        { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient' },
        { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient' },
        { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient' },
        { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient' },
      ],
    })
    await asDraft(async () => {
      expect(await slugs('')).toEqual(PUBLISHED.slice(1))
      expect(await slugs('q=vinegar')).toEqual(WITH_VINEGAR.slice(1))
      const materials = ((await server.get('/api/materials')).body as { items: MaterialOption[] }).items
      expect(materials).toHaveLength(PUBLISHED_MATERIALS)
    })
  })

  it('AC4: searches ignoring case and accents, in the chosen language', async () => {
    expect(await slugs('q=vinegar')).toEqual(WITH_VINEGAR)
    expect(await slugs('q=VINEGAR')).toEqual(WITH_VINEGAR)
    expect(await slugs('q=giam&lang=vi')).toEqual(WITH_VINEGAR)
    expect(await slugs('q=vinaigre&lang=fr')).toEqual(WITH_VINEGAR)
    expect(await slugs(`q=${encodeURIComponent('giấm')}&lang=vi`)).toEqual(WITH_VINEGAR)
    expect(await slugs('q=bicarbonate&lang=fr')).toEqual(WITH_BICARBONATE)
    expect(await slugs('q=bicarbonate&lang=en')).toEqual([])
    expect(await slugs('q=100%25')).toEqual([])
    expect(await slugs('q=draft')).toEqual([])
  })

  it('AC5: combines filters', async () => {
    expect(await slugs('material=vinegar,unknown-thing')).toEqual(WITH_VINEGAR)
    expect(await slugs('material=unknown-thing')).toEqual([])
    expect(await slugs('age=primary,secondary&difficulty=1,2')).toEqual([...PRIMARY, ...SECONDARY])
    expect(await slugs('age=primary&difficulty=2')).toEqual(['elephant-toothpaste', 'lava-lamp', 'liquid-tower', 'rubber-egg'])
    expect(await slugs('age=secondary&difficulty=1')).toEqual(['turmeric-message', 'marker-colours'])
    expect(await slugs('age=high_school&difficulty=1')).toEqual([])
  })

  it('AC6: returns translated text with English fallback', async () => {
    const vi_ = (await getPage('?lang=vi')).body.items
    expect(vi_[0]).toMatchObject({ name: 'Núi lửa mini', coverImage: { alt: 'Chai trào bọt màu trên một chiếc khay' } })
    expect(vi_[0]?.materials.map((m) => m.name)).toEqual([
      'Chai/cốc',
      'Baking soda',
      'Phẩm màu thực phẩm',
      'Nước rửa chén',
      'Giấm',
    ])
    expect((await getPage('?lang=fr')).body.items[0]?.name).toBe('Mini volcan')

    try {
      await pool.query(
        `update experiment set translations = translations #- '{fr,short_description}' where slug = $1`,
        [SLUG],
      )
      await pool.query(
        `update material set translations = translations #- '{fr,name}' where slug = 'vinegar'`,
      )
      const fr = (await getPage('?lang=fr')).body.items[0]
      expect(fr?.name).toBe('Mini volcan')
      expect(fr?.shortDescription).toBe('Mix baking soda and vinegar in a bottle and watch coloured foam "lava" pour out.')
      expect(fr?.materials.map((m) => m.name)).toContain('Vinegar')
      expect(fr?.materials.map((m) => m.name)).toContain('Bicarbonate de soude')
    } finally {
      await seed()
    }
  })

  it.each(['q=' + 'x'.repeat(101), 'age=adult', 'difficulty=4', 'lang=de', 'page=0', 'pageSize=49'])(
    'AC7: rejects %s with 400',
    async (qs) => {
      const res = await server.get(`/api/experiments?${qs}`)
      expect(res.status).toBe(400)
      expect(res.body).toEqual({ error: { code: 'bad_request', message: expect.any(String), details: [] } })
    },
  )

  it('AC8: uses at most 3 queries, and lists only materials of published experiments A–Z', async () => {
    const spy = vi.spyOn(pool, 'query')
    await getPage('?q=water&age=primary,secondary&difficulty=1,2,3&material=dish-soap,vinegar&lang=fr')
    expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
    spy.mockRestore()

    const res = await server.get('/api/materials')
    const items = (res.body as { items: MaterialOption[] }).items
    expect(res.status).toBe(200)
    expect(items).toHaveLength(PUBLISHED_MATERIALS)
    const names = items.map((m) => m.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
    expect((await server.get('/api/materials?lang=de')).status).toBe(400)
  })

  describe('detail', () => {
    const getDetail = async (slug: string, qs = '') => {
      const res = await server.get(`/api/experiments/${slug}${qs}`)
      return { status: res.status, body: res.body as ExperimentDetail }
    }

    it('AC1: adds the safety notes, again without duplicates', async () => {
      const count = async () =>
        (
          await pool.query<{ notes: number; translations: number }>(
            `select jsonb_array_length(e.safety) as notes,
                    (select count(*)::int from jsonb_array_elements(e.safety) s,
                            jsonb_object_keys(s->'translations') k) as translations
               from experiment e where e.slug = 'mini-volcano'`,
          )
        ).rows[0]
      const before = await count()
      expect(before).toEqual({ notes: 4, translations: 8 })
      await runSqlFiles(pool, await listSqlFiles('migrate'))
      await seed()
      expect(await count()).toEqual(before)
    })

    it('returns materials, steps and safety in stored order', async () => {
      const reverse = (column: string) =>
        `${column} = (select jsonb_agg(x order by o desc) from jsonb_array_elements(${column}) with ordinality t(x, o))`
      const before = (await getDetail(SLUG)).body
      try {
        await pool.query(
          `update experiment set ${reverse('materials')}, ${reverse('steps')}, ${reverse('safety')} where slug = $1`,
          [SLUG],
        )
        const after = (await getDetail(SLUG)).body
        expect(after.materials.map((m) => m.slug)).toEqual(before.materials.map((m) => m.slug).reverse())
        expect(after.steps).toEqual(before.steps.map((s) => s.text).reverse().map((text, i) => ({ position: i + 1, text })))
        expect(after.safety).toEqual(before.safety.map((s) => s.text).reverse().map((text, i) => ({ position: i + 1, text })))
        const summary = (await getPage()).body.items[0]
        expect(summary?.materials.map((m) => m.slug)).toEqual(before.materials.map((m) => m.slug).reverse())
      } finally {
        await seed()
      }
    })

    it('handles an experiment with no steps', async () => {
      try {
        await pool.query(`update experiment set steps = '[]' where slug = $1`, [SLUG])
        expect((await getPage()).body.items[0]?.stepCount).toBe(0)
        expect((await getDetail(SLUG)).body.steps).toEqual([])
      } finally {
        await seed()
      }
    })

    it('AC2: returns every field of the mini volcano', async () => {
      const { status, body } = await getDetail('mini-volcano')
      expect(status).toBe(200)
      expect(body).toMatchObject({
        slug: 'mini-volcano',
        name: 'Mini volcano',
        topic: 'acid_base',
        ageGroup: 'primary',
        difficulty: 1,
        estimatedMinutes: 15,
        needsAdult: false,
        hasLab: true,
        learnerCount: 0,
        myStatus: null,
      })
      expect(body.phenomenon).toMatch(/^The foam "lava" rises/)
      // All 6 views, drawn from the Device Hub object's model.
      const views = (material: string) =>
        MATERIAL_VIEWS.map((view) => ({
          view,
          url: expect.stringMatching(new RegExp(`^/api/device-hub/${material}/images/${view}\\?v=[0-9a-f]{12}$`)),
        }))
      expect(body.materials).toEqual([
        { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment', quantity: null, unit: null, amount: null, images: views('bottle-or-cup') },
        { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient', quantity: null, unit: null, amount: '2–3 tablespoons', images: views('baking-soda') },
        { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient', quantity: null, unit: null, amount: 'A few drops', images: views('food-colouring') },
        { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient', quantity: null, unit: null, amount: 'A little', images: views('dish-soap') },
        { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient', quantity: null, unit: null, amount: null, images: views('vinegar') },
      ])
      expect(body.steps.map((s) => s.position)).toEqual([1, 2, 3])
      expect(body.safety).toHaveLength(4)
      expect(body.safety[0]).toEqual({ position: 1, text: 'Do it on a tray or in the sink: the foam spills over.' })
      expect(body).not.toHaveProperty('stepCount')
    })

    it('AC3: translates every field, with English fallback', async () => {
      const fr = (await getDetail('mini-volcano', '?lang=fr')).body
      expect(fr.name).toBe('Mini volcan')
      expect(fr.phenomenon).toMatch(/^La « lave »/)
      expect(fr.materials[1]).toMatchObject({ name: 'Bicarbonate de soude', amount: '2 à 3 cuillères à soupe' })
      expect(fr.steps[2]?.text).toBe('Verse doucement le vinaigre.')
      expect(fr.safety[2]?.text).toBe('Ne bois pas et ne goûte pas le mélange.')

      const vi_ = (await getDetail('mini-volcano', '?lang=vi')).body
      expect(vi_.name).toBe('Núi lửa mini')
      expect(vi_.safety[0]?.text).toBe('Làm trên khay hoặc trong bồn rửa: bọt sẽ trào ra ngoài.')
      expect(vi_.materials[4]).toMatchObject({ name: 'Giấm', amount: null })

      try {
        await pool.query(
          `update experiment set safety = safety #- '{1,translations,fr}' where slug = $1`,
          [SLUG],
        )
        const partial = (await getDetail(SLUG, '?lang=fr')).body
        expect(partial.safety.map((s) => s.text)).toEqual([
          'Fais-le sur un plateau ou dans l\'évier : la mousse déborde.',
          'Keep the vinegar away from your eyes. If it splashes, rinse with water.',
          'Ne bois pas et ne goûte pas le mélange.',
          'Le colorant peut tacher : mets de vieux vêtements.',
        ])
      } finally {
        await seed()
      }
    })

    it('says when an experiment has no virtual lab', async () => {
      const without = []
      for (const slug of PUBLISHED) if (!(await getDetail(slug)).body.hasLab) without.push(slug)
      expect(without).toEqual(['lemon-ink', 'lemon-battery'])
    })

    it('AC2: returns needsAdult when it is set', async () => {
      try {
        await pool.query(`update experiment set needs_adult = true where slug = $1`, [SLUG])
        expect((await getDetail(SLUG)).body.needsAdult).toBe(true)
      } finally {
        await pool.query(`update experiment set needs_adult = false where slug = $1`, [SLUG])
      }
    })

    const notFound = async (slug: string) => {
      const res = await server.get(`/api/experiments/${slug}`)
      expect(res.status, slug).toBe(404)
      expect(res.body).toEqual({ error: { code: 'not_found', message: 'Experiment not found', details: [] } })
    }

    it.each(['no-such-experiment', '..%2Fetc', 'Mini-Volcano'])('AC4: returns 404 for %s', notFound)

    it('AC4: returns 404 for a draft', async () => {
      await asDraft(() => notFound(SLUG))
    })

    it('AC4: rejects lang=de with 400', async () => {
      expect((await getDetail('mini-volcano', '?lang=de')).status).toBe(400)
    })

    it('AC5: uses at most 5 queries', async () => {
      const spy = vi.spyOn(pool, 'query')
      await getDetail('mini-volcano', '?lang=fr')
      expect(spy.mock.calls.length).toBeLessThanOrEqual(5)
      spy.mockRestore()
    })
  })

  describe('images', () => {
    const detail = async () => (await server.get(`/api/experiments/${SLUG}`)).body as ExperimentDetail
    const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')

    it('stores every cover once, even after seeding again', async () => {
      await seed()
      const { rows } = await pool.query<{ covers: number }>(
        `select count(*)::int as covers from experiment where cover_image is not null`,
      )
      expect(rows[0]).toEqual({ covers: 34 })
    })

    it('gives every material on the Device Hub its 6 views, front-right first', async () => {
      const { materials } = await detail()
      expect(materials.map((m) => m.slug).sort()).toEqual([...VOLCANO_MATERIALS].sort())
      for (const m of materials) {
        expect(m.images.map((i) => i.view), m.slug).toEqual([...MATERIAL_VIEWS])
        for (const i of m.images) expect(i.url).toMatch(new RegExp(`^/api/device-hub/${m.slug}/images/${i.view}\\?v=[0-9a-f]{12}$`))
      }
    })

    it('serves the cover from the database, cached by version', async () => {
      const { coverImage } = await detail()
      const res = await server.getBytes(coverImage.url)
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toBe('image/jpeg')
      expect(res.bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
      expect(coverImage.url.endsWith(`?v=${sha(res.bytes).slice(0, 12)}`)).toBe(true)
      expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
      expect(res.headers.get('etag')).toBe(`"${sha(res.bytes)}"`)

      const unversioned = await server.getBytes(`/api/experiments/${SLUG}/images/cover`)
      expect(unversioned.headers.get('cache-control')).toBe('public, no-cache')
      const again = await server.getBytes(coverImage.url, { headers: { 'if-none-match': `"${sha(res.bytes)}"` } })
      expect(again.status).toBe(304)
    })

    it('draws each material view from the hub model as SVG, cached by version and locked down', async () => {
      for (const m of (await detail()).materials) {
        for (const i of m.images) {
          const res = await server.getBytes(i.url)
          expect(res.status, i.url).toBe(200)
          expect(res.headers.get('content-type')).toMatch(/^image\/svg\+xml/)
          expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
          expect(res.headers.get('x-content-type-options')).toBe('nosniff')
          expect(res.headers.get('content-security-policy')).toContain('sandbox')
          expect(res.bytes.toString('utf8')).toMatch(/^<svg [^>]*>.*<path id="t_/)
        }
      }
    })

    it('changes the view and its URL when the hub model changes', async () => {
      const url = (await detail()).materials.find((m) => m.slug === 'vinegar')!.images[0]!.url
      const before = (await server.getBytes(url)).bytes.toString('utf8')
      const { rows } = await pool.query<{ model: unknown }>(`select model from hub_device where slug = 'vinegar'`)
      try {
        await pool.query(
          `update hub_device set model = jsonb_set(model, '{parts,0,color}', '"red"') where slug = 'vinegar'`,
        )
        const next = (await detail()).materials.find((m) => m.slug === 'vinegar')!.images[0]!.url
        expect(next).not.toBe(url)
        expect((await server.getBytes(next)).bytes.toString('utf8')).not.toBe(before)
      } finally {
        await pool.query(`update hub_device set model = $1 where slug = 'vinegar'`, [rows[0]!.model])
      }
    })

    it.each([
      '/api/experiments/no-such-experiment/images/cover',
      '/api/experiments/mini-volcano/images/thumbnail',
      '/api/experiments/mini-volcano/materials/vinegar/images/front-right',
      '/api/device-hub/vinegar/images/sideways',
      '/api/device-hub/no-such-thing/images/front-right',
      '/api/device-hub/Vinegar/images/front-right',
      '/api/experiments/Mini-Volcano/images/cover',
    ])('returns 404 for %s', async (path) => {
      expect((await server.getBytes(path)).status).toBe(404)
    })

    it('hides the cover of a draft', async () => {
      await asDraft(async () => {
        expect((await server.getBytes(`/api/experiments/${SLUG}/images/cover`)).status).toBe(404)
      })
    })
  })
})
