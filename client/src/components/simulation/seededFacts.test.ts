// Content check: every seeded fact uses a fact action, devices of its case, and anchors that exist
// in kitSlugs.ts for that device. Reads the SQL seeds directly.
import { describe, expect, it } from 'vitest'
import hanoiCase from '../../../../server/db/seeds/001_hanoi-study-room.sql?raw'
import hanoiFacts from '../../../../server/db/seeds/007_hanoi-study-room-simulation.sql?raw'
import fillerFacts from '../../../../server/db/seeds/dev_003_filler_simulation.sql?raw'
import { FACT_ACTIONS } from '../../api/types'
import { anchorsOf, KIT_SCENERY } from '../../three/kitSlugs'

type SeedFact = { action: string; subject: string; subjectAnchor: string | null; target: string | null; targetAnchor: string | null }

const tokens = (row: string) =>
  row.split(',').map((t) => t.trim()).map((t) => (t === 'null' ? null : /^\d+$/.test(t) ? Number(t) : t.replace(/^'|'$/g, '')))

/** The `('start' | 'goal', …)` rows of a facts seed. `withInstance` seeds have a subject instance column. */
function factsOf(sql: string, withInstance: boolean): SeedFact[] {
  return [...sql.matchAll(/^\s*\('(?:start|goal)', ([^)]*)\)/gm)].map((m) => {
    const t = tokens(m[1] as string)
    const [action, subject, ...rest] = t as string[]
    const [subjectAnchor, targetDevice, targetScenery, targetAnchor] = withInstance ? rest.slice(1) : rest
    return {
      action,
      subject,
      subjectAnchor: subjectAnchor ?? null,
      target: targetDevice ?? targetScenery ?? null,
      targetAnchor: targetAnchor ?? null,
    } as SeedFact
  })
}

const caseDevices = (sql: string, pattern: RegExp) => [...sql.matchAll(pattern)].map((m) => m[1] as string)

describe.each([
  ['hanoi-study-room', factsOf(hanoiFacts, false), caseDevices(hanoiCase, /^\s*\('([a-z-]+)', \d+, \d+, '/gm)],
  ['filler-case-14', factsOf(fillerFacts, true), caseDevices(fillerFacts, /^\s*\('([a-z-]+)', \d+, \d+\)/gm)],
])('seeded facts of %s', (_slug, facts, devices) => {
  it('has start and goal facts and the devices of the case', () => {
    expect(facts.length).toBeGreaterThan(2)
    expect(devices.length).toBeGreaterThan(2)
  })

  it.each(facts.map((f) => [`${f.action} ${f.subject} → ${f.target ?? '-'}`, f] as const))('%s', (_name, fact) => {
    expect(FACT_ACTIONS).toContain(fact.action)
    expect(devices).toContain(fact.subject)
    const anchorIds = (part: string) => anchorsOf('butter-bot', part).map((a) => a.id)
    if (fact.subjectAnchor) expect(anchorIds(fact.subject)).toContain(fact.subjectAnchor)
    if (fact.target) {
      expect([...devices, ...(KIT_SCENERY['butter-bot'] ?? [])]).toContain(fact.target)
      expect(anchorIds(fact.target)).toContain(fact.targetAnchor)
    }
  })
})
