// Where a design lives: the repo the agent works in, its design files, and each draft's scratch folder.
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** The repo root (server/src/hubAgent → ../../..). */
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

export const DESIGN_DIR = path.join(REPO_ROOT, 'docs/3d-objects')

export const HUB_SEED_SCRIPT = path.join(REPO_ROOT, '.claude/skills/figma-3d-object/scripts/hub-seed.mjs')

/** The folder a draft renders and dry-runs into. `id` is a draft uuid. */
export const scratchDir = (id: string) => path.join(tmpdir(), 'our-summer-hub', id)

/** The design files of `slug` in docs/3d-objects/ (spec, sim file, catalogue entry). */
export const designFiles = (slug: string) => ({
  spec: path.join(DESIGN_DIR, `${slug}.mjs`),
  sim: path.join(DESIGN_DIR, `${slug}.sim.json`),
  meta: path.join(DESIGN_DIR, `${slug}.meta.json`),
})

export const seedFile = (slug: string) => path.join(REPO_ROOT, 'server/db/seeds', `014_hub-${slug}.sql`)
