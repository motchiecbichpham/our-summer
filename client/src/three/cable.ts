/**
 * A cable as a chain of points (Verlet rope): it hangs between its two ends, rests on the floor
 * and keeps its length. Pure maths, no three.js, so it can be unit tested.
 */
export type Vec3 = [number, number, number]

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2])
export const distance = (a: Vec3, b: Vec3) => len(sub(a, b))
const lerp = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

export type RopeOptions = {
  /** Gravity, in world units per step squared. */
  gravity?: number
  /** Constraint passes per step. More is stiffer. */
  iterations?: number
  /** 0..1, how much speed a point keeps between steps. */
  damping?: number
  /** The cable's radius, kept above the floor. */
  radius?: number
}

export class Rope {
  readonly length: number
  points: Vec3[]
  private prev: Vec3[]

  constructor(a: Vec3, b: Vec3, length: number, segments = 24) {
    this.length = Math.max(length, 1)
    this.points = Array.from({ length: segments + 1 }, (_, i) => lerp(a, b, i / segments))
    this.prev = this.points.map((p) => [...p] as Vec3)
  }

  get segment() {
    return this.length / (this.points.length - 1)
  }

  /** Moves the rope one step with its ends at `a` and `b`. */
  step(a: Vec3, b: Vec3, floorY: number, options: RopeOptions = {}) {
    const { gravity = 1.4, iterations = 16, damping = 0.9, radius = 3 } = options
    const pts = this.points
    const last = pts.length - 1
    for (let i = 1; i < last; i++) {
      const p = pts[i] as Vec3
      const q = this.prev[i] as Vec3
      const v = sub(p, q)
      this.prev[i] = [...p]
      pts[i] = [p[0] + v[0] * damping, p[1] + v[1] * damping - gravity, p[2] + v[2] * damping]
    }
    const seg = this.segment
    for (let k = 0; k < iterations; k++) {
      pts[0] = [...a]
      pts[last] = [...b]
      for (let i = 0; i < last; i++) {
        const p = pts[i] as Vec3
        const q = pts[i + 1] as Vec3
        const d = sub(q, p)
        const dist = len(d) || 1e-6
        const diff = (dist - seg) / dist
        const wp = i === 0 ? 0 : i + 1 === last ? 1 : 0.5
        const wq = 1 - wp
        if (i === 0 && i + 1 === last) continue
        pts[i] = [p[0] + d[0] * diff * wp, p[1] + d[1] * diff * wp, p[2] + d[2] * diff * wp]
        pts[i + 1] = [q[0] - d[0] * diff * wq, q[1] - d[1] * diff * wq, q[2] - d[2] * diff * wq]
      }
      for (let i = 1; i < last; i++) {
        const p = pts[i] as Vec3
        if (p[1] < floorY + radius) pts[i] = [p[0], floorY + radius, p[2]]
      }
    }
    pts[0] = [...a]
    pts[last] = [...b]
  }

  /** Settles the rope at once: many steps, no swing. */
  settle(a: Vec3, b: Vec3, floorY: number, options: RopeOptions = {}) {
    for (let i = 0; i < 60; i++) this.step(a, b, floorY, { ...options, damping: 0 })
  }
}

/**
 * When the ends are farther apart than the cable, how far the free end must move toward the held end
 * (a vector to add to the free end's part), or null when the cable is slack. The cable never unplugs.
 */
export function tightPull(held: Vec3, free: Vec3, length: number): Vec3 | null {
  const d = sub(held, free)
  const dist = len(d)
  if (dist <= length || dist === 0) return null
  const k = (dist - length) / dist
  return [d[0] * k, 0, d[2] * k]
}

/** A new cable's length: the kit's when it has one, otherwise a little slack on today's distance. */
export const cableLength = (a: Vec3, b: Vec3, kitLength?: number) => kitLength ?? Math.max(distance(a, b) * 1.3, 260)

/** Snaps a turn to steps (in radians), unless it is free. */
export function snapAngle(raw: number, step: number, free: boolean) {
  return free ? raw : Math.round(raw / step) * step
}
