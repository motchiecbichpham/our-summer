// What the design agent may do (spec "Tools"): write only in docs/3d-objects/ and its draft's scratch folder, and
// never seed, migrate, test, touch git, write to the database or delete recursively. Run on every tool call.
import path from 'node:path'
import { DESIGN_DIR } from './paths.js'

export type ToolDecision = { allow: true } | { allow: false; reason: string }

/** The tools a design run gets. No AskUserQuestion: the admin answers on the draft page. */
export const DESIGN_TOOLS = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash', 'WebFetch', 'WebSearch', 'Skill'] as const

const WRITE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'])

const inside = (dir: string, file: string) => {
  const rel = path.relative(dir, file)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

const READ_ONLY_SQL = /^\s*(select|with|show|explain)\b/i
const WRITE_SQL = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|vacuum|reindex|call|do)\b/i

const BASH_RULES: { test: (command: string) => boolean; reason: string }[] = [
  { test: (c) => /\bdb:(seed|migrate)\b/.test(c), reason: 'Seeding and migrating are left to Confirm' },
  { test: (c) => /(^|[\s;&|(`$])git(\s|$)/.test(c), reason: 'Design runs never use git' },
  {
    test: (c) => /\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r|-r\s+-f|-f\s+-r|--recursive)/.test(c),
    reason: 'Design runs never delete recursively',
  },
  { test: (c) => /\bnpm\s+(run\s+)?test\b|\bvitest\b/.test(c), reason: 'Design runs never run the tests' },
]

/** Only read-only `psql -c "select …"` passes. */
function psqlProblem(command: string): string | null {
  if (!/\bpsql\b/.test(command)) return null
  const sql = command.match(/\s-[A-Za-z]*c\s*(["'])([\s\S]*?)\1/)?.[2]
  if (sql === undefined || !READ_ONLY_SQL.test(sql) || WRITE_SQL.test(sql) || /;\s*\S/.test(sql)) {
    return 'Only read-only psql (-c "select …") is allowed'
  }
  return null
}

/** hub-seed.mjs writes into server/db/seeds/ unless it dry-runs into the scratch folder or prints --json. */
function seedProblem(command: string, scratch: string): string | null {
  if (!command.includes('hub-seed.mjs')) return null
  if (command.includes('--json') || command.includes(scratch)) return null
  return `Dry-run hub-seed.mjs into the scratch folder (${scratch}), never into server/db/seeds/`
}

export function checkToolUse(tool: string, input: Record<string, unknown>, scratch: string): ToolDecision {
  const deny = (reason: string): ToolDecision => ({ allow: false, reason })
  if (WRITE_TOOLS.has(tool)) {
    const file = input.file_path ?? input.notebook_path
    if (typeof file !== 'string') return deny('No file path')
    const resolved = path.resolve(file)
    if (!inside(DESIGN_DIR, resolved) && !inside(scratch, resolved)) {
      return deny(`Writes go only to docs/3d-objects/ or ${scratch}`)
    }
    if (inside(path.join(DESIGN_DIR, 'archive'), resolved)) return deny('docs/3d-objects/archive/ is read-only')
    return { allow: true }
  }
  if (tool === 'Bash') {
    const command = typeof input.command === 'string' ? input.command : ''
    for (const rule of BASH_RULES) if (rule.test(command)) return deny(rule.reason)
    const problem = psqlProblem(command) ?? seedProblem(command, scratch)
    return problem ? deny(problem) : { allow: true }
  }
  if ((DESIGN_TOOLS as readonly string[]).includes(tool)) return { allow: true }
  return deny(`${tool} is not available in a design run`)
}
