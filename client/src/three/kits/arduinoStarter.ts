import * as THREE from 'three'
import { type HubModel, type HubModelPart } from '../../api/types'
import { buildHubModel } from '../hubModel'
import { BREADBOARD, KIT_HUB_MODELS, UNO_PINS, holeId, pinId, railId } from '../kitSlugs'
import { type ModelBuilder, type PaletteKey } from '../parts'
import { type KitAnchor, type KitDefinition, type KitDevice } from '../types'

/**
 * The Arduino Starter Kit board, built from Device Hub models (shapes and pin positions from the hub's
 * markers, at the Hub pitch of 10 units per 2.54 mm). Anchor ids match `KIT_ANCHORS` in kitSlugs.ts.
 */
export const ARDUINO_STARTER = 'arduino-starter-kit'

type Marker = { name: string; at: [number, number, number]; dir?: string }
type Model = HubModel & { markers?: Marker[] }
type V3 = [number, number, number]

/** Hub specs are y-down; three.js is y-up. */
const up = (at: V3): V3 => [at[0], -at[1], at[2]]
const pinMarkers = (m: Model) => (m.markers ?? []).filter((x) => x.name.startsWith('PIN_'))
const marker = (m: Model, name: string) => {
  const found = (m.markers ?? []).find((x) => x.name === name)
  if (!found) throw new Error(`Hub model has no marker ${name}`)
  return up(found.at)
}

/** Depth a leg goes into a breadboard hole. */
const SINK = 8
const BASE_H = 18
const UNO_AT: V3 = [-215, BASE_H, 0]
const BREADBOARD_AT: V3 = [185, BASE_H, 0]

/** Bounds of a hub model from its parts (y-up), for placing it by its bottom. */
function boundsOf(model: Model) {
  const box = new THREE.Box3()
  for (const p of model.parts as HubModelPart[]) {
    if ('box' in p) {
      const [cx, cy, cz, w, h, d] = p.box
      box.expandByPoint(new THREE.Vector3(cx - w / 2, -cy - h / 2, cz - d / 2))
      box.expandByPoint(new THREE.Vector3(cx + w / 2, -cy + h / 2, cz + d / 2))
    } else {
      const { at, dia, len } = p.cyl
      const r = Math.max(dia, len) / 2
      box.expandByPoint(new THREE.Vector3(at[0] - r, -at[1] - r, at[2] - r))
      box.expandByPoint(new THREE.Vector3(at[0] + r, -at[1] + r, at[2] + r))
    }
  }
  return box
}

/** The leg that goes into the anchor hole: after turning by `yaw`, the one nearest the back, then the left. */
function firstLeg(model: Model, yaw: number): V3 {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
  const legs = pinMarkers(model).map((m) => {
    const at = up(m.at)
    const turned = new THREE.Vector3(...at).applyQuaternion(q)
    return { at, x: turned.x, z: turned.z }
  })
  legs.sort((a, b) => a.z - b.z || a.x - b.x)
  const leg = legs[0]
  if (!leg) throw new Error('A part that goes into a breadboard needs PIN_ markers')
  return leg.at
}

function recolor(model: Model, colors: Partial<Record<string, PaletteKey>>): Model {
  return {
    ...model,
    parts: model.parts.map((p) => {
      const color = colors[p.color]
      return color ? { ...p, color } : p
    }),
  }
}

const hubDevice = (model: Model, extra: Partial<KitDevice> = {}): KitDevice => ({
  build: (b) => buildHubModel(b, model),
  yaw: 0.6,
  pitch: 0.35,
  ...extra,
})

/** A part pushed into the breadboard by its legs. `yaw` turns it so its legs fit the holes (the button). */
const legged = (model: Model, yaw = 0): KitDevice => hubDevice(model, { seat: { at: firstLeg(model, yaw), yaw } })

function breadboardAnchors(model: Model): KitAnchor[] {
  const first = marker(model, 'PIN_C1_AE')
  const firstJ = marker(model, 'PIN_C1_FJ')
  const second = marker(model, 'PIN_C2_AE')
  const pitch = second[0] - first[0]
  const top = first[1]
  const anchors: KitAnchor[] = []
  for (let c = 1; c <= BREADBOARD.columns; c++) {
    const x = first[0] + (c - 1) * pitch
    for (const [row, r] of Object.entries(BREADBOARD.slotRows)) {
      const z = 'AC'.includes(row) ? first[2] + r * pitch : firstJ[2] - r * pitch
      anchors.push({ id: holeId(c, row), kind: 'slot', position: [x, top - SINK, z], size: 3 })
    }
    for (const [row, r] of Object.entries(BREADBOARD.wireRows)) {
      const z = row === 'D' ? first[2] + r * pitch : firstJ[2] - r * pitch
      anchors.push({ id: holeId(c, row), kind: 'pin', position: [x, top, z], normal: [0, 1, 0], size: 3 })
    }
  }
  for (const rail of BREADBOARD.rails) {
    const start = marker(model, `PIN_${rail}`)
    for (let i = 1; i <= BREADBOARD.railHoles; i++) {
      // Rail holes come in groups of 5; the anchor is the middle hole of group i.
      const x = start[0] + (i - 1) * 6 * pitch + 2 * pitch
      anchors.push({ id: railId(rail, i), kind: 'pin', position: [x, top, start[2]], normal: [0, 1, 0], size: 3 })
    }
  }
  return anchors
}

function buildBase(b: ModelBuilder) {
  const g = new THREE.Group()
  const plank = b.part(g, 0, -BASE_H / 2, 0, 820, BASE_H, 360, 'sand')
  for (const x of [-385, 385]) for (const z of [-160, 160]) b.disc(plank, 'top', x + 410 - 8, z + 180 - 8, 16, 'line-strong', 1)
  b.label(plank, 'top', 20, 330, 300, 22, 'ARDUINO STARTER KIT', 12, 'ink-2', 800)
  for (const y of [6, 12]) b.rect(plank, 'front', 0, y, 820, 1.2, 'line-strong', 0.8, false)
  b.rect(plank, 'bottom', 20, 20, 780, 320, 'amber', 1.2, false)
  return g
}

function buildMat(b: ModelBuilder) {
  const g = new THREE.Group()
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1500, 12, 1000), b.mat('mat'))
  slab.position.y = -6
  b.outline(slab)
  g.add(slab)
  const top = { group: g, cx: 0, cy: 6, cz: 0, w: 1500, h: 12, d: 1000 }
  for (let i = 0; i < 6; i++) b.rect(top, 'top', 60 + i * 120, 40, 100, 70, 'green-2', 1, false)
  b.label(top, 'top', 1060, 40, 400, 30, 'STARTER KIT · WORK MAT', 16, 'ink-2', 800)
  return g
}

/** Builds the kit from the hub models named in KIT_HUB_MODELS (keyed by hub slug). */
export function buildArduinoStarterKit(models: Record<string, Model>): KitDefinition {
  const map = KIT_HUB_MODELS[ARDUINO_STARTER] ?? {}
  const model = (device: string) => {
    const slug = map[device]
    const found = slug ? models[slug] : undefined
    if (!found) throw new Error(`Missing hub model for ${device}`)
    return found
  }
  const uno = model('arduino-uno')
  const unoBox = boundsOf(uno)
  const unoAnchors: KitAnchor[] = UNO_PINS.map((pin) => ({
    id: pinId(pin),
    kind: 'pin',
    position: marker(uno, `PIN_${pin}`),
    normal: [0, 1, 0],
    size: 3,
  }))
  const breadboard = { ...model('breadboard'), parts: model('breadboard').parts.filter((p) => !String(p.id ?? '').startsWith('jumper')) }

  return {
    slug: ARDUINO_STARTER,
    devices: {
      'arduino-uno': hubDevice(uno, {
        anchors: unoAnchors,
        seat: { at: [(unoBox.min.x + unoBox.max.x) / 2, unoBox.min.y, (unoBox.min.z + unoBox.max.z) / 2] },
      }),
      'light-sensor': legged(model('light-sensor')),
      potentiometer: legged(model('potentiometer')),
      'push-button': legged(model('push-button'), Math.PI / 2),
      'led-white': legged(recolor(model('led-white'), { 'red-ink': 'raised', error: 'sand' })),
      'resistor-220': legged(model('resistor-220')),
      'resistor-10k': legged(model('resistor-10k')),
    },
    views: [],
    build: () => new THREE.Group(),
    board: {
      mat: buildMat,
      basePosition: [0, 0, 0],
      scenery: {
        'wooden-base': {
          build: buildBase,
          anchors: [{ id: 'mount-uno', kind: 'mount', position: UNO_AT }],
          position: [0, 0, -60],
          rotation: [0, 0, 0],
        },
        breadboard: {
          build: (b) => buildHubModel(b, breadboard),
          anchors: breadboardAnchors(breadboard),
          position: [BREADBOARD_AT[0], BREADBOARD_AT[1], -60],
          rotation: [0, 0, 0],
        },
      },
      view: { target: [0, 40, 40], dist: 1500, yaw: 0.35, pitch: 0.75 },
    },
  }
}
