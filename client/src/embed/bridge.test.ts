import { describe, expect, it } from 'vitest'
import { BRIDGE_VERSION, parseBridgeMessage, type FromScene, type ToScene } from './bridge'

const BENCH: ToScene = {
  v: 1,
  type: 'bench',
  bench: {
    placed: [
      { key: 'tray#1', hubDevice: 'lab-tray', at: { spot: 'table-centre' } },
      { key: 'bottle#1', hubDevice: 'plastic-bottle', at: { on: 'tray#1' } },
    ],
    containers: [{ key: 'bottle#1', fill: 0.4, tint: '--color-3d-lava', powder: false, wrong: false }],
    glow: ['table-left'],
    highlight: 'bottle#1',
  },
}

const EVERY_MESSAGE: (ToScene | FromScene)[] = [
  {
    v: 1,
    type: 'setup',
    hubModels: { 'plastic-bottle': { parts: [] } },
    roles: { 'plastic-bottle': ['container'] },
    reducedMotion: true,
  },
  BENCH,
  { v: 1, type: 'bench', bench: { placed: [], containers: [], glow: [], highlight: null } },
  { ...BENCH, bench: { placed: [], containers: [{ key: 'cup#1', fill: 1, tint: null, powder: false, wrong: false, solids: ['raw-egg'] }], glow: [], highlight: null } },
  { v: 1, type: 'camera', view: 'front' },
  { v: 1, type: 'camera', view: 'top' },
  { v: 1, type: 'camera', view: 'reset' },
  { v: 1, type: 'effect', key: 'bottle#1', effect: 'foam', strength: 'weak', tint: null, instant: false },
  { v: 1, type: 'effect', key: 'bottle#1', effect: 'foam', strength: 'full', tint: '--color-3d-lava', instant: true },
  { v: 1, type: 'flash', keys: ['bottle#1', 'table-left'] },
  { v: 1, type: 'stir', key: 'bottle#1' },
  { v: 1, type: 'clear', keys: ['bottle#1'] },
  { v: 1, type: 'look', key: 'bottle#1' },
  { v: 1, type: 'ready' },
  { v: 1, type: 'pick', ref: { item: 'plastic-bottle', instance: 1 } },
  { v: 1, type: 'pick-spot', spot: 'table-left' },
  { v: 1, type: 'error', message: 'WebGL is not available' },
  { v: 1, type: 'probe', id: 7, x: 120.5, y: 64 },
  { v: 1, type: 'probe-result', id: 7, key: 'bottle-or-cup#1' },
  { v: 1, type: 'probe-result', id: 8, key: null },
]

describe('the scene bridge', () => {
  it('round-trips every message type', () => {
    expect(BRIDGE_VERSION).toBe(1)
    for (const message of EVERY_MESSAGE) {
      expect(parseBridgeMessage(JSON.stringify(message))).toEqual(message)
    }
    const types = new Set(EVERY_MESSAGE.map((m) => m.type))
    expect(types).toEqual(
      new Set(['setup', 'bench', 'camera', 'effect', 'flash', 'stir', 'clear', 'look', 'ready', 'pick', 'pick-spot', 'error', 'probe', 'probe-result']),
    )
  })

  it('rejects unknown types and stale protocol versions', () => {
    for (const message of EVERY_MESSAGE) {
      expect(parseBridgeMessage(JSON.stringify({ ...message, v: 0 }))).toBeNull()
      expect(parseBridgeMessage(JSON.stringify({ ...message, v: 2 }))).toBeNull()
      expect(parseBridgeMessage(JSON.stringify({ ...message, v: '1' }))).toBeNull()
      const { v: _v, ...unversioned } = message
      expect(parseBridgeMessage(JSON.stringify(unversioned))).toBeNull()
    }
    expect(parseBridgeMessage(JSON.stringify({ v: 1, type: 'explode' }))).toBeNull()
    expect(parseBridgeMessage(JSON.stringify({ v: 1 }))).toBeNull()
  })

  it('rejects messages with missing or malformed fields', () => {
    const bad: unknown[] = [
      { v: 1, type: 'bench' },
      { v: 1, type: 'bench', bench: { placed: [], containers: [], glow: [] } },
      { v: 1, type: 'bench', bench: { ...BENCH.bench, placed: [{ key: 'a#1', hubDevice: 'x', at: { spot: 'roof' } }] } },
      { v: 1, type: 'bench', bench: { ...BENCH.bench, containers: [{ key: 'a#1', fill: '1', tint: null, powder: false, wrong: false }] } },
      { v: 1, type: 'camera', view: 'side' },
      { v: 1, type: 'effect' },
      { v: 1, type: 'effect', reaction: 'foam' },
      { v: 1, type: 'effect', key: 'a#1', effect: 'boom', strength: 'full', tint: null, instant: false },
      { v: 1, type: 'effect', key: 'a#1', effect: 'foam', strength: 'loud', tint: null, instant: false },
      { v: 1, type: 'react', key: 'a#1', effect: 'foam', strength: 'full', tint: null, instant: false },
      { v: 1, type: 'flash', keys: [1] },
      { v: 1, type: 'stir' },
      { v: 1, type: 'clear', keys: 'a#1' },
      { v: 1, type: 'look', key: 3 },
      { v: 1, type: 'setup', hubModels: {}, roles: { x: ['nope'] }, reducedMotion: false },
      { v: 1, type: 'setup', hubModels: { x: { parts: 'no' } }, roles: {}, reducedMotion: false },
      { v: 1, type: 'setup', hubModels: {}, roles: {} },
      { v: 1, type: 'pick', ref: { item: 'a' } },
      { v: 1, type: 'pick', ref: { item: 'a', instance: 1.5 } },
      { v: 1, type: 'pick-spot', spot: 'roof' },
      { v: 1, type: 'error' },
      { v: 1, type: 'probe', id: 1.5, x: 1, y: 1 },
      { v: 1, type: 'probe', id: 1, x: 'a', y: 1 },
      { v: 1, type: 'probe', id: 1, x: 1 },
      { v: 1, type: 'probe-result', id: 1, key: 3 },
      { v: 1, type: 'probe-result', key: null },
    ]
    for (const message of bad) expect(parseBridgeMessage(JSON.stringify(message))).toBeNull()
  })

  it('rejects an effect with any field missing', () => {
    const effect = { v: 1, type: 'effect', key: 'a#1', effect: 'foam', strength: 'full', tint: null, instant: false }
    for (const field of ['key', 'effect', 'strength', 'tint', 'instant']) {
      const { [field as keyof typeof effect]: _gone, ...rest } = effect
      expect(parseBridgeMessage(JSON.stringify(rest))).toBeNull()
    }
  })

  it('rejects non-JSON', () => {
    for (const raw of ['', 'not json', '{"v":1,', 'null', '42', '"ready"', '[]', '[{"v":1,"type":"ready"}]']) {
      expect(parseBridgeMessage(raw)).toBeNull()
    }
  })
})
