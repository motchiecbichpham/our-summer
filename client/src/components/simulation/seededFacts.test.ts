import { describe, expect, it } from 'vitest'
import hanoiCase from '../../../../server/db/seeds/001_hanoi-study-room.sql?raw'
import hanoiFacts from '../../../../server/db/seeds/007_hanoi-study-room-simulation.sql?raw'
import { FACT_ACTIONS } from '../../api/types'
import { anchorsOf, KIT_SCENERY } from '../../three/kitSlugs'

type SeedFact = { action: string; subject: string; subjectAnchor: string | null; target: string | null; targetAnchor: string | null }

type StoredEnd = { device: string; instance: number; anchor: string | null }
type StoredFact = { action: string; subject: StoredEnd; target?: StoredEnd }

function factsOf(sql: string): SeedFact[] {
  const json = /practice = \$json\$([\s\S]*?)\$json\$/.exec(sql)?.[1]
  if (!json) return []
  const practice = JSON.parse(json) as { start: StoredFact[]; goal: StoredFact[] }
  return [...practice.start, ...practice.goal].map((f) => ({
    action: f.action,
    subject: f.subject.device,
    subjectAnchor: f.subject.anchor,
    target: f.target?.device ?? null,
    targetAnchor: f.target?.anchor ?? null,
  }))
}

const caseDevices = (sql: string, pattern: RegExp) => [...sql.matchAll(pattern)].map((m) => m[1] as string)

describe.each([
  ['hanoi-study-room', factsOf(hanoiFacts), caseDevices(hanoiCase, /\{"device": "([a-z0-9-]+)", "quantity"/g)],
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
