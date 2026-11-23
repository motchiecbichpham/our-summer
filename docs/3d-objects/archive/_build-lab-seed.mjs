// // Writes server/db/seeds/013_lab-materials.sql from _lab.mjs and the material specs in this folder.
// // Run after changing a spec or the catalog: node docs/3d-objects/_build-lab-seed.mjs [out.sql]
// import { writeFile } from 'node:fs/promises'
// import path from 'node:path'
// import { fileURLToPath } from 'node:url'
// import { categories, materials } from './_lab.mjs'
//
// const here = path.dirname(fileURLToPath(import.meta.url))
// const out = path.resolve(process.argv[2] ?? path.join(here, '../../server/db/seeds/013_lab-materials.sql'))
// const text = (s) => `'${s.replace(/'/g, "''")}'`
// const json = (v) => {
//   const s = JSON.stringify(v)
//   if (s.includes('$json$')) throw new Error('JSON contains the dollar-quote tag')
//   return `$json$${s}$json$::jsonb`
// }
//
// const known = new Set(categories.map(([slug]) => slug))
// const rows = []
// for (const [i, [slug, category, property, goodFor, fr, vi]] of materials.entries()) {
//   if (!known.has(category)) throw new Error(`${slug}: unknown category ${category}`)
//   const spec = (await import(path.join(here, `${slug}.mjs`))).default
//   const tr = ([name, r, m]) => ({ name, role: r, modelled_on: m })
//   rows.push(
//     `  (${text(slug)}, ${text(category)}, ${i + 1}, ${text(spec.name)}, ${text(property)}, ${text(goodFor)},\n` +
//       `    ${json({ parts: spec.parts })},\n    ${json({ fr: tr(fr), vi: tr(vi) })})`,
//   )
// }
//
// const sql = `insert into hub_category (slug, shelf, name, sort_order, translations) values
// ${categories.map(([slug, en, fr, vi], i) => `  (${text(slug)}, 'lab', ${text(en)}, ${i + 1}, ${json({ fr: { name: fr }, vi: { name: vi } })})`).join(',\n')}
// on conflict (slug) do update set
//   shelf = excluded.shelf, name = excluded.name, sort_order = excluded.sort_order, translations = excluded.translations;
//
// insert into hub_device (slug, category_id, sort_order, name, role, modelled_on, model, translations)
// select v.slug, c.id, v.sort_order, v.name, v.role, v.modelled_on, v.model, v.translations
// from (values
// ${rows.join(',\n')}
// ) as v (slug, category, sort_order, name, role, modelled_on, model, translations)
// join hub_category c on c.slug = v.category
// on conflict (slug) do update set
//   category_id = excluded.category_id, sort_order = excluded.sort_order, name = excluded.name, role = excluded.role,
//   modelled_on = excluded.modelled_on, model = excluded.model, translations = excluded.translations;
// `
// await writeFile(out, sql)
// console.log(`wrote ${path.relative(process.cwd(), out)} (${materials.length} materials, ${categories.length} categories)`)
