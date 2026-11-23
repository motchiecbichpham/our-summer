import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { type HubModel } from '../api/types'
import { buildArduinoStarterKit } from './kits/arduinoStarter'
import { butterBot } from './kits/butterBot'
import { KIT_ANCHORS, KIT_BASE, KIT_DEVICE_SLUGS, KIT_HUB_MODELS, KIT_SCENERY, KIT_SLUGS_WITH_MODELS, hasDeviceModel } from './kitSlugs'
import { type KitDefinition } from './types'

// The Device Hub specs the hub seeds are written from, so the kit is checked against the real models.
const specs = import.meta.glob<{ default: HubModel }>('../../../docs/3d-objects/*.mjs', { eager: true })
const hubModel = (slug: string) => {
  const spec = specs[`../../../docs/3d-objects/${slug}.mjs`]
  if (!spec) throw new Error(`No hub spec for ${slug}`)
  return spec.default
}
const arduino = buildArduinoStarterKit(
  Object.fromEntries(Object.values(KIT_HUB_MODELS['arduino-starter-kit'] ?? {}).map((slug) => [slug, hubModel(slug)])),
)

const anchorsOfKit = (kit: KitDefinition) => {
  const fromKit: Record<string, { id: string; kind: string }[]> = {}
  for (const [slug, device] of Object.entries(kit.devices)) {
    if (device.anchors?.length) fromKit[slug] = device.anchors.map(({ id, kind }) => ({ id, kind }))
  }
  for (const [slug, scenery] of Object.entries(kit.board?.scenery ?? {})) {
    fromKit[slug] = scenery.anchors.map(({ id, kind }) => ({ id, kind }))
  }
  return fromKit
}

describe('kit registry', () => {
  it('lists exactly the devices each kit can draw', () => {
    expect([...KIT_SLUGS_WITH_MODELS]).toEqual([butterBot.slug, arduino.slug])
    expect([...KIT_DEVICE_SLUGS['butter-bot']].sort()).toEqual(Object.keys(butterBot.devices).sort())
    expect([...KIT_DEVICE_SLUGS['arduino-starter-kit']].sort()).toEqual(Object.keys(arduino.devices).sort())
  })

  it('knows which devices have a model', () => {
    expect(hasDeviceModel('butter-bot', 'gas-sensor')).toBe(true)
    expect(hasDeviceModel('butter-bot', 'no-such-device')).toBe(false)
    expect(hasDeviceModel(null, 'gas-sensor')).toBe(false)
  })

  it('lists the same anchors, base and scenery as the kit file', () => {
    expect(KIT_ANCHORS['butter-bot']).toEqual(anchorsOfKit(butterBot))
    expect(KIT_BASE['butter-bot']).toBe(butterBot.board?.base)
    expect(KIT_SCENERY['butter-bot']).toEqual(Object.keys(butterBot.board?.scenery ?? {}))
    expect(KIT_ANCHORS['arduino-starter-kit']).toEqual(anchorsOfKit(arduino))
    expect(KIT_BASE['arduino-starter-kit']).toBeUndefined()
    expect(arduino.board?.base).toBeUndefined()
    expect(KIT_SCENERY['arduino-starter-kit']).toEqual(Object.keys(arduino.board?.scenery ?? {}))
  })

  it('seats each breadboard part with every leg in a hole', () => {
    const board = arduino.board?.scenery.breadboard
    // Every hole of the grid: the columns and rows of the slot anchors, all five rows on each side.
    const slots = (board?.anchors ?? []).filter((a) => a.kind === 'slot')
    const xs = [...new Set(slots.map((a) => a.position[0]))]
    const rowA = slots.find((a) => a.id === 'c1-a')?.position[2] ?? 0
    const rowJ = slots.find((a) => a.id === 'c1-j')?.position[2] ?? 0
    const zs = [0, 1, 2, 3, 4].flatMap((r) => [rowA + r * 10, rowJ - r * 10])
    const holes = xs.flatMap((x) => zs.map((z) => new THREE.Vector3(x, 0, z)))
    const cases: [string, string][] = [
      ['light-sensor', 'c3-a'],
      ['potentiometer', 'c11-a'],
      ['push-button', 'c18-a'],
      ['resistor-10k', 'c4-c'],
      ['led-white', 'c5-j'],
    ]
    for (const [device, anchorId] of cases) {
      const def = arduino.devices[device]
      const anchor = board?.anchors.find((a) => a.id === anchorId)
      if (!def?.seat || !anchor) throw new Error(`${device} can't be seated`)
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), def.seat.yaw ?? 0)
      const at = new THREE.Vector3(...anchor.position).sub(new THREE.Vector3(...def.seat.at).applyQuaternion(q))
      const spec = hubModel(KIT_HUB_MODELS['arduino-starter-kit']?.[device] ?? '') as HubModel & { markers: { name: string; at: number[] }[] }
      for (const pin of spec.markers.filter((m) => m.name.startsWith('PIN_'))) {
        const [x = 0, y = 0, z = 0] = pin.at
        const leg = new THREE.Vector3(x, -y, z).applyQuaternion(q).add(at)
        const near = Math.min(...holes.map((h) => Math.hypot(h.x - leg.x, h.z - leg.z)))
        expect(near, `${device} ${pin.name}`).toBeLessThan(0.5)
      }
    }
  })
})
