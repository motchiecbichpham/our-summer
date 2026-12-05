import { MATERIAL_UNITS } from '../types/experiment.js'
import { LAB_EFFECTS, LAB_FACT_ACTIONS, LAB_SPOTS, type LabFact } from '../types/labPractice.js'
import { type Fact, type FactEnd, FACT_ACTIONS, TARGET_ACTIONS } from '../types/simulation.js'
import { LIMITS, type LimitKey } from './limits.js'
import {
  CASE_TRANSLATED_FIELDS,
  type CaseStudyObject,
  CHARACTER_FIELDS,
  DEVICE_LINK_FIELDS,
  EXPERIMENT_TRANSLATED_FIELDS,
  type ExperimentObject,
  MATERIAL_FIELDS,
  MATERIAL_LAB_FIELDS,
  type MaterialLab,
  MATERIAL_LINK_FIELDS,
  type MaterialObject,
  TEXT_ITEM_FIELDS,
  TRANSLATION_LANGS,
} from './shapes.js'

/** The most of one material an experiment lists, in its unit. */
export const MATERIAL_QUANTITY_MAX = 1000

export type Problem = { object: string; path: string; message: string }
export type Catalog = {
  /** The Device Hub IoT-shelf slugs: a case device is one of them. */
  deviceSlugs: ReadonlySet<string>
  materialSlugs: ReadonlySet<string>
  /** Each material's lab properties (null: not in the lab). Without it, the lab roles aren't checked. */
  materialLabs?: ReadonlyMap<string, MaterialLab | null>
  /** The Device Hub lab-shelf slugs. Without it, material lab models aren't checked. */
  labModels?: ReadonlySet<string>
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

export type Report = (path: string, message: string) => void

export function reporter(object: string): { problems: Problem[]; report: Report } {
  const problems: Problem[] = []
  return { problems, report: (path, message) => problems.push({ object, path, message }) }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function checkText(report: Report, path: string, value: unknown, limit: LimitKey, nullable: boolean) {
  if (value === null || value === undefined) {
    if (!nullable) report(path, 'is required')
    return
  }
  if (typeof value !== 'string') return report(path, 'must be a string')
  const [min, max] = LIMITS[limit]
  if (value.length < min || value.length > max) report(path, `must be ${min} to ${max} characters long`)
}

export function checkTranslations(
  report: Report,
  path: string,
  translations: unknown,
  fields: Readonly<Record<string, LimitKey>>,
) {
  if (translations === undefined) return
  if (!isObject(translations)) return report(path, 'must be an object')
  for (const [lang, values] of Object.entries(translations)) {
    const langPath = `${path}.${lang}`
    if (!(TRANSLATION_LANGS as readonly string[]).includes(lang)) {
      report(langPath, `is not one of ${TRANSLATION_LANGS.join(', ')}`)
      continue
    }
    if (!isObject(values)) {
      report(langPath, 'must be an object')
      continue
    }
    for (const [field, value] of Object.entries(values)) {
      const limit = fields[field]
      if (!limit) report(`${langPath}.${field}`, 'is not a translated field here')
      else checkText(report, `${langPath}.${field}`, value, limit, false)
    }
  }
}

const limitsFor = <F extends string>(fields: readonly F[], prefix: string) =>
  Object.fromEntries(fields.map((f) => [f, `${prefix}.${f}` as LimitKey]))

function checkSlugList(report: Report, items: { slug: string; path: string }[], known: ReadonlySet<string>, kind: string) {
  const seen = new Set<string>()
  for (const { slug, path } of items) {
    if (!known.has(slug)) report(path, `names no ${kind}: ${slug}`)
    else if (seen.has(slug)) report(path, `lists ${slug} twice`)
    seen.add(slug)
  }
}

function checkEnd(report: Report, path: string, end: FactEnd | undefined, devices: ReadonlySet<string>, subject: boolean) {
  if (!end) return
  if (subject && !devices.has(end.device)) report(`${path}.device`, `is not one of the case devices: ${end.device}`)
  if (!subject && !SLUG.test(end.device)) report(`${path}.device`, 'must be a slug')
  if (!Number.isInteger(end.instance) || end.instance < 1) report(`${path}.instance`, 'must be 1 or more')
  if (end.anchor !== null && !SLUG.test(end.anchor)) report(`${path}.anchor`, 'must be a slug')
}

const normalizeEnd = (end: FactEnd) => ({ device: end.device, instance: end.instance ?? 1, anchor: end.anchor ?? null })
const factKey = (fact: Fact) =>
  JSON.stringify({
    action: fact.action,
    subject: normalizeEnd(fact.subject),
    target: fact.target ? normalizeEnd(fact.target) : null,
  })

function checkFacts(report: Report, path: string, facts: Fact[], caseDevices: ReadonlySet<string>) {
  // Scenery (a module panel, a breadboard) is named only by facts; a wire may start on it.
  const devices = new Set([...caseDevices, ...facts.flatMap((f) => (f.target ? [f.target.device] : []))])
  const seen = new Set<string>()
  facts.forEach((fact, i) => {
    const at = `${path}[${i}]`
    if (!(FACT_ACTIONS as readonly string[]).includes(fact.action)) report(`${at}.action`, `is not a fact action: ${fact.action}`)
    checkEnd(report, `${at}.subject`, fact.subject, devices, true)
    if (TARGET_ACTIONS.includes(fact.action)) {
      if (!fact.target) report(`${at}.target`, `is required for ${fact.action}`)
      else {
        checkEnd(report, `${at}.target`, fact.target, devices, false)
        if (fact.target.anchor === null) report(`${at}.target.anchor`, 'is required')
      }
    } else if (fact.target) {
      report(`${at}.target`, `is not allowed for ${fact.action}`)
    }
    const key = factKey(fact)
    if (seen.has(key)) report(at, 'repeats an earlier fact')
    seen.add(key)
  })
}

export function validateCaseStudy(cs: CaseStudyObject, catalog: Catalog): Problem[] {
  const { problems, report } = reporter(`case_study:${cs.slug}`)
  checkTranslations(report, 'translations', cs.translations, limitsFor(CASE_TRANSLATED_FIELDS, 'case_study'))

  cs.characters.forEach((c, i) => {
    const at = `characters[${i}]`
    checkText(report, `${at}.name`, c.name, 'character.name', false)
    checkText(report, `${at}.role`, c.role, 'character.role', false)
    checkText(report, `${at}.description`, c.description, 'character.description', true)
    checkTranslations(report, `${at}.translations`, c.translations, limitsFor(CHARACTER_FIELDS, 'character'))
  })

  checkSlugList(report, cs.devices.map((d, i) => ({ slug: d.device, path: `devices[${i}].device` })), catalog.deviceSlugs, 'device')
  cs.devices.forEach((d, i) => {
    const at = `devices[${i}]`
    if (!Number.isInteger(d.quantity) || d.quantity < 1) report(`${at}.quantity`, 'must be 1 or more')
    checkText(report, `${at}.purpose`, d.purpose, 'device_link.purpose', true)
    checkTranslations(report, `${at}.translations`, d.translations, limitsFor(DEVICE_LINK_FIELDS, 'device_link'))
  })

  const devices = new Set(cs.devices.map((d) => d.device))
  checkFacts(report, 'practice.start', cs.practice.start, devices)
  checkFacts(report, 'practice.goal', cs.practice.goal, devices)
  return problems
}

export function validateExperiment(e: ExperimentObject, catalog: Catalog): Problem[] {
  const { problems, report } = reporter(`experiment:${e.slug}`)
  checkTranslations(report, 'translations', e.translations, limitsFor(EXPERIMENT_TRANSLATED_FIELDS, 'experiment'))

  checkSlugList(
    report,
    e.materials.map((m, i) => ({ slug: m.material, path: `materials[${i}].material` })),
    catalog.materialSlugs,
    'material',
  )
  e.materials.forEach((m, i) => {
    const at = `materials[${i}]`
    checkText(report, `${at}.amount`, m.amount, 'material_link.amount', true)
    const quantity = m.quantity ?? null
    const unit = m.unit ?? null
    if ((quantity === null) !== (unit === null)) report(at, 'needs both a quantity and a unit, or neither')
    if (quantity !== null && (typeof quantity !== 'number' || !(quantity > 0) || quantity > MATERIAL_QUANTITY_MAX)) {
      report(`${at}.quantity`, `must be more than 0 and at most ${MATERIAL_QUANTITY_MAX}`)
    }
    if (unit !== null && !(MATERIAL_UNITS as readonly string[]).includes(unit)) {
      report(`${at}.unit`, `must be one of ${MATERIAL_UNITS.join(', ')}`)
    }
    checkTranslations(report, `${at}.translations`, m.translations, limitsFor(MATERIAL_LINK_FIELDS, 'material_link'))
  })

  for (const [list, limit] of [['steps', 'step.text'], ['safety', 'safety.text']] as const) {
    e[list].forEach((item, i) => {
      const at = `${list}[${i}]`
      checkText(report, `${at}.text`, item.text, limit, false)
      checkTranslations(report, `${at}.translations`, item.translations, { [TEXT_ITEM_FIELDS[0]]: limit })
    })
  }

  if (e.practice) checkPractice(report, e, catalog)

  return problems
}

export function validateMaterial(m: MaterialObject, catalog: Pick<Catalog, 'materialLabs' | 'labModels'> = {}): Problem[] {
  const { materialLabs, labModels } = catalog
  const { problems, report } = reporter(`material:${m.slug}`)
  checkTranslations(report, 'translations', m.translations, limitsFor(MATERIAL_FIELDS, 'material'))
  // Equipment is real kit a learner handles, so it's catalogued on the hub like the ingredients.
  if (m.kind === 'equipment' && labModels && !labModels.has(m.slug)) {
    report('kind', `is equipment with no Device Hub model on the lab shelf: ${m.slug}`)
  }
  if (m.lab) {
    checkText(report, 'lab.description', m.lab.description, 'material_lab.description', false)
    checkTranslations(report, 'lab.translations', m.lab.translations, limitsFor(MATERIAL_LAB_FIELDS, 'material_lab'))
    if (m.lab.measure && materialLabs && !materialLabs.get(m.lab.measure)?.roles.includes('measure')) {
      report('lab.measure', `names no material with the measure role: ${m.lab.measure}`)
    }
    // Every lab item is drawn with its Device Hub object, so the hub object comes first.
    if (labModels && !labModels.has(m.lab.hub_device)) {
      report('lab.hub_device', `is not on the Device Hub lab shelf: ${m.lab.hub_device}`)
    }
  }
  return problems
}

// The lab rules from docs/specs/experiment-practice.md ("content check"). The database checks each material's
// lab shape and the goal units; this checks the references between them.
function checkPractice(report: Report, e: ExperimentObject, catalog: Catalog) {
  const { items, start, goal, reactions } = e.practice
  checkSlugList(
    report,
    items.map((item, i) => ({ slug: item.material, path: `practice.items[${i}].material` })),
    catalog.materialSlugs,
    'material',
  )
  const quantity = new Map(items.map((item) => [item.material, item.quantity]))
  const labOf = (slug: string | null) => (slug ? (catalog.materialLabs?.get(slug) ?? null) : null)
  // A slug that isn't on the shelf is reported once, by `onShelf`, not again for its role.
  const hasRole = (slug: string | null, role: MaterialLab['roles'][number]) =>
    !catalog.materialLabs || (slug !== null && !quantity.has(slug)) || !!labOf(slug)?.roles.includes(role)
  items.forEach((item, i) => {
    const at = `practice.items[${i}]`
    if (!Number.isInteger(item.quantity) || item.quantity < 1) report(`${at}.quantity`, 'must be 1 or more')
    if (typeof item.needed !== 'boolean') report(`${at}.needed`, 'must be true or false')
    if (catalog.materialLabs && catalog.materialSlugs.has(item.material) && !labOf(item.material)) {
      report(`${at}.material`, `has no lab properties: ${item.material}`)
    }
    const measure = labOf(item.material)?.measure
    if (measure && !quantity.has(measure)) report(`${at}.material`, `needs ${measure}, which isn't on the shelf`)
  })
  const onShelf = (slug: string | null, path: string) => {
    if (slug !== null && !quantity.has(slug)) report(path, `is not on this experiment's shelf: ${slug}`)
  }

  start.forEach((fact: LabFact, i) => {
    const at = `practice.start[${i}]`
    if (fact.action !== 'place') return report(`${at}.action`, 'must be place: a start bench holds no substances')
    onShelf(fact.subject.item, `${at}.subject.item`)
    if ('spot' in fact.target) {
      if (!(LAB_SPOTS as readonly string[]).includes(fact.target.spot)) report(`${at}.target.spot`, 'is not a table spot')
    } else onShelf(fact.target.item, `${at}.target.item`)
  })

  goal.forEach((row, i) => {
    const at = `practice.goal[${i}]`
    if (!Number.isInteger(row.step) || row.step < 1 || row.step > e.steps.length) {
      report(`${at}.step`, `must be one of the experiment's steps (1 to ${e.steps.length})`)
    }
    if (!(LAB_FACT_ACTIONS as readonly string[]).includes(row.action)) report(`${at}.action`, `is not a lab action: ${row.action}`)
    if (row.action === 'stir') {
      if (row.subject !== null) report(`${at}.subject`, 'must be null for stir')
    } else if (!row.subject) report(`${at}.subject`, `is required for ${row.action}`)
    onShelf(row.subject, `${at}.subject`)
    onShelf(row.target, `${at}.target`)
    if (row.action === 'add') {
      if (!hasRole(row.subject, 'substance')) report(`${at}.subject`, 'must be a substance')
      if (!row.target || !hasRole(row.target, 'container')) report(`${at}.target`, 'must be a container')
      if (!Number.isInteger(row.min_units) || (row.min_units ?? 0) < 1) report(`${at}.min_units`, 'must be 1 or more')
    } else if (row.action === 'place' && row.target !== null && !hasRole(row.target, 'surface')) {
      report(`${at}.target`, 'must be a surface, or null for the table')
    } else if (row.action === 'stir' && (!row.target || !hasRole(row.target, 'container'))) {
      report(`${at}.target`, 'must be a container')
    }
    if (row.instance != null) {
      if (row.action === 'place') report(`${at}.instance`, 'must be null for place')
      else if (!Number.isInteger(row.instance) || row.instance < 1 || row.instance > (quantity.get(row.target ?? '') ?? 0)) {
        report(`${at}.instance`, `must be one of the ${row.target} on the shelf (1 to ${quantity.get(row.target ?? '') ?? 0})`)
      }
    }
  })

  if (goal.length > 0 && reactions.filter((r) => r.is_goal).length !== 1) {
    report('practice.reactions', 'must have exactly one goal reaction')
  }
  // The containers the goal fills: a target item and an instance (rows naming no instance count for every one).
  const adds = goal.filter((g) => g.action === 'add')
  const containers = [...new Set(adds.map((g) => `${g.target}#${g.instance ?? '*'}`))]
  const rowsInto = (key: string) => {
    const [target, instance] = key.split('#')
    return adds.filter((g) => g.target === target && (g.instance == null || `${g.instance}` === instance))
  }
  reactions.forEach((r, i) => {
    const at = `practice.reactions[${i}]`
    if (!(LAB_EFFECTS as readonly string[]).includes(r.effect)) report(`${at}.effect`, `is not an effect: ${r.effect}`)
    if (r.colour_token != null && !/^--color-3d-[a-z0-9-]+$/.test(r.colour_token)) {
      report(`${at}.colour_token`, `is not a --color-3d-* token: ${r.colour_token}`)
    }
    if (r.inputs.length === 0) report(`${at}.inputs`, 'must list at least one input')
    r.inputs.forEach((input, j) => {
      onShelf(input.material, `${at}.inputs[${j}].material`)
      if (!Number.isInteger(input.min_units) || input.min_units < 1) report(`${at}.inputs[${j}].min_units`, 'must be 1 or more')
      if (!r.is_goal) return
      // The goal reaction must play at full strength once every goal row is met.
      const row = goal.find((g) => g.action === 'add' && g.subject === input.material)
      if (!row) report(`${at}.inputs[${j}]`, `is not added by any goal row: ${input.material}`)
      else if (row.max_units != null && row.max_units < input.min_units) {
        report(`${at}.inputs[${j}].min_units`, `is more than the goal allows for ${input.material}`)
      }
    })
    // ...and all its inputs must go into the same container.
    // (Only when each input has a goal row: a missing one is reported above.)
    const reachable = r.inputs.every((input) => adds.some((g) => g.subject === input.material))
    if (r.is_goal && r.inputs.length > 0 && reachable) {
      const together = containers.some((key) => r.inputs.every((input) => rowsInto(key).some((g) => g.subject === input.material)))
      if (!together) report(`${at}.inputs`, 'are not all added to the same container by the goal rows')
    }
  })
}

/** A Device Hub row as Confirm inserts it (server/src/hubAgent/), checked before it reaches hub_device. */
export type HubDeviceObject = {
  slug: string
  category: string
  name: string
  role: string
  modelledOn: string
  model: { parts?: unknown; markers?: unknown }
  translations: Partial<Record<string, Partial<Record<string, unknown>>>>
}

/** hub_device's text limits (014_device_hub.sql), in every language. */
const HUB_TEXT_LIMITS = { name: 60, role: 120, modelled_on: 120 } as const

/** `categories`: the hub_category slugs on the object's shelf. */
export function validateHubDevice(d: HubDeviceObject, categories: ReadonlySet<string>): Problem[] {
  const { problems, report } = reporter(`hub_device:${d.slug}`)
  if (!SLUG.test(d.slug)) report('slug', 'must be lowercase words joined by hyphens')
  if (!categories.has(d.category)) report('category', `is not a category on this shelf: ${d.category}`)
  const checkLength = (path: string, value: unknown, max: number, required: boolean) => {
    if (value === undefined && !required) return
    if (typeof value !== 'string') return report(path, 'must be a string')
    const length = [...value].length
    if (value.trim() === '' || length > max) report(path, `must be 1 to ${max} characters long`)
  }
  checkLength('name', d.name, HUB_TEXT_LIMITS.name, true)
  checkLength('role', d.role, HUB_TEXT_LIMITS.role, true)
  checkLength('modelled_on', d.modelledOn, HUB_TEXT_LIMITS.modelled_on, true)
  for (const lang of Object.keys(d.translations)) {
    if (!(TRANSLATION_LANGS as readonly string[]).includes(lang)) report(`translations.${lang}`, 'is not a translation language')
  }
  for (const lang of TRANSLATION_LANGS) {
    const texts = d.translations[lang]
    if (!isObject(texts)) {
      report(`translations.${lang}`, 'is required')
      continue
    }
    for (const [field, max] of Object.entries(HUB_TEXT_LIMITS)) checkLength(`translations.${lang}.${field}`, texts[field], max, true)
  }
  if (!Array.isArray(d.model.parts) || d.model.parts.length === 0) report('model.parts', 'must list at least one part')
  if (d.model.markers !== undefined && !Array.isArray(d.model.markers)) report('model.markers', 'must be a list')
  return problems
}

/** A star_level row with its toy's shelf, as the validator checks it (docs/specs/achievements.md, "Levels"). */
export type StarLevelObject = {
  level: number
  minStars: number
  toySlug: string
  toyShelf: string
  tagline: string
  translations: Partial<Record<string, Partial<Record<string, unknown>>>>
}

export const STAR_LEVEL_COUNT = 8
const TAGLINE_MAX = 80

/** Levels 1–8 all present, level 1 at 0 stars, thresholds strictly increasing, each toy on the toy shelf. */
export function validateStarLevels(levels: readonly StarLevelObject[]): Problem[] {
  const { problems, report } = reporter('star_level')
  const sorted = [...levels].sort((a, b) => a.level - b.level)
  for (let n = 1; n <= STAR_LEVEL_COUNT; n++) {
    if (!sorted.some((l) => l.level === n)) report(`level ${n}`, 'is missing')
  }
  const first = sorted.find((l) => l.level === 1)
  if (first && first.minStars !== 0) report('level 1.min_stars', 'must be 0')
  sorted.forEach((l, i) => {
    const at = `level ${l.level}`
    const previous = sorted[i - 1]
    if (previous && l.minStars <= previous.minStars) {
      report(`${at}.min_stars`, `must be more than level ${previous.level}'s ${previous.minStars}`)
    }
    if (l.toyShelf !== 'toy') report(`${at}.hub_device`, `is not on the toy shelf: ${l.toySlug}`)
    const lengthOk = (value: unknown) => typeof value === 'string' && value.trim() !== '' && [...value].length <= TAGLINE_MAX
    if (!lengthOk(l.tagline)) report(`${at}.tagline`, `must be 1 to ${TAGLINE_MAX} characters long`)
    for (const lang of TRANSLATION_LANGS) {
      if (!lengthOk(l.translations[lang]?.tagline)) {
        report(`${at}.translations.${lang}.tagline`, `must be 1 to ${TAGLINE_MAX} characters long`)
      }
    }
  })
  return problems
}
