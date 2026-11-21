// Usage: tsx src/scripts/db.ts <migrate|seed|seed:dev>
import 'dotenv/config'
import { pool } from '../db.js'
import { listSqlFiles, runSqlFiles, type SqlSet } from '../db/runSqlFiles.js'

const sets: SqlSet[] = ['migrate', 'seed', 'seed:dev']
const set = process.argv[2] as SqlSet

if (!sets.includes(set)) {
  console.error(`Usage: db <${sets.join('|')}>`)
  process.exit(1)
}

try {
  await runSqlFiles(pool, await listSqlFiles(set), console.log)
} catch (err) {
  console.error((err as Error).message)
  process.exitCode = 1
} finally {
  await pool.end()
}
