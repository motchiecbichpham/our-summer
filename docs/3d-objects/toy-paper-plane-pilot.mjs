// Toy 4 of 8 (level 4 badge): Paper Plane Pilot. An original folded paper plane with a cork pilot in goggles sitting in the fold, scarf streaming back.
// Front is +z (nose). Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()
const rad = (d) => (d * Math.PI) / 180

// Plane: a keel (the fold) and two stepped delta wings with a little dihedral.
const keel = box('keel', 0, -13, 0, 6, 26, 104, 'raised')
box('nose', 0, -17, 54, 5, 16, 12, 'sand')
box('nose-tip', 0, -17, 61, 4, 9, 4, 'line-strong', { decals: [] })
const N = 15
const STEP = 7.2, Z0 = -52
const wingHW = (i) => 62 * (1 - i / (N + 1.5)) // wing half-width shrinks toward the nose
const EDGE = (Math.atan2(62, (N + 1.5) * STEP) * 180) / Math.PI // sweep of the leading edge
for (const s of [-1, 1]) {
  // Thin slices, outline off, so the wing reads as one sheet; the slight rise outward is the dihedral.
  for (let i = 0; i < N; i++) {
    const hw = wingHW(i)
    box('wing', s * (hw / 2 + 2), -27 - hw * 0.07, Z0 + i * STEP, hw, 2.6, STEP + 1.5, 'raised', { line: false, decals: [] })
  }
  // Leading edge and trailing edge drawn as thin strips so the outline is a clean triangle.
  const L = Math.hypot(60, 104)
  box('edge', s * 31, -30.4, 0, 1.8, 1.8, L, 'line-strong', { rotate: [0, -s * EDGE, 0], decals: [], line: false })
  box('wing-stripe', s * 31, -29.8, -56, 56, 2.9, 5, 'blue', { decals: [] })
  box('fold-line', s * 24, -29.6, -20, 36, 1.2, 1.6, 'line-strong', { decals: [], line: false })
  box('wing-tip', s * 56, -32.1, -48, 6, 1.6, 8, 'sand', { decals: [], line: false })
}
// Keel details: a folded flap, panel lines, a stamped plate on the tail and stickers on the underside.
box('tail-fin', 0, -32, -44, 2.4, 14, 14, 'blue', { decals: [] })
const plate = box('plate', 0, -13, -53, 12, 14, 3, 'blue')
label(plate, 'back', 1, 4, 10, 6, 'PP-04', 5, 'raised')
rect(keel, 'bottom', 1, 12, 4, 20, 'rust', 1.2)
rect(keel, 'bottom', 1, 40, 4, 14, 'sand', 1.2)
rect(keel, 'bottom', 1, 66, 4, 22, 'line-strong', 1.2)
rect(keel, 'right', 8, 6, 26, 4, 'sand', 1.2, false)
rect(keel, 'right', 50, 14, 30, 4, 'sand', 1.2, false)
for (const x of [-3.5, 3.5]) box('crease', x, -14, 14, 1.6, 20, 1.6, 'line-strong', { rotate: [0, 0, 0], decals: [], line: false })
// Underside of the wings: a worn crease patch and a tape strip.
for (const s of [-1, 1]) {
  box('tape', s * 28, -24.4, 8, 14, 1.4, 7, 'amber', { decals: [], line: false })
  box('crease-mark', s * 36, -24, -26, 18, 1.2, 2, 'line-strong', { decals: [], line: false })
}

// Pilot: cork body sitting in the fold, behind the middle of the wings.
const PZ = -10
cyl('seat-pad', 0, -29, PZ, 24, 4, 'rust')
cyl('body', 0, -42, PZ, 22, 22, 'amber')
cyl('belt', 0, -37, PZ, 24, 4, 'rust')
cyl('belt-buckle', 0, -37, PZ + 11.5, 6, 3, 'gold', 'z')
// arms hold the fold edges
for (const s of [-1, 1]) {
  box('arm', s * 14, -36, PZ + 5, 5, 6, 18, 'amber', { rotate: [0, s * -12, 0], decals: [] })
  box('hand', s * 16, -34, PZ + 14, 6, 6, 6, 'sand', { decals: [] })
}
// Back pack with a stamped plate
const pack = box('pack', 0, -42, PZ - 16, 18, 20, 9, 'sand')
label(pack, 'back', 1, 7, 16, 6, 'PILOT', 6)
for (const s of [-1, 1]) box('strap', s * 7, -42, PZ - 10, 3, 20, 2, 'rust', { decals: [], line: false })

// Head: cork cylinder, goggles facing front-right (FACE degrees toward +x), leather cap, scarf.
const HY = -64, HR = 14.5, FACE = 18
const polar = (ang, r) => [r * Math.sin(rad(ang)), r * Math.cos(rad(ang))]
cyl('head', 0, HY, PZ, 29, 28, 'amber')
cyl('cap', 0, HY - 15, PZ, 32, 7, 'rust')
cyl('cap-top', 0, HY - 20, PZ, 18, 4, 'rust')
cyl('cap-knob', 0, HY - 23, PZ, 5, 3, 'gold')
cyl('goggle-strap', 0, HY - 4, PZ, 30.5, 5, 'ink')
for (const da of [-22, 22]) {
  const a = FACE + da
  const [x, z] = polar(a, HR + 1)
  cyl('goggle-rim', x, HY - 4, PZ + z, 15, 4, 'gold', 'z', { rotate: [0, a, 0] })
  const [x2, z2] = polar(a, HR + 3)
  cyl('goggle-glass', x2, HY - 4, PZ + z2, 11.5, 3, 'glass', 'z', { rotate: [0, a, 0] })
  const [x3, z3] = polar(a + (da < 0 ? 4 : 4), HR + 4.6)
  cyl('pupil', x3, HY - 3, PZ + z3, 5, 2, 'ink', 'z', { rotate: [0, a, 0] })
  const [x4, z4] = polar(a + 9, HR + 5.2)
  cyl('glint', x4, HY - 6, PZ + z4, 2.4, 1.2, 'raised', 'z', { rotate: [0, a, 0], line: false })
}
// bridge, nose, smile, ear flaps
{
  const [bx, bz] = polar(FACE, HR + 1.5)
  box('bridge', bx, HY - 4, PZ + bz, 8, 3, 3, 'gold', { rotate: [0, FACE, 0], decals: [] })
  const [nx, nz] = polar(FACE, HR + 2)
  box('cork-nose', nx, HY + 3, PZ + nz, 5, 5, 4, 'rust', { rotate: [0, FACE, 0], decals: [] })
  for (const da of [-7, -3, 3, 7]) {
    const [x, z] = polar(FACE + da, HR + 0.5)
    box('smile', x, HY + 9.5 + (Math.abs(da) > 5 ? -1.5 : 0), PZ + z, 3.4, 2, 2.4, 'ink', { rotate: [0, FACE + da, 0], decals: [], line: false })
  }
  for (const s of [-1, 1]) {
    const [x, z] = polar(s * 90, HR + 1)
    box('ear-flap', x, HY + 1, PZ + z, 4, 12, 9, 'rust', { decals: [] })
  }
}
// Scarf: a knot at the neck and two tails streaming back and up (the toy is alive: it is already flying).
cyl('scarf-ring', 0, HY + 16, PZ, 24, 5, 'rust')
box('scarf-1', 4, -50, PZ - 18, 7, 3, 20, 'rust', { rotate: [10, -12, 0], decals: [] })
box('scarf-1b', 6, -54, PZ - 34, 7, 3, 16, 'rust', { rotate: [16, -18, 0], decals: [] })
box('scarf-2', -5, -52, PZ - 18, 7, 3, 20, 'rust', { rotate: [12, 12, 0], decals: [] })
box('scarf-stripe', 6, -54.2, PZ - 34, 2, 1, 14, 'sand', { rotate: [16, -18, 0], decals: [], line: false })

// Alive: wind streaks and a tiny propeller-like spin mark on the floor around the plane.
for (const [x, z, w, ry] of [[-56, 26, 22, 20], [58, -14, 20, -24], [-52, -44, 18, -18], [52, 40, 18, 22]]) {
  box('streak', x, -1.5, z, w, 3, 3, 'line-strong', { rotate: [0, ry, 0], decals: [] })
}

export default { name: 'Paper Plane Pilot', parts, markers: [] }
