import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { pool } from './pool.js'
import { dropAllTables, resetTestDatabase } from '../test/resetDb.js'
import { loadContentObjects } from './contentObjects.js'
import { listSqlFiles, runSqlFiles } from './runSqlFiles.js'

const fixtures = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../test/fixtures')
const fixture = (name: string) => readFile(path.join(fixtures, name), 'utf8')

const TABLES = [
  'ai_lesson',
  'ai_lesson_learning',
  'ai_lesson_progress',
  'ai_practice_answer',
  'app_user',
  'case_study',
  'case_study_progress',
  'experiment',
  'experiment_learning',
  'experiment_progress',
  'hub_category',
  'hub_device',
  'hub_device_draft',
  'kit',
  'life_science_course',
  'life_science_exercise',
  'material',
  'star_award',
  'star_level',
  'study_time',
  'user_session',
]

const migrate = async () => runSqlFiles(pool, await listSqlFiles('migrate'))
const seed = async () => runSqlFiles(pool, await listSqlFiles('seed'))

const tableNames = async () =>
  (await pool.query<{ name: string }>(`select tablename as name from pg_tables where schemaname = 'public' order by 1`))
    .rows.map((r) => r.name)

const schema = async () => ({
  columns: (
    await pool.query(
      `select table_name, column_name, data_type, is_nullable, column_default, is_identity, is_generated
         from information_schema.columns where table_schema = 'public'
        order by table_name, column_name`,
    )
  ).rows,
  constraints: (
    await pool.query(
      `select conrelid::regclass::text as table_name, conname, pg_get_constraintdef(oid) as def
         from pg_constraint where connamespace = 'public'::regnamespace
        order by 1, 2`,
    )
  ).rows,
  indexes: (
    await pool.query(`select tablename, indexname, indexdef from pg_indexes where schemaname = 'public' order by 1, 2`)
  ).rows,
  triggers: (
    await pool.query(
      `select tgrelid::regclass::text as table_name, tgname from pg_trigger
        where not tgisinternal and tgrelid::regclass::text not like 'pg_%' order by 1, 2`,
    )
  ).rows,
})

const accountRows = async () =>
  (
    await pool.query<{ user: unknown; session: unknown; progress: unknown; slug: string }>(
      `select to_jsonb(u) as user, to_jsonb(s) as session, to_jsonb(p) as progress, cs.slug
         from app_user u
         join user_session s on s.user_id = u.id
         join case_study_progress p on p.user_id = u.id
         join case_study cs on cs.id = p.case_study_id
        where u.email = 'minh@example.com'`,
    )
  ).rows

describe.skipIf(!process.env.TEST_DATABASE_URL)('migrating to one table per content object', () => {
  let migratedSchema: Awaited<ReturnType<typeof schema>> | undefined

  afterAll(async () => {
    await pool.end()
  })

  it('migrates the old shape and keeps accounts', async () => {
    await dropAllTables(pool)
    await pool.query(await fixture('schema-before-objects.sql'))
    await pool.query(await fixture('seed-before-objects.sql'))
    await pool.query(
      `insert into app_user (email, nickname, password_hash) values ('minh@example.com', 'Minh', 'scrypt$x')`,
    )
    await pool.query(
      `insert into user_session (token_hash, user_id, expires_at)
       select '\\x0102'::bytea, id, '2030-01-01' from app_user where email = 'minh@example.com'`,
    )
    await pool.query(
      `insert into case_study_progress (user_id, case_study_id, status, board, board_version, active_seconds)
       select u.id, cs.id, 'in_progress', '[]'::jsonb, 3, 120
         from app_user u, case_study cs where u.email = 'minh@example.com' and cs.slug = 'hanoi-study-room'`,
    )
    const before = await accountRows()
    expect(before).toHaveLength(1)

    await migrate()
    await migrate()
    await seed()
    await seed()

    expect(await tableNames()).toEqual(TABLES)
    // An account keeps every column; 020_admin.sql adds is_admin, off for an existing learner, and
    // 024_user_age_group.sql adds age_group and 025_user_tour_done.sql adds tour_done_at, both unset for an account made before them.
    expect(await accountRows()).toEqual(
      before.map((row) => ({ ...row, user: { ...(row.user as object), is_admin: false, age_group: null, tour_done_at: null } })),
    )
    expect(before[0]?.slug).toBe('hanoi-study-room')
    // The seeds hold no case study since 2026-11-24 (the IoT lab is being rebuilt), so the old database keeps its
    // migrated case and everything else matches the seeded content.
    const { caseStudies, ...content } = await loadContentObjects()
    expect(caseStudies.map((cs) => cs.slug)).toEqual(['hanoi-study-room'])
    expect({ caseStudies: [], ...content }).toEqual(JSON.parse(await fixture('content-objects.json')))
    migratedSchema = await schema()
  })

  it('an empty database gets the same schema', async () => {
    expect(migratedSchema).toBeDefined()
    await resetTestDatabase(pool)
    await migrate()
    expect(await schema()).toEqual(migratedSchema)
  })

  it('content is unchanged', async () => {
    await resetTestDatabase(pool)
    await seed()
    await seed()
    expect(await tableNames()).toEqual(TABLES)
    expect(await loadContentObjects()).toEqual(JSON.parse(await fixture('content-objects.json')))
  })
})
