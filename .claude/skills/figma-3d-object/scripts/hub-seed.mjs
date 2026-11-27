#!/usr/bin/env node
// Writes one idempotent seed file that upserts an approved 3D object into the Device Hub (hub_device).
// Usage: node hub-seed.mjs <spec.mjs> <meta.json> [out.sql]
//        node hub-seed.mjs <spec.mjs> <meta.json> --json
//   default out: server/db/seeds/014_hub-<slug>.sql (runs after 012_device-hub and 013_lab-materials)
//   --json: run the same checks, write no file, and print the row as JSON on stdout (the Hub draft backend,
//   server/src/hubAgent/, inserts exactly this): { slug, shelf, category, name, role, modelledOn, model,
//   translations, warnings, unverified }. Problems go to stderr with exit code 1, as in the normal mode.
// meta.json:
//   { "slug": "soil-ph-probe", "shelf": "iot" | "lab", "category": "senses",
//     "role": "...", "modelledOn": "...",
//     "fr": { "name": "...", "role": "...", "modelledOn": "..." },
//     "vi": { "name": "...", "role": "...", "modelledOn": "..." } }
// The English name comes from the spec's `name`. On the lab shelf, role is the key property and
// modelledOn is what the material is good for (same as 013_lab-materials.sql).
// Simulation: the spec's `markers` and <slug>.sim.json (next to the spec) go into model.markers and
// model.sim. The sim file is required on the iot shelf. Marker/sim errors block the seed (see ../spec.md).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { checkSim, loadSim } from './sim.mjs'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const seeds = join(repo, 'server/db/seeds')
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SHELVES = ['iot', 'lab', 'toy']
const LIMITS = { name: 60, role: 120, modelledOn: 120 }

const args = process.argv.slice(2)
const asJson = args.includes('--json')
const [specPath, metaPath, outArg] = args.filter((a) => a !== '--json')
if (!specPath || !metaPath) {
  console.error('Usage: node hub-seed.mjs <spec.mjs> <meta.json> [out.sql | --json]')
  process.exit(1)
}

const spec = (await import(pathToFileURL(resolve(specPath)).href)).default
const meta = JSON.parse(readFileSync(resolve(metaPath), 'utf8'))
const problems = []
const need = (ok, msg) => { if (!ok) problems.push(msg) }

need(spec && Array.isArray(spec.parts) && spec.parts.length > 0, 'spec must export default { name, parts: [...] } with at least one part')
need(typeof meta.slug === 'string' && SLUG.test(meta.slug), `slug must match ${SLUG}`)
need(SHELVES.includes(meta.shelf), `shelf must be one of ${SHELVES.join(', ')}`)
need(typeof meta.category === 'string' && SLUG.test(meta.category), 'category must be a hub_category slug')

const fields = (lang, o) => {
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = o?.[key]
    need(typeof v === 'string' && v.trim().length > 0 && [...v].length <= max, `${lang}.${key} must be 1 to ${max} characters`)
  }
}
fields('en', { name: spec?.name, role: meta.role, modelledOn: meta.modelledOn })
fields('fr', meta.fr)
fields('vi', meta.vi)

const out = resolve(outArg ?? join(seeds, `014_hub-${meta.slug}.sql`))

// Refuse a slug that another seed already owns: the upsert would silently overwrite that row.
if (SLUG.test(meta.slug ?? '')) {
  const row = new RegExp(`^\\s*\\('${meta.slug}', '[a-z0-9-]+', \\d+,`, 'm')
  const own = new RegExp(`^insert into hub_device[\\s\\S]*?select '${meta.slug}',`, 'm')
  for (const file of readdirSync(seeds).filter((f) => f.endsWith('.sql'))) {
    if (resolve(seeds, file) === out) continue
    const sql = readFileSync(join(seeds, file), 'utf8')
    need(!row.test(sql) && !own.test(sql), `slug ${meta.slug} already exists in server/db/seeds/${file}`)
  }
}

const { path: simPath, sim } = loadSim(resolve(specPath))
const check = spec && Array.isArray(spec.parts) ? checkSim(spec, sim, { requireSim: meta.shelf === 'iot' }) : { errors: [], warnings: [], unverified: [] }
need(!sim || sim.slug === undefined || sim.slug === meta.slug, `${basename(simPath)}: slug "${sim?.slug}" differs from meta slug "${meta.slug}"`)
for (const e of check.errors) problems.push(`simulation: ${e}`)
for (const w of check.warnings) console.warn(`warning: ${w}`)
for (const u of check.unverified) console.warn(`unverified: ${u}`)

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'))
  process.exit(1)
}

const text = (s) => `'${s.replace(/'/g, "''")}'`
const json = (v) => {
  const s = JSON.stringify(v)
  if (s.includes('$json$')) throw new Error('JSON contains the dollar-quote tag')
  return `$json$${s}$json$::jsonb`
}
const tr = (o) => ({ name: o.name, role: o.role, modelled_on: o.modelledOn })
const { slug, shelf, category } = meta
const model = { parts: spec.parts }
if (spec.markers?.length) model.markers = spec.markers
if (sim) model.sim = sim

if (asJson) {
  process.stdout.write(`${JSON.stringify({
    slug, shelf, category, name: spec.name, role: meta.role, modelledOn: meta.modelledOn, model,
    translations: { fr: tr(meta.fr), vi: tr(meta.vi) },
    warnings: check.warnings, unverified: check.unverified,
  })}\n`)
  process.exit(0)
}

const sql = `-- Device Hub ${shelf === 'lab' ? 'lab material' : shelf === 'toy' ? 'toy badge' : 'IoT device'} "${spec.name}" (${shelf}/${category}).
-- Generated by .claude/skills/figma-3d-object/scripts/hub-seed.mjs from docs/3d-objects/${basename(specPath)}; regenerate, don't edit.
do $guard$
begin
  if not exists (select 1 from hub_category where slug = ${text(category)} and shelf = ${text(shelf)}) then
    raise exception 'hub category % is not on the % shelf', ${text(category)}, ${text(shelf)};
  end if;
end
$guard$;

insert into hub_device (slug, category_id, sort_order, name, role, modelled_on, model, translations)
select ${text(slug)}, c.id,
  coalesce((select max(d.sort_order) from hub_device d join hub_category dc on dc.id = d.category_id
    where dc.shelf = c.shelf and d.slug <> ${text(slug)}), 0) + 1,
  ${text(spec.name)}, ${text(meta.role)}, ${text(meta.modelledOn)},
  ${json(model)},
  ${json({ fr: tr(meta.fr), vi: tr(meta.vi) })}
from hub_category c
where c.slug = ${text(category)}
on conflict (slug) do update set
  category_id = excluded.category_id, name = excluded.name, role = excluded.role,
  modelled_on = excluded.modelled_on, model = excluded.model, translations = excluded.translations;
`
writeFileSync(out, sql)
console.log(`wrote ${relative(process.cwd(), out)} (${spec.parts.length} parts, ${model.markers?.length ?? 0} markers, ${sim ? `sim ${sim.archetype}` : 'no sim'}, ${shelf}/${category})`)
