import { MATERIAL_VIEWS } from '../types/experiment.js'
import { type Fact, type FactEnd, FACT_ACTIONS, TARGET_ACTIONS } from '../types/simulation.js'
import { LIMITS, type LimitKey } from './limits.js'
import {
  CASE_TRANSLATED_FIELDS,
  type CaseStudyObject,
  CHARACTER_FIELDS,
  DEVICE_FIELDS,
  DEVICE_LINK_FIELDS,
  type DeviceObject,
  EXPERIMENT_TRANSLATED_FIELDS,
  type ExperimentObject,
  MATERIAL_FIELDS,
  MATERIAL_LINK_FIELDS,
  type MaterialObject,
  TEXT_ITEM_FIELDS,
  TRANSLATION_LANGS,
} from './shapes.js'

export type Problem = { object: string; path: string; message: string }
export type Catalog = { deviceSlugs: ReadonlySet<string>; materialSlugs: ReadonlySet<string> }

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const IMAGE_KEY = new RegExp(`^(cover|material/([a-z0-9]+(?:-[a-z0-9]+)*)/(${MATERIAL_VIEWS.join('|')}))$`)

type Report = (path: string, message: string) => void

function reporter(object: string): { problems: Problem[]; report: Report } {
  const problems: Problem[] = []
  return { problems, report: (path, message) => problems.push({ object, path, message }) }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function checkText(report: Report, path: string, value: unknown, limit: LimitKey, nullable: boolean) {
  if (value === null || value === undefined) {
    if (!nullable) report(path, 'is required')
    return
  }
  if (typeof value !== 'string') return report(path, 'must be a string')
  const [min, max] = LIMITS[limit]
  if (value.length < min || value.length > max) report(path, `must be ${min} to ${max} characters long`)
}

function checkTranslations(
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
    checkTranslations(report, `${at}.translations`, m.translations, limitsFor(MATERIAL_LINK_FIELDS, 'material_link'))
  })

  for (const [list, limit] of [['steps', 'step.text'], ['safety', 'safety.text']] as const) {
    e[list].forEach((item, i) => {
      const at = `${list}[${i}]`
      checkText(report, `${at}.text`, item.text, limit, false)
      checkTranslations(report, `${at}.translations`, item.translations, { [TEXT_ITEM_FIELDS[0]]: limit })
    })
  }

  const materials = new Set(e.materials.map((m) => m.material))
  e.imageKeys.forEach((key, i) => {
    const match = IMAGE_KEY.exec(key)
    if (!match) report(`imageKeys[${i}]`, `is not an image key: ${key}`)
    else if (match[2] && !materials.has(match[2])) report(`imageKeys[${i}]`, `names a material the experiment doesn't use: ${match[2]}`)
  })
  return problems
}

export function validateDevice(d: DeviceObject): Problem[] {
  const { problems, report } = reporter(`device:${d.slug}`)
  checkTranslations(report, 'translations', d.translations, limitsFor(DEVICE_FIELDS, 'device'))
  return problems
}

export function validateMaterial(m: MaterialObject): Problem[] {
  const { problems, report } = reporter(`material:${m.slug}`)
  checkTranslations(report, 'translations', m.translations, limitsFor(MATERIAL_FIELDS, 'material'))
  return problems
}
