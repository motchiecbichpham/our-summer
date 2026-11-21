import { describe, expect, it } from 'vitest'
import { butterBot } from './kits/butterBot'
import { KIT_DEVICE_SLUGS, KIT_SLUGS_WITH_MODELS, hasDeviceModel } from './kitSlugs'

describe('kit registry', () => {
  it('lists exactly the devices each kit can draw', () => {
    expect([...KIT_SLUGS_WITH_MODELS]).toEqual([butterBot.slug])
    expect([...KIT_DEVICE_SLUGS['butter-bot']].sort()).toEqual(Object.keys(butterBot.devices).sort())
  })

  it('knows which devices have a model', () => {
    expect(hasDeviceModel('butter-bot', 'gas-sensor')).toBe(true)
    expect(hasDeviceModel('butter-bot', 'water-pump')).toBe(false)
    expect(hasDeviceModel(null, 'gas-sensor')).toBe(false)
  })
})
