// Splash goggles: one wraparound clear lens in a soft blue seal, a nose cut-out, indirect-vent caps and an elastic strap
// with an adjuster buckle. Rests on the lower seal and the strap loop; the lens looks toward +z.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect } = builder()

const H = 90, BAND = 10 // total height, top and bottom seal bands
const A = 100, B = 34 // lens ellipse half-width and half-depth (plan view)
const TH0 = 70 // lens spans -70..+70 degrees
const N = 16
const rad = (d) => (d * Math.PI) / 180
const ep = (a, b, zc, th, d = 0) => {
  const t = rad(th), nx = Math.sin(t) / a, nz = Math.cos(t) / b, n = Math.hypot(nx, nz)
  return [a * Math.sin(t) + (nx / n) * d, zc + b * Math.cos(t) + (nz / n) * d, (Math.atan2(nx, nz) * 180) / Math.PI]
}
// Outline: twin lobes, taller over each eye, lower at the nose bridge and rounded at the outer ends.
const bump = (x) => {
  const ax = Math.abs(x), u = (ax - 48) / (ax < 48 ? 48 : 52)
  return Math.pow(Math.max(0, Math.cos((Math.min(1, Math.abs(u)) * Math.PI) / 2)), 0.6)
}
const topAt = (x) => 58 + 32 * bump(x)
const botAt = (x) => {
  const ax = Math.abs(x)
  const nose = ax < 28 ? 32 * Math.cos((ax / 28) * (Math.PI / 2)) : 0 // arched nose notch
  const corner = ax > 78 ? 16 * Math.pow((ax - 78) / 17, 2) : 0 // rounded lower ends
  return Math.max(nose, corner)
}
const NS = 96
const BANDH = 15
// A ring of thin boxes following the lens ellipse; each segment's height comes from the outline.
function ring(id, { d = 0, thick, color, top, bot }) {
  const step = (2 * TH0) / NS
  for (let i = 0; i < NS; i++) {
    const th = -TH0 + step * (i + 0.5)
    const [x, z, ry] = ep(A, B, 0, th, d)
    const p0 = ep(A, B, 0, th - step / 2, d), p1 = ep(A, B, 0, th + step / 2, d)
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 1.6
    const xo = A * Math.sin(rad(th))
    const [yt, yb] = [top(xo), bot(xo)] // heights above the floor
    box(`${id}-${i}`, x, -(yt + yb) / 2, z, len, yt - yb, thick, color, { rotate: [0, ry, 0], line: false })
  }
}
const full = (inset) => ({ top: (x) => topAt(x) - inset, bot: (x) => botAt(x) + inset })
ring('lens', { thick: 3, color: 'liquid', ...full(0) })
// Soft seal: a thick frame along the top and bottom edges of the outline, plus the inner foam wall.
ring('seal-top', { d: -6, thick: 24, color: 'mint', top: topAt, bot: (x) => topAt(x) - BANDH })
ring('seal-bot', { d: -6, thick: 24, color: 'mint', top: (x) => botAt(x) + BANDH, bot: botAt })
ring('foam', { d: -21, thick: 5, color: 'raised', ...full(2) })
// Small rounded lugs where the strap clips on, with a short sand clip.
for (const s of [-1, 1]) {
  const [x, z] = ep(A, B, 0, s * TH0, -4)
  cyl(`lug-${s}`, x + s * 3, -36, z, 15, 34, 'mint')
  box(`clip-${s}`, s * 103, -36, z - 2, 6, 24, 8, 'sand')
}
// Low indirect-vent caps on the top edge: a short collar and a dark slotted cap.
for (const x of [-80, -48, 48, 80]) {
  const th = (Math.asin(x / A) * 180) / Math.PI
  const [px, pz] = ep(A, B, 0, th, -8)
  const y = topAt(x) - BANDH * 0 + 0
  const r = Math.abs(x) > 60 ? 9 : 12
  cyl(`vent-${x}`, px, -y - 2, pz, r, 4, 'raised')
  cyl(`vent-slot-${x}`, px, -y - 4.4, pz, r * 0.55, 1.2, 'ink-2', 'y', { line: false })
}

// Elastic strap: a flat band looping round the back, standing on the table.
const SAx = 96, SBz = 130, SZ = 11.6, SY = -36, SH = 24
const strap = []
const M = 30
for (let i = 0; i < M; i++) {
  const phi = 90 + (180 * (i + 0.5)) / M
  const p0 = ep(SAx, SBz, SZ, phi - 3, 0), p1 = ep(SAx, SBz, SZ, phi + 3, 0)
  const [x, z, ry] = ep(SAx, SBz, SZ, phi, 0)
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * (180 / M / 6) + 2
  const seg = box(`strap-${i}`, x, SY, z, len, SH, 3, 'ink-2', { rotate: [0, ry, 0], line: false })
  // Woven ridges on the outer face.
  rect(seg, 'front', 0, 6, len, 1.4, 'line-strong', 1, false)
  rect(seg, 'front', 0, 12, len, 1.4, 'line-strong', 1, false)
  rect(seg, 'front', 0, 18, len, 1.4, 'line-strong', 1, false)
  strap.push(seg)
}
// Adjuster buckle on the back-left of the strap, and a tail tab.
{
  const [x, z, ry] = ep(SAx, SBz, SZ, 235, 0)
  const buckle = box('buckle', x, SY, z, 22, 34, 6, 'sand', { rotate: [0, ry, 0] })
  for (const face of ['front', 'back']) {
    rect(buckle, face, 3, 5, 16, 5, 'ink-2', 1, false)
    rect(buckle, face, 3, 24, 16, 5, 'ink-2', 1, false)
    rect(buckle, face, 9.5, 5, 3, 24, 'ink-2', 1, false)
  }
  const [tx, tz, try_] = ep(SAx, SBz, SZ, 247, 0)
  box('tail', tx, SY, tz + 1, 18, 20, 5, 'muted', { rotate: [0, try_, 0], line: false })
}

export default { name: 'Safety goggles', parts }
