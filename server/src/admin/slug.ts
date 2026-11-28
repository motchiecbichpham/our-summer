// Slugs of new case studies and experiments: made from the English name, and unique in their table.
import { pool } from '../db/pool.js'
import { type AdminTable } from '../db/admin.js'

const MAX = 80

/** "Đèn đường Huế!" → "den-duong-hue". Empty when the name has no letter or digit. */
export const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX)
    .replace(/-+$/, '')

const FALLBACK: Record<AdminTable, string> = { case_study: 'case-study', experiment: 'experiment' }

/** The name's slug, or the first of `<slug>-2`, `<slug>-3`… that no row of `table` has. */
export async function uniqueSlug(table: AdminTable, name: string): Promise<string> {
  const base = (slugify(name) || FALLBACK[table]).slice(0, MAX - 4).replace(/-+$/, '')
  const { rows } = await pool.query<{ slug: string }>(
    `select slug from ${table} where slug = $1 or slug like $2`,
    [base, `${base}-%`],
  )
  const taken = new Set(rows.map((r) => r.slug))
  if (!taken.has(base)) return base
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`
}
