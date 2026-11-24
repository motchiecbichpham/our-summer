// SQL helpers shared by the db modules.
import { type DeviceKind } from '../types/caseStudy.js'

/** Escapes `\`, `%` and `_` so user text matches literally inside an `ilike` pattern. */
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&')
}

/**
 * The translated value of `alias.column` in `lang`, falling back to English (see docs/data-model/translations.md).
 * Only identifiers are templated: `alias` and `column` are code constants, never user input, and `lang` must be a
 * `$n` placeholder, so values always go through query parameters. Don't pass request data here.
 */
export const translated = (alias: string, lang: string, column: string) =>
  `coalesce(${alias}.translations #>> array[${lang}::text, '${column}'], ${alias}.${column})`

/** A case device's kind, from the category of its Device Hub object (IoT shelf). */
const KIND_BY_HUB_CATEGORY: Record<string, DeviceKind> = {
  senses: 'sensor',
  input: 'sensor',
  actuators: 'actuator',
  displays: 'actuator',
  brain: 'controller',
  comms: 'connectivity',
  power: 'component',
  wiring: 'component',
}

/** SQL for the kind of a case device; `category` is the alias of its `hub_category` row (a code constant). */
export const hubDeviceKind = (category: string) =>
  `case ${category}.slug ${Object.entries(KIND_BY_HUB_CATEGORY)
    .map(([slug, kind]) => `when '${slug}' then '${kind}'`)
    .join(' ')} else 'component' end`

/**
 * Joins the devices of case study `cs` to their Device Hub objects (alias `d`, category `hc`), in the case's order
 * (`l.position`). A case device is an IoT-shelf hub object, named by slug in `case_study.devices`.
 */
export const CASE_HUB_DEVICES = `case_study cs
       cross join lateral jsonb_array_elements(cs.devices) with ordinality as l(link, position)
       join hub_device d on d.slug = l.link->>'device'
       join hub_category hc on hc.id = d.category_id and hc.shelf = 'iot'`
