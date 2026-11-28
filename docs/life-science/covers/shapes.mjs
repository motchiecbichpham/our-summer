// Flat-scene helpers for the Life Science covers. A cover is a 3D-pipeline spec seen from straight in front
// (yaw 0, pitch 0): boxes and z-axis cylinders on layers (`z`), so the front view reads as a flat 2D picture.
// Frame: x -640..640, y -360..360 (y down), clipped to 1280x720 by build.mjs.

export const FRONT = [{ label: 'Front', yaw: 0, pitch: 0 }]
const LAYER = 6
const deg = (r) => (r * 180) / Math.PI

/** A rectangle centred on (x, y). `rz` turns it on screen (positive lifts its right end). */
export const rect = (id, x, y, w, h, color, z = 1, { rz = 0, line = true } = {}) => ({
  id,
  box: [x, y, z * LAYER, w, h, 4],
  color,
  ...(rz ? { rotate: [0, 0, rz] } : {}),
  ...(line ? {} : { line: false }),
})

/** A disc centred on (x, y). */
export const circle = (id, x, y, dia, color, z = 1, { line = true } = {}) => ({
  id,
  cyl: { at: [x, y, z * LAYER], dia, len: 4, axis: 'z', seg: 48 },
  color,
  ...(line ? {} : { line: false }),
})

/** A bar from (x1, y1) to (x2, y2), `t` thick. */
export function bar(id, x1, y1, x2, y2, t, color, z = 1, opts = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  return rect(id, (x1 + x2) / 2, (y1 + y2) / 2, len, t, color, z, { ...opts, rz: -deg(Math.atan2(y2 - y1, x2 - x1)) })
}

/** A chevron whose tip is at (x, y), pointing at screen angle `angle` (degrees, 0 = right, 90 = down). */
export function chevron(id, x, y, angle, size, t, color, z = 1) {
  const a = (angle * Math.PI) / 180
  return [-1, 1].map((side, i) => {
    const back = a + Math.PI + (side * Math.PI) / 4
    return bar(`${id}-${i}`, x, y, x + Math.cos(back) * size, y + Math.sin(back) * size, t, color, z)
  })
}

/** Sun with 8 rays. */
export function sun(id, x, y, dia, z = 1) {
  const rays = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4
    const r1 = dia / 2 + 14
    const r2 = dia / 2 + 44
    return bar(`${id}-ray-${k}`, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, 12, 'gold', z)
  })
  return [...rays, circle(`${id}-disc`, x, y, dia, 'glow', z + 1)]
}

/** A soft cloud of 4 discs. */
export const cloud = (id, x, y, s = 1, z = 1) => [
  circle(`${id}-a`, x - 46 * s, y + 8 * s, 64 * s, 'raised', z, { line: false }),
  circle(`${id}-b`, x, y - 10 * s, 84 * s, 'raised', z, { line: false }),
  circle(`${id}-c`, x + 46 * s, y + 8 * s, 64 * s, 'raised', z, { line: false }),
  rect(`${id}-d`, x, y + 20 * s, 150 * s, 36 * s, 'raised', z, { line: false }),
]

/** An eye: a white disc with a dark pupil. */
export const eye = (id, x, y, dia, z) => [circle(`${id}-w`, x, y, dia, 'raised', z), circle(`${id}-p`, x + dia * 0.12, y, dia * 0.45, 'ink', z + 1, { line: false })]
