import { describe, expect, it } from 'vitest'
import { type CaseStudyDevice } from '../../api/types'
import { deviceLabel, splitDevices } from './caseStudyDisplay'

const device = (n: number, quantity = 1): CaseStudyDevice => ({
  slug: `d${n}`,
  name: `Device ${n}`,
  kind: 'sensor',
  quantity,
})
const devices = (count: number) => Array.from({ length: count }, (_, i) => device(i + 1))

describe('splitDevices', () => {
  it.each([0, 1, 4])('shows all %i devices without "+N more"', (count) => {
    const { visible, hidden } = splitDevices(devices(count))
    expect(visible).toHaveLength(count)
    expect(hidden).toEqual([])
  })

  it('shows 3 and puts the rest in "+N more", so there are never more than 4 slots', () => {
    const { visible, hidden } = splitDevices(devices(7))
    expect(visible.map((d) => d.slug)).toEqual(['d1', 'd2', 'd3'])
    expect(hidden.map((d) => d.slug)).toEqual(['d4', 'd5', 'd6', 'd7'])
    expect(splitDevices(devices(5)).hidden).toHaveLength(2)
  })
})

describe('deviceLabel', () => {
  it('adds the quantity only above 1', () => {
    expect(deviceLabel(device(1))).toBe('Device 1')
    expect(deviceLabel(device(1, 2))).toBe('Device 1 ×2')
  })
})
