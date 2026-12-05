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
import { WHAT_IFS } from '../lab/fixtures.js'
import { recapProblems } from '../content/validateRecap.js'
import { type RecapCaption, type RecapCue } from '../types/aiBasics.js'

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
    expect(rows.length).toBe(4)
    expect(rows.filter((r) => r.learning === null).map((r) => r.slug)).toEqual([])
    expect(rows.flatMap((r) => (r.learning ? validateLearning(r.slug, r.learning, r.practice) : []))).toEqual([])
    const seeded = rows.flatMap((r) =>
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

  it('every seeded recap passes the recap rules (docs/specs/ai-lesson-recap.md, T-1)', async () => {
    const { rows } = await pool.query<{
      slug: string
      lang: string
      transcript: string
      duration_seconds: number
      captions: RecapCaption[]
      stops: number[]
      cues: RecapCue[]
      audio_bytes: number
    }>(
      `select al.slug, r.lang, r.transcript, r.duration_seconds, r.captions, r.stops, r.cues, octet_length(r.audio) as audio_bytes
         from ai_lesson_recap r join ai_lesson al on al.id = r.lesson_id order by al.slug, r.lang`,
    )
    const problems = rows.flatMap((r) =>
      recapProblems({
        transcript: r.transcript,
        durationSeconds: r.duration_seconds,
        captions: r.captions,
        stops: r.stops,
        cues: r.cues,
        audioBytes: r.audio_bytes,
      }).map((p) => `${r.slug} ${r.lang}: ${p}`),
    )
    expect(problems).toEqual([])
  })

  it('seeding twice gives the same objects', async () => {
    const before = await loadContentObjects()
    await seed()
    expect(await loadContentObjects()).toEqual(before)
  })
})
