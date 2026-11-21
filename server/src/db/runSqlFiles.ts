import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { type Pool } from 'pg'

/** server/db, the folder that holds migrations/ and seeds/ (same path from src/ and dist/). */
export const sqlRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../db')

export type SqlSet = 'migrate' | 'seed' | 'seed:dev'

/** Lists the .sql files for a set, in name order. Dev seeds start with `dev_`. */
export async function listSqlFiles(set: SqlSet): Promise<string[]> {
  const folder = set === 'migrate' ? 'migrations' : 'seeds'
  const dir = path.join(sqlRoot, folder)
  const names = (await readdir(dir)).filter((n) => n.endsWith('.sql')).sort()
  const selected = set === 'seed' ? names.filter((n) => !n.startsWith('dev_')) : names
  return selected.map((n) => path.join(dir, n))
}

/** Runs each file in its own transaction, stopping at the first error. */
export async function runSqlFiles(pool: Pool, files: string[], log: (msg: string) => void = () => {}) {
  const client = await pool.connect()
  try {
    for (const file of files) {
      const sql = await readFile(file, 'utf8')
      await client.query('begin')
      try {
        await client.query(sql)
        await client.query('commit')
        log(`ran ${path.relative(sqlRoot, file)}`)
      } catch (err) {
        await client.query('rollback')
        throw new Error(`Failed in ${path.relative(sqlRoot, file)}: ${(err as Error).message}`, { cause: err })
      }
    }
  } finally {
    client.release()
  }
}
