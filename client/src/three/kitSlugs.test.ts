import { describe, expect, it } from 'vitest'
import { butterBot } from './kits/butterBot'
import { KIT_ANCHORS, KIT_BASE, KIT_DEVICE_SLUGS, KIT_SCENERY, KIT_SLUGS_WITH_MODELS, hasDeviceModel } from './kitSlugs'

describe('kit registry', () => {
  it('lists exactly the devices each kit can draw', () => {
    expect([...KIT_SLUGS_WITH_MODELS]).toEqual([butterBot.slug])
    expect([...KIT_DEVICE_SLUGS['butter-bot']].sort()).toEqual(Object.keys(butterBot.devices).sort())
  })

  it('knows which devices have a model', () => {
    expect(hasDeviceModel('butter-bot', 'gas-sensor')).toBe(true)
    expect(hasDeviceModel('butter-bot', 'no-such-device')).toBe(false)
    expect(hasDeviceModel(null, 'gas-sensor')).toBe(false)
  })

  it('lists the same anchors, base and scenery as the kit file', () => {
    const fromKit: Record<string, { id: string; kind: string }[]> = {}
    for (const [slug, device] of Object.entries(butterBot.devices)) {
      fromKit[slug] = (device.anchors ?? []).map(({ id, kind }) => ({ id, kind }))
    }
    for (const [slug, scenery] of Object.entries(butterBot.board?.scenery ?? {})) {
      fromKit[slug] = scenery.anchors.map(({ id, kind }) => ({ id, kind }))
    }
    expect(KIT_ANCHORS['butter-bot']).toEqual(fromKit)
    expect(KIT_BASE['butter-bot']).toBe(butterBot.board?.base)
    expect(KIT_SCENERY['butter-bot']).toEqual(Object.keys(butterBot.board?.scenery ?? {}))
  })
})
