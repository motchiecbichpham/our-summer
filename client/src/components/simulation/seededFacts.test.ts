import { describe, expect, it } from 'vitest'
import hanoiCase from '../../../../server/db/seeds/001_hanoi-study-room.sql?raw'
import hanoiFacts from '../../../../server/db/seeds/007_hanoi-study-room-simulation.sql?raw'
import hueCase from '../../../../server/db/seeds/016_hue-night-stairs.sql?raw'
import hueFacts from '../../../../server/db/seeds/017_hue-night-stairs-simulation.sql?raw'
import { FACT_ACTIONS, type Fact, type SessionDevice } from '../../api/types'
import { anchorsOf, KIT_BASE, KIT_SCENERY } from '../../three/kitSlugs'
import { applyIntent, initialBoard, isDone, type Intent, type SimModel } from './simulation'

type SeedFact = { action: string; subject: string; subjectAnchor: string | null; target: string | null; targetAnchor: string | null }

type StoredEnd = { device: string; instance: number; anchor: string | null }
type StoredFact = { action: string; subject: StoredEnd; target?: StoredEnd }

function practiceOf(sql: string) {
  const json = /practice = \$json\$([\s\S]*?)\$json\$/.exec(sql)?.[1]
  return json ? (JSON.parse(json) as { start: StoredFact[]; goal: StoredFact[] }) : { start: [], goal: [] }
}

function factsOf(sql: string): SeedFact[] {
  const practice = practiceOf(sql)
  return [...practice.start, ...practice.goal].map((f) => ({
    action: f.action,
    subject: f.subject.device,
    subjectAnchor: f.subject.anchor,
    target: f.target?.device ?? null,
    targetAnchor: f.target?.anchor ?? null,
  }))
}

const caseDevices = (sql: string, pattern: RegExp) => [...sql.matchAll(pattern)].map((m) => m[1] as string)

const DEVICE = /\{"device": "([a-z0-9-]+)", "quantity"/g
describe.each([
  ['hanoi-study-room', 'butter-bot', factsOf(hanoiFacts), caseDevices(hanoiCase, DEVICE)],
  ['hue-night-stairs', 'arduino-starter-kit', factsOf(hueFacts), caseDevices(hueCase, DEVICE)],
])('seeded facts of %s', (_slug, kit, facts, devices) => {
  it('has start and goal facts and the devices of the case', () => {
    expect(facts.length).toBeGreaterThan(2)
    expect(devices.length).toBeGreaterThan(2)
  })

  it.each(facts.map((f) => [`${f.action} ${f.subject} → ${f.target ?? '-'}`, f] as const))('%s', (_name, fact) => {
    expect(FACT_ACTIONS).toContain(fact.action)
    expect([...devices, ...(KIT_SCENERY[kit] ?? [])]).toContain(fact.subject)
    const anchorIds = (part: string) => anchorsOf(kit, part).map((a) => a.id)
    if (fact.subjectAnchor) expect(anchorIds(fact.subject)).toContain(fact.subjectAnchor)
    if (fact.target) {
      expect([...devices, ...(KIT_SCENERY[kit] ?? [])]).toContain(fact.target)
      expect(anchorIds(fact.target)).toContain(fact.targetAnchor)
    }
  })
})

describe('the Huế build', () => {
  const practice = practiceOf(hueFacts)
  const quantities = [...hueCase.matchAll(/\{"device": "([a-z0-9-]+)", "quantity": (\d+)/g)]
  const model: SimModel = {
    devices: quantities.map(([, slug = '', quantity = '1']): SessionDevice => ({
      slug,
      name: slug,
      kind: 'sensor',
      quantity: Number(quantity),
      shortDescription: '',
      purpose: null,
    })),
    base: KIT_BASE['arduino-starter-kit'] ?? null,
    scenery: KIT_SCENERY['arduino-starter-kit'] ?? [],
    anchorsOf: (part) => anchorsOf('arduino-starter-kit', part),
    start: practice.start as Fact[],
    goal: practice.goal as Fact[],
  }
  const kindOf = (device: string, anchor: string | null) => model.anchorsOf(device).find((a) => a.id === anchor)?.kind

  const intentOf = (f: StoredFact, reversed = false): Intent => {
    const target = f.target as StoredEnd
    if (f.action === 'connect_wire') {
      const [from, to] = reversed ? [target, f.subject] : [f.subject, target]
      return { action: 'connect_wire', from: { ...from, anchor: from.anchor ?? '' }, to: { ...to, anchor: to.anchor ?? '' } }
    }
    const action = kindOf(target.device, target.anchor) === 'mount' ? 'mount' : 'insert'
    return { action, part: f.subject, target: { ...target, anchor: target.anchor ?? '' } }
  }

  it.each([false, true])('can be finished by doing each step (wires started from the other end: %s)', (reversed) => {
    let board = initialBoard(model, null)
    for (const fact of practice.goal) {
      const outcome = applyIntent(model, board, intentOf(fact, reversed))
      expect(outcome.kind, JSON.stringify(fact)).toBe('applied')
      if (outcome.kind === 'applied') board = outcome.board
    }
    expect(isDone(model, board)).toBe(true)
  })

  it('refuses a part in the wrong hole and a wire to the wrong pin', () => {
    let board = initialBoard(model, null)
    const mount = practice.goal[0] as StoredFact
    const applied = applyIntent(model, board, intentOf(mount))
    if (applied.kind === 'applied') board = applied.board
    const wrongHole = applyIntent(model, board, {
      action: 'insert',
      part: { device: 'light-sensor', instance: 1 },
      target: { device: 'breadboard', instance: 1, anchor: 'c9-a' },
    })
    expect(wrongHole.kind).toBe('refused')
    const wrongPin = applyIntent(model, board, {
      action: 'connect_wire',
      from: { device: 'arduino-uno', instance: 1, anchor: 'd3' },
      to: { device: 'breadboard', instance: 1, anchor: 'c20-d' },
    })
    expect(wrongPin.kind).toBe('refused')
  })
})
