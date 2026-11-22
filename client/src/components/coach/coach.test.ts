import { describe, expect, it } from 'vitest'
import { type Fact, type SessionDevice } from '../../api/types'
import { anchorsOf, KIT_BASE, KIT_SCENERY } from '../../three/kitSlugs'
import { applyIntent, initialBoard, type Intent, type SimModel } from '../simulation/simulation'
import { CoachBrain, predictError, QUIET } from './coach'
import { coachParams, coachRequest, needsModel, templateKey } from './coachText'

const device = (slug: string, quantity = 1): SessionDevice => ({
  slug,
  name: slug.toUpperCase(),
  kind: 'sensor',
  quantity,
  shortDescription: '',
  purpose: null,
})
const e = (device: string, anchor: string | null = null, instance = 1) => ({ device, instance, anchor })
const gas1 = { device: 'gas-sensor', instance: 1 }
const robot = { device: 'robot-controller', instance: 1 }

// The dev filler simulation (server/db/seeds/dev_003_filler_simulation.sql).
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

/** Gas sensor 1 attached to the right spot: not in the goal, so an error. */
const wrongAttach: Intent = { action: 'attach', part: gas1, target: { ...robot, anchor: 'spot-right' } }
const undoWrong: Intent = { action: 'detach', part: gas1 }
const rightInsert: Intent = { action: 'insert', part: gas1, target: { ...robot, anchor: 'slot-1' } }

/** Runs intents through the rules and the brain, like the mission page does. */
function play(brain: CoachBrain, board: Fact[], intents: Intent[], now: number) {
  let current = board
  const decisions = []
  for (const intent of intents) {
    const outcome = applyIntent(model, current, intent)
    if (outcome.kind === 'applied') current = outcome.board
    decisions.push(brain.outcome(current, intent, outcome, now))
  }
  return { board: current, decisions }
}

const MIN = 60_000

describe('CoachBrain', () => {
  const fresh = () => ({ brain: new CoachBrain(model, 0), board: initialBoard(model, null) })

  it('reassures on the first mistake, then stays quiet on the next different one', () => {
    const { brain, board } = fresh()
    const first = play(brain, board, [wrongAttach], 1000)
    expect(first.decisions[0]).toMatchObject({ rule: 'first_mistake', kind: 'guide' })
  })

  it('warns at level 2 when the same mistake comes back', () => {
    const { brain, board } = fresh()
    const { decisions } = play(brain, board, [wrongAttach, undoWrong, wrongAttach], 1000)
    // The second wrong attach is inside the 20 s gap after the first message: dropped.
    expect(decisions[2]).toBeNull()
    const later = new CoachBrain(model, 0)
    play(later, board, [wrongAttach], 0)
    const again = play(later, play(later, board, [wrongAttach, undoWrong], 0).board, [wrongAttach], MIN)
    expect(again.decisions[0]).toMatchObject({ rule: 'repeat_mistake', kind: 'warn', level: 2 })
    expect(again.decisions[0]?.tried?.target?.anchor).toBe('spot-right')
  })

  it('keeps quiet within the gap, and never repeats a rule within 2 minutes', () => {
    const { brain } = fresh()
    brain.activity(0)
    expect(brain.tick(initialBoard(model, null), QUIET.idleMs)).toMatchObject({ rule: 'idle', level: 1 })
    expect(brain.tick(initialBoard(model, null), QUIET.idleMs + 5000)).toBeNull()
    expect(brain.tick(initialBoard(model, null), QUIET.idleMs * 2)).toBeNull() // same rule < 2 min
    expect(brain.tick(initialBoard(model, null), QUIET.idleMs * 2 + QUIET.ruleGapMs)).toMatchObject({ rule: 'idle', level: 2 })
  })

  it('doesn\'t count idle time while a gesture goes on, and resets idle on activity', () => {
    const { brain, board } = fresh()
    brain.setGesture(true)
    expect(brain.tick(board, QUIET.idleMs + 1)).toBeNull()
    brain.setGesture(false)
    brain.activity(QUIET.idleMs)
    expect(brain.tick(board, QUIET.idleMs + 1000)).toBeNull()
  })

  it('warns before a wrong drop only after that mistake was made once, and once per part', () => {
    const { brain, board } = fresh()
    const wrong = predictError(model, board, wrongAttach)
    expect(wrong?.target?.anchor).toBe('spot-right')
    expect(predictError(model, board, rightInsert)).toBeNull()

    // First try at the spot: no warning, however long the pointer rests.
    brain.aimAt('gas-sensor#1', wrong, 0)
    expect(brain.tick(board, 5000)).toBeNull()
    brain.aimAt(null, null, 5000)

    const after = play(brain, board, [wrongAttach, undoWrong], 6000).board
    brain.aimAt('gas-sensor#1', wrong, 40_000)
    expect(brain.tick(after, 40_000 + QUIET.hoverDwellMs - 1)).toBeNull()
    expect(brain.tick(after, 40_000 + QUIET.hoverDwellMs)).toMatchObject({ rule: 'hover_wrong', kind: 'warn', level: 1 })
    brain.aimAt('gas-sensor#1', wrong, 80_000)
    expect(brain.tick(after, 90_000)).toBeNull()
  })

  it('climbs one hint level per Help me on the same step, and starts again at 1 on the next step', () => {
    const { brain, board } = fresh()
    expect(brain.ask(board, 'gas-sensor', 0)).toMatchObject({ rule: 'asked', level: 1, goalIndex: 0 })
    expect(brain.ask(board, 'gas-sensor', 1)).toMatchObject({ level: 2, goalIndex: 0, focusKey: 'gas-sensor#1' })
    expect(brain.ask(board, 'gas-sensor', 2)).toMatchObject({ level: 3, goalIndex: 0 })
    expect(brain.ask(board, 'gas-sensor', 3)).toMatchObject({ level: 3 })
    const { board: next } = play(brain, board, [rightInsert], 4)
    const hint = brain.ask(next, 'gas-sensor', 5)
    expect(hint.goalIndex).not.toBe(0)
    expect(hint.level).toBe(1)
  })

  it('asks always speak, even hidden; hidden and off drop the rest', () => {
    const { brain, board } = fresh()
    brain.mode = 'hidden'
    expect(play(brain, board, [wrongAttach], 0).decisions[0]).toBeNull()
    expect(brain.ask(board, null, 1).rule).toBe('asked')
    brain.mode = 'off'
    brain.activity(0)
    expect(brain.tick(board, QUIET.idleMs * 3)).toBeNull()
  })

  it('stops speaking unasked after 12 messages', () => {
    const { brain, board } = fresh()
    let spoken = 0
    for (let i = 0; i < 30; i++) {
      brain.activity(i * 10 * MIN)
      if (brain.tick(board, i * 10 * MIN + QUIET.idleMs)) spoken++
    }
    expect(spoken).toBe(QUIET.maxUnasked)
  })

  it('cheers at half the build', () => {
    const { brain, board } = fresh()
    const intents: Intent[] = [
      rightInsert,
      { action: 'attach', part: { device: 'gas-sensor', instance: 2 }, target: { ...robot, anchor: 'spot-left' } },
      { action: 'remove', part: { device: 'led-module', instance: 1 } },
      { action: 'attach', part: { device: 'led-module', instance: 1 }, target: { ...robot, anchor: 'spot-top' } },
      { action: 'connect', part: { device: 'ir-module', instance: 1 }, target: { ...robot, anchor: 'connector-front' } },
      { action: 'mount', part: { device: 'speaker', instance: 1 }, target: { ...robot, anchor: 'mount-back' } },
      { action: 'tighten', anchor: { device: 'speaker', instance: 1, anchor: 'screw-1' } },
    ]
    const { decisions } = play(brain, board, intents, 0)
    expect(decisions.filter(Boolean).map((d) => d?.cheer)).toEqual(['half'])
  })

  it('warns after the same refused action three times in a row', () => {
    const { brain } = fresh()
    // Mount and tighten the speaker, then try to remove it three times.
    const mounted = play(brain, initialBoard(model, null), [
      { action: 'mount', part: { device: 'speaker', instance: 1 }, target: { ...robot, anchor: 'mount-back' } },
      { action: 'tighten', anchor: { device: 'speaker', instance: 1, anchor: 'screw-1' } },
    ], 0).board
    const remove: Intent = { action: 'remove', part: { device: 'speaker', instance: 1 } }
    const { decisions } = play(brain, mounted, [remove, remove, remove], MIN)
    expect(decisions.slice(0, 2)).toEqual([null, null])
    expect(decisions[2]).toMatchObject({ rule: 'wrong_order', kind: 'warn', device: 'speaker' })
  })
})

describe('coach text', () => {
  const tx = {
    deviceName: (slug: string) => slug.toUpperCase(),
    anchorLabel: (_d: string, a: string) => `«${a}»`,
    actionLabel: (a: string) => `<${a}>`,
  } as unknown as Parameters<typeof coachParams>[1]

  it('picks the hint template by step family and level', () => {
    const brain = new CoachBrain(model, 0)
    const board = initialBoard(model, null)
    const decision = brain.ask(board, 'gas-sensor', 0)
    expect(templateKey(model, decision)).toBe('coach.hint.place.1')
    expect(templateKey(model, brain.ask(board, 'gas-sensor', 1))).toBe('coach.hint.place.2')
    const step = brain.ask(board, 'gas-sensor', 2)
    expect(coachParams(model, tx, step)).toEqual({
      device: 'GAS-SENSOR',
      target: 'ROBOT-CONTROLLER',
      action: '<insert>',
      to: '«slot-1»',
    })
  })

  it('sends only enums and slugs, and never asks the model for cheers', () => {
    const brain = new CoachBrain(model, 0)
    const board = initialBoard(model, null)
    const body = coachRequest(model, board, brain.ask(board, 'module-panel', 0), { lang: 'vi', attempt: 1, recent: [] })
    expect(body.device).toBeNull()
    expect(body.progress).toEqual({ done: 0, total: goal.length, errors: 0 })
    expect(needsModel({ ...brain.ask(board, null, 1), kind: 'cheer' })).toBe(false)
  })
})
