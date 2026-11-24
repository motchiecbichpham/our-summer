import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { validateCaseStudy, validateDevice, validateExperiment, validateMaterial, type Catalog } from '../content/validate.js'
import { pool } from '../db.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { loadContentObjects } from './contentObjects.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))

describe.skipIf(!process.env.TEST_DATABASE_URL)('seeded content objects', () => {
  beforeAll(async () => {
    await resetTestDatabase(pool)
    await seed()
  })

  afterAll(async () => {
    await pool.end()
  })

  it('every seeded object passes the validator', async () => {
    const content = await loadContentObjects()
    const catalog: Catalog = {
      deviceSlugs: new Set(content.devices.map((d) => d.slug)),
      materialSlugs: new Set(content.materials.map((m) => m.slug)),
      materialLabs: new Map(content.materials.map((m) => [m.slug, m.lab])),
      labModels: new Set(
        (await pool.query<{ slug: string }>(
          `select d.slug from hub_device d join hub_category c on c.id = d.category_id where c.shelf = 'lab'`,
        )).rows.map((r) => r.slug),
      ),
    }
    expect([
      ...content.caseStudies.flatMap((cs) => validateCaseStudy(cs, catalog)),
      ...content.experiments.flatMap((e) => validateExperiment(e, catalog)),
      ...content.devices.flatMap(validateDevice),
      ...content.materials.flatMap((m) => validateMaterial(m, catalog)),
    ]).toEqual([])
  })

  it('holds the mini volcano lab: every shelf item has lab properties, and one goal reaction', async () => {
    const { experiments, materials } = await loadContentObjects()
    const volcano = experiments.find((e) => e.slug === 'mini-volcano')
    const labs = new Map(materials.map((m) => [m.slug, m.lab]))
    expect(volcano?.practice.items.map((i) => i.material)).toEqual([
      'baking-soda', 'salt', 'vinegar', 'food-colouring', 'dish-soap', 'tablespoon', 'tray', 'bottle-or-cup',
    ])
    for (const item of volcano?.practice.items ?? []) expect(labs.get(item.material)).not.toBeNull()
    expect(volcano?.practice.items.find((i) => i.material === 'salt')?.needed).toBe(false)
    expect(volcano?.practice.reactions.filter((r) => r.is_goal)).toHaveLength(1)
    expect(labs.get('baking-soda')?.measure).toBe('tablespoon')
    expect(labs.get('tablespoon')?.roles).toEqual(['measure', 'stirrer'])
    expect(labs.get('vinegar')?.translations?.fr?.description).toMatch(/acide/)
  })

  it('holds the Hanoi case', async () => {
    const { caseStudies } = await loadContentObjects()
    const hanoi = caseStudies.find((cs) => cs.slug === 'hanoi-study-room')
    expect(hanoi?.devices.map((d) => d.device)).toEqual([
      'gas-sensor',
      'temp-humidity-sensor',
      'motion-sensor',
      'robot-controller',
      'led-module',
      'speaker',
      'ir-module',
    ])
    expect(hanoi?.characters.map((c) => c.name)).toEqual(['Minh', 'Mrs. Lan', 'Bơ'])
    expect(hanoi?.characters[1]?.translations?.fr?.name).toBe('Mme Lan')
    expect(hanoi?.devices[0]?.translations?.vi?.purpose).toBe('Cho Bơ biết không khí trong phòng đang ngột ngạt đến mức nào.')
    expect(hanoi?.practice.start).toHaveLength(5)
    expect(hanoi?.practice.goal).toHaveLength(9)
    expect(hanoi?.practice.goal).toContainEqual({
      action: 'insert',
      subject: { device: 'gas-sensor', instance: 1, anchor: null },
      target: { device: 'robot-controller', instance: 1, anchor: 'slot-1' },
    })
    expect(hanoi?.practice.start[0]?.target?.device).toBe('module-panel')
    expect(hanoi?.translations.fr?.name).toBe('De l\'air frais pour l\'été des examens')
    expect(hanoi?.translations.vi?.location_name).toBe('Hà Nội, Việt Nam')
  })

  it('every material image key names one of the experiment\'s materials', async () => {
    const { experiments, devices, materials } = await loadContentObjects()
    const volcano = experiments.find((e) => e.slug === 'mini-volcano')
    expect(volcano?.imageKeys).toContain('cover')
    expect(volcano?.imageKeys.filter((k) => k.startsWith('material/'))).toHaveLength(5)
    const catalog: Catalog = {
      deviceSlugs: new Set(devices.map((d) => d.slug)),
      materialSlugs: new Set(materials.map((m) => m.slug)),
    }
    expect(experiments.flatMap((e) => validateExperiment(e, catalog))).toEqual([])
  })

  it('holds the mini volcano', async () => {
    const { experiments, materials } = await loadContentObjects()
    const volcano = experiments.find((e) => e.slug === 'mini-volcano')
    expect(volcano?.materials.map((m) => m.material)).toEqual([
      'bottle-or-cup',
      'baking-soda',
      'food-colouring',
      'dish-soap',
      'vinegar',
    ])
    expect(volcano?.materials[0]?.amount).toBeNull()
    expect(volcano?.materials[1]?.translations?.fr?.amount).toBe('2 à 3 cuillères à soupe')
    expect(volcano?.steps).toHaveLength(3)
    expect(volcano?.safety).toHaveLength(4)
    for (const note of volcano?.safety ?? []) {
      expect(Object.keys(note.translations ?? {}).sort()).toEqual(['fr', 'vi'])
    }
    expect(volcano?.translations.vi?.name).toBe('Núi lửa mini')
    expect(materials.find((m) => m.slug === 'vinegar')?.translations.vi?.name).toBe('Giấm')
  })

  it('seeding twice gives the same objects', async () => {
    const before = await loadContentObjects()
    await seed()
    expect(await loadContentObjects()).toEqual(before)
  })
})
