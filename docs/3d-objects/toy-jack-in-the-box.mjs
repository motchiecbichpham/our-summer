// Toy 6 of 8 (level 6 badge): Jack-in-the-Box. An original handmade toy: a blue cube box with a crank on its right side,
// the lid thrown open behind, and a friendly jack on a spring wearing a bow tie. No pins, no markers.
// Front is +z, right is +x, floor is y = 0 (y is down, so up is negative).
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label, screws } = builder()

const W = 84, H = 58, D = 84 // the box
const rad = (d) => (d * Math.PI) / 180

// Box body, trimmed with corner posts and a base rim.
const body = box('box', 0, -H / 2, 0, W, H, D, 'blue')
box('base-rim', 0, -3, 0, W + 4, 6, D + 4, 'rust')
for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('post', sx * (W / 2 - 2), -H / 2, sz * (D / 2 - 2), 6, H, 6, 'sand')
box('top-rim', 0, -H + 2, 0, W + 2, 4, D + 2, 'sand')
// Front: three painted stars-and-stripes panels, one a little worn.
rect(body, 'front', 14, 12, 56, 30, 'raised', 1, true)
disc(body, 'front', 34, 20, 16, 'amber', 1.5)
rect(body, 'front', 18, 16, 8, 3, 'rust', 1, false)
rect(body, 'front', 58, 36, 8, 3, 'sand', 1, false) // worn patch
// Left side: a painted panel with a latch.
rect(body, 'left', 14, 12, 56, 30, 'raised', 1, true)
disc(body, 'left', 38, 22, 8, 'gold', 2)
// Right side: crank plate.
disc(body, 'right', 38, 18, 20, 'sand', 2)
// Back: name plate and screws.
const plate = box('plate', 0, -30, -D / 2 - 1, 40, 14, 2, 'raised')
label(plate, 'back', 2, 2, 36, 10, 'JACK-06', 8)
for (const x of [-34, 34]) cyl('stud', x, -44, -D / 2 - 1, 5, 3, 'line-strong', 'z')
box('hinge-a', -24, -H + 2, -D / 2 - 2, 14, 6, 3, 'gold', { decals: [] })
box('hinge-b', 24, -H + 2, -D / 2 - 2, 14, 6, 3, 'gold', { decals: [] })
// Bottom: four feet and a hatch.
for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('foot', sx * 34, 0.5, sz * 34, 10, 2, 10, 'line-strong', { decals: [], line: false })
const bot = box('bottom-plate', 0, -0.5, 0, 50, 1, 40, 'sand', { decals: [], line: false })
for (const x of [-18, 18]) for (const z of [-14, 14]) cyl('bolt', x, 1, z, 4, 1.5, 'line-strong', 'y')
void bot

// Crank on the right side: shaft, angled arm, knob handle.
cyl('crank-shaft', W / 2 + 4, -H / 2, 0, 8, 8, 'line-strong', 'x')
const ang = 40 // arm swings toward the front
const armL = 16
box('crank-arm', W / 2 + 6.5, -H / 2 + (armL / 2) * Math.cos(rad(ang)), (armL / 2) * Math.sin(rad(ang)), 3, armL, 5, 'gold', { rotate: [-ang, 0, 0], decals: [] })
cyl('crank-knob', W / 2 + 11, -H / 2 + armL * Math.cos(rad(ang)), armL * Math.sin(rad(ang)), 8, 10, 'rust', 'x')

// Open lid: hinged at the back, thrown open and leaning back.
const open = 108 // degrees from flat
const LD = 78, hy = -H - 2, hz = -D / 2 + 2
const lidTilt = -(open) // negative rx: the front edge lifts and swings over the back
box('lid', 0, hy - (LD / 2) * Math.sin(rad(open)), hz + (LD / 2) * Math.cos(rad(open)), W + 2, 4, LD, 'rust', { rotate: [lidTilt, 0, 0] })
// Lid details: stripes and studs, laid along the lid with the same tilt.
for (const t of [14, 36, 58]) {
  const y = hy - t * Math.sin(rad(open)) - 2.2 * Math.cos(rad(open))
  const z = hz + t * Math.cos(rad(open)) - 2.2 * Math.sin(rad(open)) * -1
  box('lid-stripe', 0, y, z, W - 6, 1.5, 6, 'sand', { rotate: [lidTilt, 0, 0], decals: [], line: false })
}

// Spring: alternating coils from the box mouth up to the jack.
const S0 = -H, COILS = 7, CH = 5
for (let i = 0; i < COILS; i++) cyl('coil', 0, S0 - 3 - i * CH, 0, i % 2 ? 22 : 26, 3.4, i % 2 ? 'muted' : 'line-strong', 'y')
const SP = S0 - 3 - (COILS - 1) * CH // top coil y

// The jack: collar, head (turned a little toward the right so the face reads in front-right), cap, bow tie.
const FACE = 14
const Rot = (x, z) => [x * Math.cos(rad(FACE)) + z * Math.sin(rad(FACE)), -x * Math.sin(rad(FACE)) + z * Math.cos(rad(FACE))]
const rot = [0, FACE, 0]
cyl('collar', 0, SP - 6, 0, 30, 8, 'mint')
cyl('collar-edge', 0, SP - 11, 0, 34, 3, 'green')
const HW = 46, HH = 42, HD = 38
const HY = SP - 36 // head centre
const head = box('head', 0, HY, 0, HW, HH, HD, 'raised', { rotate: rot })
// eyes: white discs with pupils and glints, brows, cheeks, smile
for (const x of [8, 26]) {
  disc(head, 'front', x, 10, 13, 'sand', 1.5)
  disc(head, 'front', x + 3, 12, 7, 'ink', 2.5)
  disc(head, 'front', x + 4.5, 12.5, 2.5, 'raised', 3, false)
  rect(head, 'front', x - 1, 5, 15, 2.6, 'rust', 1.5, false)
}
disc(head, 'front', 4, 25, 8, 'rust', 1.5, false)
disc(head, 'front', 34, 25, 8, 'rust', 1.5, false)
rect(head, 'front', 14, 31, 18, 3, 'red-ink', 1.5, false)
rect(head, 'front', 12, 28, 3, 3, 'red-ink', 1.5, false)
rect(head, 'front', 31, 28, 3, 3, 'red-ink', 1.5, false)
disc(head, 'front', 19, 20, 8, 'amber', 3) // nose
rect(head, 'back', 7, 9, 32, 4, 'rust', 1.5, false)
label(head, 'back', 7, 22, 32, 10, 'POP!', 9)
rect(head, 'left', 10, 16, 18, 3, 'line-strong', 1, false)
rect(head, 'right', 10, 16, 18, 3, 'line-strong', 1, false)
// ears
for (const s of [-1, 1]) {
  const [ex, ez] = Rot(s * 25, 0)
  box('ear', ex, HY + 2, ez, 4, 12, 10, 'sand', { rotate: rot, decals: [] })
}
// jester-ish cap: two steps and a gold bobble
const [cx, cz] = Rot(0, 0)
box('cap', cx, HY - 25, cz, 48, 8, 40, 'rust', { rotate: rot, decals: [] })
box('cap-top', cx, HY - 33, cz, 28, 8, 26, 'green', { rotate: rot, decals: [] })
const [tx, tz] = Rot(6, 0)
box('cap-tip', tx, HY - 41, tz, 8, 8, 8, 'gold', { rotate: [0, FACE, -20], decals: [] })
// bow tie below the head, centred on the collar
const bowY = SP - 17
for (const s of [-1, 1]) {
  const [bx, bz] = Rot(s * 12, 21)
  box('bow', bx, bowY, bz, 14, 12, 5, 'red-ink', { rotate: [0, FACE, s * -12], decals: [] })
}
const [kx, kz] = Rot(0, 21)
box('bow-knot', kx, bowY, kz, 7, 8, 6, 'rust', { rotate: rot, decals: [] })

// Alive: pop marks beside the head, and a coiled wobble line on the floor.
for (const [x, y, rz] of [[-38, HY - 16, 35], [-42, HY, 0], [38, HY - 16, -35], [42, HY, 0]]) {
  box('pop', x, y, 0, 8, 2.4, 2.4, 'gold', { rotate: [0, 0, rz], decals: [], line: false })
}
for (const [x, z, w, ry] of [[-58, 30, 16, 25], [60, 38, 16, -30], [-56, -34, 14, -30]]) {
  box('streak', x, -1.5, z, w, 3, 3, 'line-strong', { rotate: [0, ry, 0], decals: [] })
}
void screws

export default { name: 'Jack-in-the-Box', parts, markers: [] }
