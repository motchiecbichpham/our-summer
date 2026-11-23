// The board rules exist on both sides: the client shows "done" and errors live, the server decides what it saves.
// They must agree, or the client shows "done" and the server refuses it (or the other way). This runs the same
// cases through both; when a rule changes on one side, change the other and add a case here.
import { describe, expect, it } from 'vitest'
import * as server from '../../../../server/src/simulation/check'
import { type Fact } from '../../api/types'
import { errorFacts, factKey, isDone, type SimModel } from './simulation'

const end = (device: string, anchor: string | null = null, instance = 1) => ({ device, instance, anchor })
const wire = (a: ReturnType<typeof end>, b: ReturnType<typeof end>): Fact => ({ action: 'connect_wire', subject: a, target: b })
const cable = (a: ReturnType<typeof end>, b: ReturnType<typeof end>): Fact => ({ action: 'connect_cable', subject: a, target: b })

const start: Fact[] = [{ action: 'attach', subject: end('led'), target: end('panel', 'slot-led') }]
const goal: Fact[] = [
  { action: 'attach', subject: end('led'), target: end('robot', 'spot-top') },
  wire(end('esp32', 'D2'), end('led', 'anode')),
  cable(end('usb'), end('esp32', 'usb')),
  { action: 'push', subject: end('robot', 'power') },
]

const facts: Fact[] = [
  ...start,
  ...goal,
  wire(end('led', 'anode'), end('esp32', 'D2')),
  cable(end('esp32', 'usb'), end('usb')),
  { action: 'plug_in', subject: end('usb'), target: end('esp32', 'usb') },
  { action: 'plug_in', subject: end('esp32', 'usb'), target: end('usb') },
  { action: 'attach', subject: end('led'), target: end('robot', 'spot-left') },
  { action: 'attach', subject: end('led', null, 2), target: end('robot', 'spot-top') },
  { action: 'push', subject: end('robot', 'reset') },
  { action: 'push', subject: { device: 'robot', instance: 1, anchor: 'power' } },
]

const boards: Fact[][] = [
  [],
  start,
  goal,
  [...start, ...goal],
  goal.slice(0, 2),
  [...goal.slice(0, 1), wire(end('led', 'anode'), end('esp32', 'D2')), cable(end('esp32', 'usb'), end('usb')), goal[3] as Fact],
  [...goal, { action: 'push', subject: end('robot', 'reset') }],
  [...goal, { action: 'plug_in', subject: end('esp32', 'usb'), target: end('usb') }],
  facts,
]

const model = (s: Fact[], g: Fact[]) => ({ start: s, goal: g }) as SimModel

describe('board rules, client and server', () => {
  it('key every fact the same way', () => {
    for (const fact of facts) expect(factKey(fact), JSON.stringify(fact)).toBe(server.factKey(fact))
  })

  it('agree on which facts are errors and when the board is done', () => {
    const pairs: [Fact[], Fact[]][] = [
      [start, goal],
      [[], goal],
      [[], []],
    ]
    for (const [s, g] of pairs) {
      for (const board of boards) {
        const label = JSON.stringify({ board, start: s, goal: g })
        expect(errorFacts(board, s, g), label).toEqual(server.errorFacts(board, s, g))
        expect(isDone(model(s, g), board), label).toBe(server.isDone(board, s, g))
      }
    }
  })

  it('covers both outcomes, so agreement means something', () => {
    expect(server.isDone(boards[5] as Fact[], start, goal)).toBe(true)
    expect(server.isDone(boards[7] as Fact[], start, goal)).toBe(false)
  })
})
