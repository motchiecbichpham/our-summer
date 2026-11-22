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
    expect(categories.flatMap((c) => c.devices)).toHaveLength(50)
    expect(categories[0]?.devices[0]).toEqual({
      slug: 'arduino-uno',
      name: 'Arduino Uno',
      role: 'Basic controller, easiest to learn',
      modelledOn: 'Arduino Uno R3',
    })
  })

  it('lists the 20 lab materials on the lab shelf only', async () => {
    const res = await server.get('/api/device-hub?lang=en&shelf=lab')
    expect(res.status).toBe(200)
    const { categories } = res.body as { categories: HubCategory[] }
    expect(categories.map((c) => c.slug)).toEqual(['acids-bases', 'crystals', 'liquids', 'indicators', 'living'])
    const materials = categories.flatMap((c) => c.devices)
    expect(materials).toHaveLength(20)
    expect(materials.map((m) => m.slug)).toContain('red-cabbage-juice')
    expect(categories[0]?.devices[0]).toEqual({
      slug: 'baking-soda',
      name: 'Baking soda',
      role: 'A base: fizzes with acids, releasing CO₂',
      modelledOn: 'Volcano, balloon inflation, pH tests',
    })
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
})
