import { type Pool } from 'pg'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'

export async function dropAllTables(pool: Pool): Promise<void> {
  const db = await pool.query<{ name: string }>('select current_database() as name')
  const name = db.rows[0]?.name ?? ''
  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to reset "${name}": the test database name must end in _test`)
  }
  await pool.query(`do $$
    declare r record;
    begin
      for r in select tablename from pg_tables where schemaname = 'public' loop
        execute format('drop table if exists %I cascade', r.tablename);
      end loop;
    end $$`)
}

export async function resetTestDatabase(pool: Pool): Promise<void> {
  await dropAllTables(pool)
  await runSqlFiles(pool, await listSqlFiles('migrate'))
}
