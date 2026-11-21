import { describe, expect, it } from 'vitest'
import { MAX_FACTS, parseBoard, parseFact, parseTick } from './simulationInput.js'

const fact = { action: 'insert', subject: { device: 'gas-sensor', instance: 1, anchor: null }, target: { device: 'robot-controller', instance: 1, anchor: 'slot-1' } }
const body = (over: Record<string, unknown> = {}) => ({ boardVersion: 0, board: [fact], seconds: 5, mistakes: 0, ...over })

describe('simulation input', () => {
  it('parses ticks from 0 to 3600 seconds', () => {
    expect(parseTick({ seconds: 15 })).toEqual({ ok: true, value: 15 })
    for (const bad of [{ seconds: -1 }, { seconds: 3601 }, { seconds: 1.5 }, { seconds: '15' }, null, []]) {
      expect(parseTick(bad).ok).toBe(false)
    }
  })

  it('parses facts, requiring a target with an anchor exactly for the target actions', () => {
    expect(parseFact(fact)).toEqual(fact)
    expect(parseFact({ action: 'push', subject: { device: 'robot-controller', instance: 1, anchor: 'power' } })).toEqual({
      action: 'push',
      subject: { device: 'robot-controller', instance: 1, anchor: 'power' },
    })
    expect(parseFact({ ...fact, target: undefined })).toBeNull()
    expect(parseFact({ ...fact, target: { ...fact.target, anchor: null } })).toBeNull()
    expect(parseFact({ action: 'push', subject: fact.subject, target: fact.target })).toBeNull()
    expect(parseFact({ ...fact, action: 'unplug' })).toBeNull()
    expect(parseFact({ ...fact, subject: { ...fact.subject, instance: 0 } })).toBeNull()
    expect(parseFact({ ...fact, subject: { ...fact.subject, device: 'Bad Slug' } })).toBeNull()
  })

  it('parses a board body and limits its size', () => {
    expect(parseBoard(body()).ok).toBe(true)
    expect(parseBoard(body({ board: Array(MAX_FACTS + 1).fill(fact) })).ok).toBe(false)
    expect(parseBoard(body({ mistakes: 101 })).ok).toBe(false)
    expect(parseBoard(body({ boardVersion: -1 })).ok).toBe(false)
    expect(parseBoard(body({ board: [{ ...fact, action: 'nope' }] })).ok).toBe(false)
  })
})
