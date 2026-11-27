import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { pool } from '../db.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type HubCategory, type HubDeviceDetail } from '../types/deviceHub.js'

describe.skipIf(!process.env.TEST_DATABASE_URL)('the device hub against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('lists every 3D device by category, in order', async () => {
    const res = await server.get('/api/device-hub?lang=en')
    expect(res.status).toBe(200)
    const { categories } = res.body as { categories: HubCategory[] }
    expect(categories.map((c) => c.slug)).toEqual(['brain', 'senses', 'input', 'actuators', 'displays', 'comms', 'power', 'wiring'])
    expect(categories.flatMap((c) => c.devices)).toHaveLength(54)
    expect(categories[0]?.devices[0]).toMatchObject({
      slug: 'arduino-uno',
      name: 'Arduino Uno',
      role: 'Basic controller, easiest to learn',
      modelledOn: 'Arduino Uno R3',
    })
    expect(categories[0]?.devices[0]?.imageUrl).toMatch(
      /^\/api\/device-hub\/arduino-uno\/images\/front-right\?v=[0-9a-f]{12}$/,
    )
  })

  it('lists the 26 lab items on the lab shelf only', async () => {
    const res = await server.get('/api/device-hub?lang=en&shelf=lab')
    expect(res.status).toBe(200)
    const { categories } = res.body as { categories: HubCategory[] }
    expect(categories.map((c) => c.slug)).toEqual(['acids-bases', 'crystals', 'liquids', 'indicators', 'living', 'equipment'])
    const materials = categories.flatMap((c) => c.devices)
    expect(materials).toHaveLength(27)
    expect(materials.map((m) => m.slug)).toContain('red-cabbage-juice')
    expect(materials.map((m) => m.slug)).toContain('hydrogen-peroxide')
    expect(materials.map((m) => m.slug)).toContain('bottle-or-cup')
    expect(materials.map((m) => m.slug)).toContain('tablespoon')
    expect(materials.map((m) => m.slug)).toContain('tray')
    expect(materials.map((m) => m.slug)).toContain('shallow-plate')
    expect(materials.map((m) => m.slug)).toContain('safety-goggles')
    expect(categories[0]?.devices[0]).toMatchObject({
      slug: 'baking-soda',
      name: 'Baking soda',
      role: 'A base: fizzes with acids, releasing CO₂',
      modelledOn: 'Volcano, balloon inflation, pH tests',
    })
    expect(categories[0]?.devices[0]?.imageUrl).toMatch(
      /^\/api\/device-hub\/baking-soda\/images\/front-right\?v=[0-9a-f]{12}$/,
    )
    const iot = (await server.get('/api/device-hub?lang=en&shelf=iot')).body as { categories: HubCategory[] }
    expect(iot.categories.flatMap((c) => c.devices).some((d) => d.slug === 'baking-soda')).toBe(false)
  })

  it('returns one lab material with its shelf and 3D model, translated', async () => {
    const res = await server.get('/api/device-hub/turmeric?lang=vi')
    expect(res.status).toBe(200)
    const material = res.body as HubDeviceDetail
    expect(material.name).toBe('Bột nghệ')
    expect(material.category).toEqual({ slug: 'indicators', name: 'Màu và chất chỉ thị', shelf: 'lab' })
    expect(material.model.parts.some((p) => p.id === 'sifter')).toBe(true)
  })

  it('translates names, roles and categories', async () => {
    const { categories } = (await server.get('/api/device-hub?lang=vi')).body as { categories: HubCategory[] }
    const comms = categories.find((c) => c.slug === 'comms')
    expect(comms?.name).toBe('Truyền thông')
    expect(comms?.devices[0]).toMatchObject({ slug: 'ir-transmitter', name: 'Bộ phát hồng ngoại' })
  })

  it('returns one device with its 3D model', async () => {
    const res = await server.get('/api/device-hub/ir-transmitter?lang=fr')
    expect(res.status).toBe(200)
    const device = res.body as HubDeviceDetail
    expect(device.name).toBe('Émetteur infrarouge')
    expect(device.category).toEqual({ slug: 'comms', name: 'Communication', shelf: 'iot' })
    expect(device.model.parts.length).toBeGreaterThan(10)
    expect(device.model.parts.some((p) => p.id === 'ir-dome')).toBe(true)
  })

  it('rejects a bad language and an unknown device', async () => {
    expect((await server.get('/api/device-hub?lang=de')).status).toBe(400)
    expect((await server.get('/api/device-hub?shelf=kitchen')).status).toBe(400)
    expect((await server.get('/api/device-hub/nope?lang=en')).status).toBe(404)
    expect((await server.get('/api/device-hub/BAD!?lang=en')).status).toBe(404)
  })

  it('gives every backfilled iot device its simulation markers and sim file', async () => {
    // One 015_hub-sim-<slug>.sql seed per backfilled device (written by the figma-3d-object hub-sim-backfill script).
    const slugs = (await listSqlFiles('seed'))
      .map((f) => path.basename(f).match(/^015_hub-sim-(.+)\.sql$/)?.[1])
      .filter((s): s is string => s !== undefined)
    expect(slugs).toHaveLength(50)
    const { rows } = await pool.query<{ slug: string; shelf: string; markers: number | null; expected: number | null }>(
      `select d.slug, c.shelf, jsonb_array_length(d.model->'markers') as markers,
         jsonb_array_length(d.model->'sim'->'pins') + jsonb_array_length(d.model->'sim'->'behaviour') as expected
       from hub_device d join hub_category c on c.id = d.category_id
       where d.slug = any($1)`,
      [slugs],
    )
    expect(rows.map((r) => r.slug).sort()).toEqual([...slugs].sort())
    for (const r of rows) {
      expect(r.shelf, r.slug).toBe('iot')
      expect(r.markers, r.slug).toBeGreaterThan(0)
      // One marker per pin plus one per behaviour entry (see the skill's spec.md).
      expect(r.markers, r.slug).toBe(r.expected)
    }
  })
})
