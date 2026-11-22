import { describe, expect, it } from 'vitest'
import { type Fact, type SessionDevice } from '../../api/types'
import { anchorsOf, KIT_BASE, KIT_SCENERY } from '../../three/kitSlugs'
import {
  allParts,
  anchorOptions,
  applyIntent,
  errorFacts,
  initialBoard,
  isDone,
  joinTargets,
  partOptions,
  placeTargets,
  progressCount,
  pullOffIntent,
  stateLines,
  trayTiles,
  type Intent,
  type Outcome,
  type SimModel,
} from './simulation'

const device = (slug: string, quantity = 1): SessionDevice => ({
  slug,
  name: slug,
  kind: 'sensor',
  quantity,
  shortDescription: '',
  purpose: null,
})
const e = (device: string, anchor: string | null = null, instance = 1) => ({ device, instance, anchor })
const robot = { device: 'robot-controller', instance: 1 }
const gas1 = { device: 'gas-sensor', instance: 1 }
const gas2 = { device: 'gas-sensor', instance: 2 }
const led = { device: 'led-module', instance: 1 }
const ir = { device: 'ir-module', instance: 1 }
const speaker = { device: 'speaker', instance: 1 }
const at = (p: { device: string; instance: number }, anchor: string) => ({ ...p, anchor })

const start: Fact[] = [{ action: 'attach', subject: e('led-module'), target: e('module-panel', 'slot-led') }]
const goal: Fact[] = [
  { action: 'insert', subject: e('gas-sensor'), target: e('robot-controller', 'slot-1') },
  { action: 'attach', subject: e('gas-sensor', null, 2), target: e('robot-controller', 'spot-left') },
  { action: 'attach', subject: e('led-module'), target: e('robot-controller', 'spot-top') },
  { action: 'connect', subject: e('ir-module'), target: e('robot-controller', 'connector-front') },
  { action: 'mount', subject: e('speaker'), target: e('robot-controller', 'mount-back') },
  { action: 'tighten', subject: e('speaker', 'screw-1') },
  { action: 'secure', subject: e('speaker', 'latch') },
  { action: 'plug_in', subject: e('speaker', 'plug'), target: e('robot-controller', 'port-1') },
  { action: 'connect_cable', subject: e('gas-sensor', 'port'), target: e('robot-controller', 'port-2') },
  { action: 'connect_wire', subject: e('gas-sensor', 'pin-a', 2), target: e('robot-controller', 'pin-1') },
  { action: 'push', subject: e('robot-controller', 'power') },
]
const model: SimModel = {
  devices: [device('gas-sensor', 2), device('robot-controller'), device('led-module'), device('ir-module'), device('speaker')],
  base: KIT_BASE['butter-bot'] ?? null,
  scenery: KIT_SCENERY['butter-bot'] ?? [],
  anchorsOf: (part) => anchorsOf('butter-bot', part),
  start,
  goal,
}

function run(board: Fact[], ...intents: Intent[]): Fact[] {
  for (const intent of intents) {
    const outcome = applyIntent(model, board, intent)
    if (outcome.kind !== 'applied') throw new Error(`${intent.action} was ${outcome.kind}`)
    board = outcome.board
  }
  return board
}
const applied = (o: Outcome) => {
  if (o.kind !== 'applied') throw new Error(`Expected applied, got ${o.kind}`)
  return o
}
const warned = (o: Outcome) => {
  if (o.kind !== 'warning') throw new Error(`Expected a warning, got ${o.kind}`)
  return o
}

const solution: Intent[] = [
  { action: 'insert', part: gas1, target: at(robot, 'slot-1') },
  { action: 'attach', part: gas2, target: at(robot, 'spot-left') },
  { action: 'attach', part: led, target: at(robot, 'spot-top') },
  { action: 'connect', part: ir, target: at(robot, 'connector-front') },
  { action: 'mount', part: speaker, target: at(robot, 'mount-back') },
  { action: 'tighten', anchor: at(speaker, 'screw-1') },
  { action: 'secure', anchor: at(speaker, 'latch') },
  { action: 'plug_in', from: at(speaker, 'plug'), to: at(robot, 'port-1') },
  { action: 'connect_cable', from: at(gas1, 'port'), to: at(robot, 'port-2') },
  { action: 'connect_wire', from: at(gas2, 'pin-a'), to: at(robot, 'pin-1') },
  { action: 'push', anchor: at(robot, 'power') },
]

describe('the simulation rules', () => {
  const board0 = initialBoard(model, null)

  it('starts from the start facts, which are never errors', () => {
    expect(board0).toEqual(start)
    expect(errorFacts(board0, start, goal)).toEqual([])
    expect(progressCount(model, board0)).toBe(0)
  })

  it('finishes with the right build, by every fact action', () => {
    const board = run(board0, ...solution)
    expect(progressCount(model, board)).toBe(goal.length)
    expect(isDone(model, board)).toBe(true)
  })

  it('applies a wrong action, counts a mistake and names the fix; the fix shows "Fixed!"', () => {
    const wrong = applied(applyIntent(model, board0, { action: 'insert', part: ir, target: at(robot, 'slot-1') }))
    expect(wrong.mistake).toBe(true)
    expect(wrong.feedback).toMatchObject({ tone: 'error', key: 'sim.err.placeRemove' })
    expect(errorFacts(wrong.board, start, goal)).toHaveLength(1)

    const fixed = applied(applyIntent(model, wrong.board, { action: 'remove', part: ir }))
    expect(fixed.mistake).toBe(false)
    expect(fixed.feedback).toMatchObject({ tone: 'ok', key: 'sim.fixed' })
    expect(errorFacts(fixed.board, start, goal)).toEqual([])
  })

  it('names the fix for each kind of wrong fact', () => {
    let board = run(board0, ...solution.slice(0, 5))
    const cases: [Intent, string][] = [
      [{ action: 'connect_cable', from: at(gas1, 'port'), to: at(robot, 'port-1') }, 'sim.err.cable'],
      [{ action: 'connect_wire', from: at(gas2, 'pin-a'), to: at(robot, 'pin-2') }, 'sim.err.wire'],
      [{ action: 'tighten', anchor: at(gas1, 'screw') }, 'sim.err.tighten'],
      [{ action: 'attach', part: gas1, target: at(robot, 'spot-right') }, 'sim.err.placeDetach'],
    ]
    for (const [intent, key] of cases) {
      const o = applied(applyIntent(model, board, intent))
      expect(o.feedback?.key, intent.action).toBe(key)
    }
    board = run(board, { action: 'plug_in', from: at(speaker, 'plug'), to: at(robot, 'port-2') })
    expect(errorFacts(board, start, goal)[0]?.action).toBe('plug_in')
  })

  it('refuses impossible actions with a warning and no mistake', () => {
    const board = run(board0, solution[0] as Intent)
    const taken = warned(applyIntent(model, board, { action: 'insert', part: ir, target: at(robot, 'slot-1') }))
    expect(taken.feedback.key).toBe('sim.warn.takenPart')
    expect(taken.flash).toEqual(['robot-controller#1@slot-1'])

    const cabled = run(board, { action: 'connect_cable', from: at(gas1, 'port'), to: at(robot, 'port-2') })
    expect(warned(applyIntent(model, cabled, { action: 'plug_in', from: at(speaker, 'plug'), to: at(robot, 'port-2') })).feedback.key).toBe(
      'sim.warn.notPlaced',
    )
    const mounted = run(cabled, solution[4] as Intent)
    expect(
      warned(applyIntent(model, mounted, { action: 'plug_in', from: at(speaker, 'plug'), to: at(robot, 'port-2') })).feedback.key,
    ).toBe('sim.warn.takenCable')

    const screwed = run(mounted, { action: 'tighten', anchor: at(speaker, 'screw-1') })
    expect(warned(applyIntent(model, screwed, { action: 'remove', part: speaker })).feedback.key).toBe('sim.warn.screwed')
    const latched = run(mounted, { action: 'secure', anchor: at(speaker, 'latch') })
    expect(warned(applyIntent(model, latched, { action: 'remove', part: speaker })).feedback.key).toBe('sim.warn.latched')
    expect(warned(applyIntent(model, board0, { action: 'tighten', anchor: at(speaker, 'screw-1') })).feedback.key).toBe(
      'sim.warn.nothingToHold',
    )
  })

  it('removing a part takes its cables, screws and the parts on it along', () => {
    let board = run(board0, solution[0] as Intent, solution[8] as Intent)
    board = run(board, { action: 'remove', part: gas1 })
    expect(board).toEqual(start)

    board = run(board0, solution[4] as Intent, solution[7] as Intent, { action: 'tighten', anchor: at(speaker, 'screw-1') })
    board = run(board, { action: 'loosen', anchor: at(speaker, 'screw-1') }, { action: 'remove', part: speaker })
    expect(board).toEqual(start)
  })

  it('moves a part from the panel straight to the robot, and undoes each fastening with its opposite', () => {
    let board = run(board0, solution[2] as Intent)
    expect(board).toEqual([goal[2]])
    board = run(board, { action: 'push', anchor: at(robot, 'power') }, { action: 'pull', anchor: at(robot, 'power') })
    board = run(board, solution[3] as Intent, { action: 'detach', part: ir })
    board = run(board, solution[4] as Intent, solution[6] as Intent, { action: 'pull', anchor: at(speaker, 'latch') })
    board = run(board, solution[7] as Intent, { action: 'unplug', anchor: at(robot, 'port-1') })
    expect(board).toEqual([goal[2], goal[4]])
  })

  it('pulls a part off with the action that undoes its placement', () => {
    expect(pullOffIntent(board0, led)).toEqual({ action: 'detach', part: led })
    expect(pullOffIntent(board0, gas1)).toBeNull()
    let board = run(board0, solution[0] as Intent, solution[8] as Intent)
    expect(pullOffIntent(board, gas1)).toEqual({ action: 'remove', part: gas1 })
    board = run(board, pullOffIntent(board, gas1) as Intent)
    expect(board).toEqual(start)
    board = run(board0, solution[3] as Intent)
    expect(pullOffIntent(board, ir)).toEqual({ action: 'detach', part: ir })
    board = run(board0, solution[4] as Intent, { action: 'tighten', anchor: at(speaker, 'screw-1') })
    expect(warned(applyIntent(model, board, pullOffIntent(board, speaker) as Intent)).feedback.key).toBe('sim.warn.screwed')
    expect(pullOffIntent(board0, robot)).toBeNull()
  })

  it('offers only possible actions, and every possible target right or wrong', () => {
    expect(partOptions(model, board0, gas1).map((o) => o.action)).toEqual(['insert', 'attach', 'mount', 'connect'])
    expect(partOptions(model, board0, led).map((o) => o.action)).toContain('detach')
    expect(partOptions(model, board0, robot).map((o) => o.action)).toEqual([
      'connect_cable', 'connect_cable', 'connect_wire', 'connect_wire', 'push',
    ])
    const spots = placeTargets(model, board0, gas1, 'attach').map((t) => t.ref.anchor)
    expect(spots).toEqual(['spot-left', 'spot-right', 'spot-top'])

    const board = run(board0, solution[0] as Intent, solution[8] as Intent)
    expect(anchorOptions(model, board, at(robot, 'port-2')).map((o) => o.action)).toEqual(['unplug'])
    const ports = joinTargets(model, board, at(gas1, 'port'), 'connect_cable')
    expect(ports.map((t) => [t.ref.device, t.ref.anchor, t.free])).toEqual([
      ['robot-controller', 'port-1', true],
      ['robot-controller', 'port-2', false],
      ['led-module', 'port', true],
    ])
  })

  it('counts tray tiles down, and marks wrong ones', () => {
    const board = run(board0, { action: 'attach', part: gas1, target: at(robot, 'spot-top') })
    const gas = trayTiles(model, board).find((t) => t.device.slug === 'gas-sensor')
    expect(gas).toMatchObject({ left: 1, onBoard: true, wrong: true })
    expect(allParts(model)).toHaveLength(6)
  })

  it('describes the state of a part, wrong lines included', () => {
    expect(stateLines(model, board0, led)[0]?.key).toBe('sim.state.in.module-panel')
    expect(stateLines(model, board0, gas1)[0]?.key).toBe('sim.state.tray')
    const board = run(board0, solution[0] as Intent, { action: 'connect_cable', from: at(gas1, 'port'), to: at(robot, 'port-1') })
    expect(stateLines(model, board, gas1).map((l) => [l.key, l.wrong])).toEqual([
      ['sim.state.insert', false],
      ['sim.state.connect_cable', true],
    ])
  })
})
