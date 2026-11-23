import { describe, expect, it } from 'vitest'
import { Rope, cableLength, distance, snapAngle, tightPull, type Vec3 } from './cable'

const total = (pts: Vec3[]) => pts.slice(1).reduce((sum, p, i) => sum + distance(p, pts[i] as Vec3), 0)

describe('the cable', () => {
  const a: Vec3 = [0, 200, 0]
  const b: Vec3 = [300, 200, 0]

  it('keeps its length and sags below the line between its ends', () => {
    const rope = new Rope(a, b, 450)
    rope.settle(a, b, 0)
    expect(total(rope.points)).toBeGreaterThan(440)
    expect(total(rope.points)).toBeLessThan(460)
    const middle = rope.points[12] as Vec3
    expect(middle[1]).toBeLessThan(150)
    expect(rope.points[0]).toEqual(a)
    expect(rope.points[24]).toEqual(b)
  })

  it('rests on the floor instead of going through it', () => {
    const rope = new Rope([0, 20, 0], [100, 20, 0], 600)
    rope.settle([0, 20, 0], [100, 20, 0], 10, { radius: 3 })
    expect(Math.min(...rope.points.map((p) => p[1]))).toBeGreaterThanOrEqual(13 - 1e-6)
  })

  it('pulls the free end along when stretched, and never when slack', () => {
    expect(tightPull([0, 0, 0], [100, 50, 0], 200)).toBeNull()
    const pull = tightPull([0, 0, 0], [300, 0, 0], 200) as Vec3
    expect(pull[0]).toBeCloseTo(-100)
    expect(pull[1]).toBe(0)
    expect(pull[2]).toBe(0)
  })

  it('takes the kit length, or gives a little slack', () => {
    expect(cableLength(a, b, 500)).toBe(500)
    expect(cableLength(a, b)).toBeCloseTo(390)
    expect(cableLength(a, [10, 200, 0])).toBe(260)
  })
})

describe('turning a held part', () => {
  const step = Math.PI / 12
  it('snaps to 15° steps unless free', () => {
    expect(snapAngle(0.2, step, false)).toBeCloseTo(step)
    expect(snapAngle(0.1, step, false)).toBe(0)
    expect(snapAngle(0.2, step, true)).toBe(0.2)
  })
})
