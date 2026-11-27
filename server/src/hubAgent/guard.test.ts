import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkToolUse } from './guard.js'
import { DESIGN_DIR, REPO_ROOT, scratchDir } from './paths.js'

const scratch = scratchDir('0b6f3c1e-8f0a-4b8e-9b51-3f3c7a1d2e4f')
const allowed = (tool: string, input: Record<string, unknown>) => checkToolUse(tool, input, scratch).allow

describe('the design run tool guard', () => {
  it('lets the agent write only in docs/3d-objects/ and its scratch folder', () => {
    expect(allowed('Write', { file_path: path.join(DESIGN_DIR, 'dht22.mjs') })).toBe(true)
    expect(allowed('Edit', { file_path: path.join(scratch, 'dht22/seed.sql') })).toBe(true)
    expect(allowed('Write', { file_path: path.join(REPO_ROOT, 'server/db/seeds/014_hub-dht22.sql') })).toBe(false)
    expect(allowed('Write', { file_path: path.join(DESIGN_DIR, '../../server/src/app.ts') })).toBe(false)
    expect(allowed('Edit', { file_path: path.join(DESIGN_DIR, 'archive/_lab.mjs') })).toBe(false)
    expect(allowed('Write', { file_path: path.join(scratchDir('another-draft'), 'x') })).toBe(false)
    expect(allowed('Write', {})).toBe(false)
  })

  it('refuses seeding, git, tests and recursive deletes', () => {
    expect(allowed('Bash', { command: 'npm run db:seed' })).toBe(false)
    expect(allowed('Bash', { command: 'cd server && npm run db:migrate' })).toBe(false)
    expect(allowed('Bash', { command: 'git status' })).toBe(false)
    expect(allowed('Bash', { command: 'ls && git add .' })).toBe(false)
    expect(allowed('Bash', { command: 'rm -rf docs/3d-objects' })).toBe(false)
    expect(allowed('Bash', { command: 'rm -fr /tmp/x' })).toBe(false)
    expect(allowed('Bash', { command: 'npm test --prefix server' })).toBe(false)
    expect(allowed('Bash', { command: 'cat .gitignore' })).toBe(true)
  })

  it('allows read-only psql only', () => {
    const psql = (sql: string) => `docker exec our-summer-db psql -U postgres -d our_summer -Atc "${sql}"`
    expect(allowed('Bash', { command: psql('select shelf, slug, name from hub_category order by shelf, sort_order') })).toBe(true)
    expect(allowed('Bash', { command: psql("delete from hub_device where slug = 'dht22'") })).toBe(false)
    expect(allowed('Bash', { command: psql('select 1; drop table hub_device') })).toBe(false)
    expect(allowed('Bash', { command: 'docker exec -i our-summer-db psql -U postgres < x.sql' })).toBe(false)
  })

  it('runs the render and the seed dry run, but never a seed into server/db/seeds/', () => {
    expect(allowed('Bash', { command: `node .claude/skills/figma-3d-object/scripts/render.mjs docs/3d-objects/dht22.mjs ${scratch}/dht22` })).toBe(true)
    const seed = 'node .claude/skills/figma-3d-object/scripts/hub-seed.mjs docs/3d-objects/dht22.mjs docs/3d-objects/dht22.meta.json'
    expect(allowed('Bash', { command: `${seed} ${scratch}/dht22/seed.sql` })).toBe(true)
    expect(allowed('Bash', { command: `${seed} --json` })).toBe(true)
    expect(allowed('Bash', { command: seed })).toBe(false)
  })

  it('offers no tool outside the design set', () => {
    expect(allowed('AskUserQuestion', { questions: [] })).toBe(false)
    expect(allowed('Agent', { prompt: 'x' })).toBe(false)
    expect(allowed('WebFetch', { url: 'https://example.com' })).toBe(true)
  })
})
