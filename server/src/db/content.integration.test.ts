import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  validateCaseStudy,
  validateExperiment,
  validateHubDevice,
  validateMaterial,
  validateStarLevels,
  type Catalog,
} from '../content/validate.js'
import { pool } from './pool.js'
import { type HubShelf } from '../types/deviceHub.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { loadContentObjects } from './contentObjects.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'
import { type ExperimentLearning, type ExperimentPractice } from '../content/shapes.js'
import { validateLearning } from '../content/validateLearning.js'
import { benchErrors, benchProblem, isDone, whatIfOutcome, whatIfRules } from '../lab/check.js'
import { WHAT_IFS } from '../lab/fixtures.js'
import { LAB_SPOTS, type LabFact, type LabRules } from '../types/labPractice.js'
import { loadRules } from './labPractice.js'

const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))

/** The Device Hub slugs on one shelf: IoT objects are case devices, lab objects are lab items. */
const hubSlugs = async (shelf: HubShelf) =>
  new Set(
    (await pool.query<{ slug: string }>(
      `select d.slug from hub_device d join hub_category c on c.id = d.category_id where c.shelf = $1`,
      [shelf],
    )).rows.map((r) => r.slug),
  )

const categorySlugs = async (shelf: HubShelf) =>
  new Set((await pool.query<{ slug: string }>(`select slug from hub_category where shelf = $1`, [shelf])).rows.map((r) => r.slug))

/** Every seeded lab as the rules the server plays, with its learning content. */
async function seededLabs(): Promise<{ slug: string; rules: LabRules; learning: ExperimentLearning }[]> {
  const { rows } = await pool.query<{ id: number; slug: string; learning: ExperimentLearning }>(
    `select id, slug, learning from experiment where jsonb_array_length(practice->'goal') > 0 order by slug`,
  )
  return Promise.all(rows.map(async ({ id, slug, learning }) => ({ slug, learning, rules: await loadRules(pool, id) })))
}

/** The bench of a learner who follows the goal rows in order, adding the least or the most of each. */
function benchFromGoal(rules: LabRules, units: 'minUnits' | 'maxUnits'): LabFact[] {
  return rules.goal.flatMap((g, seq): LabFact[] => {
    if (g.action === 'place') {
      const copies = rules.items.find((i) => i.slug === g.subject)?.quantity ?? 1
      return Array.from({ length: copies }, (_, n) => ({
        action: 'place',
        subject: { item: g.subject!, instance: n + 1 },
        target: g.target ? { item: g.target, instance: 1 } : { spot: LAB_SPOTS[n]! },
      }))
    }
    const target = { item: g.target!, instance: g.instance ?? 1 }
    if (g.action === 'stir') return [{ action: 'stir', target, seq: seq + 1 }]
    return [{ action: 'add', subject: { item: g.subject! }, target, units: g[units] ?? 1, seq: seq + 1 }]
  })
}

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
      deviceSlugs: await hubSlugs('iot'),
      materialSlugs: new Set(content.materials.map((m) => m.slug)),
      materialLabs: new Map(content.materials.map((m) => [m.slug, m.lab])),
      labModels: await hubSlugs('lab'),
    }
    expect([
      ...content.caseStudies.flatMap((cs) => validateCaseStudy(cs, catalog)),
      ...content.experiments.flatMap((e) => validateExperiment(e, catalog)),
      ...content.materials.flatMap((m) => validateMaterial(m, catalog)),
    ]).toEqual([])
  })

  it('every lab has learning content that passes its rules, and each What if matches its reference bench', async () => {
    const { rows } = await pool.query<{ slug: string; learning: ExperimentLearning | null; practice: ExperimentPractice }>(
      `select slug, learning, practice from experiment where jsonb_array_length(practice->'goal') > 0 order by slug`,
    )
    expect(rows.length).toBe(32)
    expect(rows.filter((r) => r.learning === null).map((r) => r.slug)).toEqual([])
    expect(rows.flatMap((r) => (r.learning ? validateLearning(r.slug, r.learning, r.practice) : []))).toEqual([])
    // The 4 first labs also have hand-written reference benches, which the client tests share.
    const withBenches = new Set(WHAT_IFS.map((w) => w.slug))
    const seeded = rows.filter((r) => withBenches.has(r.slug)).flatMap((r) =>
      (r.learning?.what_ifs ?? []).map((w) => ({
        slug: r.slug,
        id: w.id,
        change: { remove: w.remove, swap: w.swap },
        watch: w.watch,
        outcome: { effect: w.answer.effect, colourToken: w.answer.colour_token },
      })),
    )
    const key = (w: { slug: string; id: string }) => `${w.slug}/${w.id}`
    expect(seeded.sort((a, b) => key(a).localeCompare(key(b)))).toEqual(
      WHAT_IFS.map(({ slug, id, change, watch, outcome }) => ({ slug, id, change, watch, outcome })).sort((a, b) =>
        key(a).localeCompare(key(b)),
      ),
    )
  })

  it('every lab can be done by following its goal, at the least and at the most units', async () => {
    for (const { slug, rules } of await seededLabs()) {
      for (const units of ['minUnits', 'maxUnits'] as const) {
        const bench = benchFromGoal(rules, units)
        expect({ slug, units, problem: benchProblem(bench, rules), errors: benchErrors(bench, rules), done: isDone(bench, rules) }).toEqual({
          slug, units, problem: null, errors: [], done: true,
        })
      }
    }
  })

  it('every What if ends the way its answer says, and really changes the lab', async () => {
    for (const { slug, rules, learning } of await seededLabs()) {
      for (const { id, remove, swap, watch, answer } of learning.what_ifs) {
        const changed = whatIfRules(rules, { remove, swap })
        const bench = benchFromGoal(changed, 'minUnits')
        expect(rules.goal.some((g) => [...remove, ...swap.map((s) => s.from)].includes(g.subject ?? '')), `${slug}/${id}`).toBe(true)
        expect({ slug, id, problem: benchProblem(bench, changed), outcome: whatIfOutcome(bench, changed, watch) }).toEqual({
          slug, id, problem: null, outcome: { effect: answer.effect, colourToken: answer.colour_token },
        })
      }
    }
  })

  it('has 10 or more experiments for each age level', async () => {
    const { rows } = await pool.query<{ age_group: string; n: number }>(
      `select age_group, count(*)::int as n from experiment where status = 'published' group by age_group`,
    )
    expect(Object.fromEntries(rows.map((r) => [r.age_group, r.n]))).toEqual({ primary: 14, secondary: 10, high_school: 10 })
  })

  it('rejects learning content with two right options', async () => {
    const { rows } = await pool.query<{ learning: ExperimentLearning; practice: ExperimentPractice }>(
      `select learning, practice from experiment where slug = 'mini-volcano'`,
    )
    const { learning, practice } = rows[0]!
    const options = learning.prediction.options.map((o) => ({ ...o, correct: true }))
    const problems = validateLearning('mini-volcano', { ...learning, prediction: { ...learning.prediction, options } }, practice)
    expect(problems.map((p) => p.message)).toContain('must have exactly 1 right option, not 3')
  })

  it('every seeded Device Hub object passes the rule Confirm runs on a new one', async () => {
    const { rows } = await pool.query<{
      slug: string
      shelf: HubShelf
      category: string
      name: string
      role: string
      modelled_on: string
      model: { parts: unknown; markers?: unknown }
      translations: Record<string, Record<string, unknown>>
    }>(
      `select d.slug, c.shelf, c.slug as category, d.name, d.role, d.modelled_on, d.model, d.translations
         from hub_device d join hub_category c on c.id = d.category_id`,
    )
    const shelves = { iot: await categorySlugs('iot'), lab: await categorySlugs('lab'), toy: await categorySlugs('toy') }
    expect(rows.length).toBeGreaterThan(0)
    expect(
      rows.flatMap((r) => validateHubDevice({ ...r, modelledOn: r.modelled_on }, shelves[r.shelf])),
    ).toEqual([])
  })

  it('holds the 8 star levels, each with its toy on the toy shelf', async () => {
    const { rows } = await pool.query<{
      level: number
      min_stars: number
      slug: string
      shelf: string
      tagline: string
      translations: Record<string, Record<string, unknown>>
    }>(
      `select l.level, l.min_stars, d.slug, c.shelf, l.tagline, l.translations
         from star_level l join hub_device d on d.id = l.hub_device_id join hub_category c on c.id = d.category_id`,
    )
    expect(rows.map((r) => r.min_stars).sort((a, b) => a - b)).toEqual([0, 100, 250, 400, 600, 850, 1200, 1600])
    expect(
      validateStarLevels(
        rows.map((r) => ({ level: r.level, minStars: r.min_stars, toySlug: r.slug, toyShelf: r.shelf, tagline: r.tagline, translations: r.translations })),
      ),
    ).toEqual([])
  })

  it('never uses a toy as a lab item or a case device', async () => {
    const toys = await hubSlugs('toy')
    const { experiments, materials, caseStudies } = await loadContentObjects()
    expect(toys.size).toBe(8)
    expect(materials.filter((m) => m.lab && toys.has(m.lab.hub_device)).map((m) => m.slug)).toEqual([])
    expect(caseStudies.flatMap((cs) => cs.devices.filter((d) => toys.has(d.device)))).toEqual([])
    expect(experiments.length).toBeGreaterThan(0)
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

  it('every experiment passes the content check', async () => {
    const { experiments, materials } = await loadContentObjects()
    const catalog: Catalog = {
      deviceSlugs: await hubSlugs('iot'),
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
