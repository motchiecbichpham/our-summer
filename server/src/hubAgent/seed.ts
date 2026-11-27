// The design files on disk: the row hub-seed.mjs builds from them, the seed file Confirm writes, and Discard's
// clean-up. hub-seed.mjs is the only code that builds a Hub row, for the chat flow and the backend alike.
import { execFile } from 'node:child_process'
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { designFiles, HUB_SEED_SCRIPT, REPO_ROOT, seedFile } from './paths.js'
import { parseSeedRow, type SeedRow } from './result.js'

const run = promisify(execFile)

/** The command Confirm runs to write the seed, for the admin to run by hand when it fails. */
export const seedCommand = (slug: string) => {
  const { spec, meta } = designFiles(slug)
  const rel = (file: string) => path.relative(REPO_ROOT, file)
  return `node ${rel(HUB_SEED_SCRIPT)} ${rel(spec)} ${rel(meta)}`
}

const problemText = (err: unknown) => {
  const stderr = (err as { stderr?: unknown }).stderr
  const text = typeof stderr === 'string' && stderr.trim() ? stderr.trim() : (err as Error).message
  return text.split('\n').filter((line) => !line.startsWith('warning:') && !line.startsWith('unverified:')).join('\n')
}

export class SeedProblem extends Error {}

/** `hub-seed.mjs --json` on the slug's design files: the same checks as the seed, no file written. */
export async function buildSeedRow(slug: string): Promise<SeedRow> {
  const { spec, meta } = designFiles(slug)
  try {
    const { stdout } = await run(process.execPath, [HUB_SEED_SCRIPT, spec, meta, '--json'], {
      cwd: REPO_ROOT,
      maxBuffer: 32 * 1024 * 1024,
    })
    return parseSeedRow(stdout)
  } catch (err) {
    throw new SeedProblem(`hub-seed.mjs reported problems:\n${problemText(err)}`)
  }
}

/** Writes server/db/seeds/014_hub-<slug>.sql with hub-seed.mjs in its normal mode. */
export async function writeSeedFile(slug: string): Promise<string> {
  const { spec, meta } = designFiles(slug)
  try {
    await run(process.execPath, [HUB_SEED_SCRIPT, spec, meta], { cwd: REPO_ROOT })
    return seedFile(slug)
  } catch (err) {
    throw new SeedProblem(problemText(err))
  }
}

/** The design files of `slug` that git doesn't track: only those are a draft's own to delete. */
async function untracked(files: string[]): Promise<string[]> {
  try {
    const { stdout } = await run('git', ['ls-files', '--', ...files], { cwd: REPO_ROOT })
    const tracked = new Set(stdout.split('\n').filter(Boolean).map((f) => path.resolve(REPO_ROOT, f)))
    return files.filter((f) => !tracked.has(f))
  } catch {
    // Without git we can't tell a committed design from the draft's own, so keep everything.
    return []
  }
}

/** Discard: removes docs/3d-objects/<slug>.{mjs,sim.json,meta.json}, unless git tracks them. */
export async function removeDesignFiles(slug: string): Promise<void> {
  const { spec, sim, meta } = designFiles(slug)
  for (const file of await untracked([spec, sim, meta])) await rm(file, { force: true })
}
