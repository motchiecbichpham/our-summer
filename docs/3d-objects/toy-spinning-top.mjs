// Toy 2 of 8 (level 2 badge): Spinning Top. An original striped wooden top with a handle, tilted mid-spin, two dot eyes on the widest band.
// Front is +z. Built upright about its tip, then tilted TILT degrees about z (leaning right). Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const TILT = -14 // degrees about z; negative = top leans to the right
const th = (TILT * Math.PI) / 180
// Upright local point (x, y up-negative, z) -> tilted world point about the tip at the origin.
const T = (x, y, z) => [x * Math.cos(th) + y * Math.sin(th), -x * Math.sin(th) + y * Math.cos(th), z]
const tcyl = (id, x, y, z, dia, len, color, axis = 'y', extra = {}) => {
  const [tx, ty, tz] = T(x, y, z)
  return cyl(id, tx, ty, tz, dia, len, color, axis, { rotate: [0, 0, TILT], ...extra })
}
const tbox = (id, x, y, z, w, h, d, color, extra = {}) => {
  const [tx, ty, tz] = T(x, y, z)
  return box(id, tx, ty, tz, w, h, d, color, { rotate: [0, 0, TILT], ...extra })
}

// Body: stacked striped bands, wood painted in toy colours (y is up-negative, tip at 0).
tcyl('tip', 0, -6, 0, 7, 12, 'line-strong')
tcyl('band-1', 0, -19, 0, 24, 14, 'rust')
tcyl('band-2', 0, -33, 0, 46, 14, 'sand')
tcyl('band-3', 0, -45, 0, 66, 10, 'green')
tcyl('band-wide', 0, -62, 0, 80, 26, 'blue') // the widest band, carries the face
tcyl('band-5', 0, -77, 0, 66, 10, 'sand')
tcyl('band-6', 0, -88, 0, 46, 12, 'rust')
tcyl('shoulder', 0, -96, 0, 30, 4, 'amber')

// Handle: stem, knob, a worn notch.
tcyl('stem', 0, -110, 0, 14, 24, 'amber')
tcyl('knob', 0, -126, 0, 28, 10, 'rust')
tcyl('knob-cap', 0, -132, 0, 14, 4, 'sand')
tbox('stem-wear', 0, -108, 6.4, 6, 12, 1.5, 'sand', { decals: [] })

// Face on the widest band, turned FACE degrees toward the right so it reads in the front-right view:
// white eye discs, pupils, glints, little brows and a smile, all placed on the band surface by angle.
const R = 40, EY = -62, FACE = 12
const rad = (d) => (d * Math.PI) / 180
const onBand = (ang, r) => [r * Math.sin(rad(ang)), r * Math.cos(rad(ang))]
for (const da of [-18, 18]) {
  const ang = FACE + da
  const [x, z] = onBand(ang, R - 0.5)
  // The eye is one box with the pupil and glint as raised decals, so they always travel with it.
  const eye = tbox('eye', x, EY, z, 20, 20, 6, 'raised', { rotate: [0, ang, TILT] })
  disc(eye, 'front', 5, 6, 11, 'ink', 3)
  disc(eye, 'front', 12, 4, 4, 'raised', 4, false)
  const [bx, bz] = onBand(ang, R)
  tbox('brow', bx, EY - 14, bz, 18, 2.4, 3, 'ink', { rotate: [0, ang, TILT + (da < 0 ? 8 : -8)], decals: [] })
}
for (const da of [-9, -3, 3, 9]) {
  const ang = FACE + da
  const [x, z] = onBand(ang, R - 0.5)
  tbox('smile', x, EY + 14 + (Math.abs(da) > 5 ? 0 : 2), z, 5, 2.4, 3, 'rust', { rotate: [0, ang, TILT], decals: [] })
}
// Worn paint spots on the stripes.
tbox('wear-1', 26, -33, 33, 9, 5, 2, 'raised', { decals: [], line: false })
tbox('wear-2', -30, -77, 22, 8, 6, 2, 'amber', { decals: [], line: false })
tbox('wear-3', 24, -45, 29, 7, 4, 2, 'sand', { decals: [], line: false })

// Back: a stamped name plate on the widest band, plus studs on the stripes.
const plate = tbox('plate', 0, -60, -39, 34, 12, 3, 'raised')
label(plate, 'back', 2, 1.5, 30, 9, 'TOP-02', 8)
for (const x of [-16, 16]) tcyl('stud', x, -60, -38.5, 4, 4, 'line-strong', 'z')
for (const x of [-24, 24]) tbox('chip', x, -33, -20, 7, 5, 2, 'raised', { decals: [], line: false })
tbox('seam', 0, -88, -22, 24, 2, 2, 'line-strong', { decals: [] })

// Underside of the widest band: a ring of rivets and a worn tip mark, so the bottom reads too.
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2
  tcyl('rivet', Math.cos(a) * 32, -49, Math.sin(a) * 32, 5, 3, 'line-strong', 'y')
}
tcyl('tip-ring', 0, -11, 0, 10, 2, 'gold')

// Top of the knob: a slot and a ring.
tbox('knob-slot', 0, -134.5, 0, 10, 1.5, 2.5, 'ink', { decals: [] })

// Alive: spin streaks on the floor around the tip (flat thin boxes).
for (const [x, z, w, d, ry] of [[-52, 18, 20, 3, 25], [50, 30, 18, 3, -30], [-40, -38, 16, 3, -35], [46, -34, 20, 3, 28]]) {
  box('streak', x, -1.5, z, w, 3, d, 'line-strong', { rotate: [0, ry, 0], decals: [] })
}

export default { name: 'Spinning Top', parts, markers: [] }
