// Simulation helpers for the backfilled Device Hub specs (see .claude/skills/figma-3d-object/spec.md "Markers").
// Group A specs only add markers. Group B specs rescale the archived model to the Hub PITCH, then rebuild
// pins with headerRow so pin parts and PIN_* markers come from one loop.
export const PITCH = 10
export const DIRS = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] }

// spec.md helper, unchanged: a row of male pins.
export function headerRow({ row, names, start, along = '+x', dir = '+y', len = 14, color = 'muted', prefix = '' }) {
  const step = DIRS[along], out = DIRS[dir]
  const parts = [], markers = []
  names.forEach((name, i) => {
    const base = start.map((c, k) => c + step[k] * i * PITCH)
    parts.push({ id: `${prefix}pin-${row}-${i}`.toLowerCase().replace(/\//g, '-'), box: [...base.map((c, k) => c + (out[k] * len) / 2), ...out.map((c) => (c ? len : 2.4))], color })
    markers.push({ name: `${prefix}PIN_${name}`, at: base.map((c, k) => c + out[k] * len), dir, row })
  })
  return { parts, markers }
}

// Markers only, for female sockets, breadboard holes or pads: `start` is the first mouth, pins step at PITCH.
export function socketRow({ row, names, start, along = '+x', dir = '-y', prefix = '' }) {
  const step = DIRS[along]
  return names.map((name, i) => ({ name: `${prefix}PIN_${name}`, at: start.map((c, k) => c + step[k] * i * PITCH), dir, row }))
}

const r6 = (n) => Math.round(n * 1e6) / 1e6
const LABEL_MIN = 4, LABEL_MAX = 14

/** Uniform scale of a spec around the origin (floor stays at y = 0). Label text is clamped to 4..14. */
export function scaleSpec(spec, k) {
  const s = (n) => r6(n * k)
  const parts = spec.parts.map((p) => {
    const q = { ...p }
    if (p.box) q.box = p.box.map(s)
    if (p.cyl) q.cyl = { ...p.cyl, at: p.cyl.at.map(s), dia: s(p.cyl.dia), len: s(p.cyl.len) }
    if (p.decals) q.decals = p.decals.map((d) => {
      const e = { ...d }
      for (const key of ['rect', 'disc', 'label']) if (d[key]) e[key] = d[key].map(s)
      const depth = d.depth ?? 1.5
      // Printed decals keep their depth (it only orders them); extruded ones scale but stay extruded.
      if (depth >= 3) e.depth = r6(Math.max(3, depth * k))
      if (d.size !== undefined) e.size = r6(Math.min(LABEL_MAX, Math.max(LABEL_MIN, d.size * k)))
      return e
    })
    return q
  })
  return { ...spec, parts }
}

/** Pin parts matching `pick`, sorted along `along`. Throws unless they sit at PITCH (so a wrong scale can't slip by). */
export function pinsAlong(parts, pick, along) {
  const a = DIRS[along]
  const centre = (p) => (p.box ? p.box.slice(0, 3) : p.cyl.at)
  const pins = parts.filter(pick).sort((p, q) => centre(p).reduce((s, c, k) => s + c * a[k], 0) - centre(q).reduce((s, c, k) => s + c * a[k], 0))
  for (let i = 1; i < pins.length; i++) {
    const d = Math.hypot(...centre(pins[i]).map((c, k) => c - centre(pins[i - 1])[k]))
    if (Math.abs(d - PITCH) > 0.01) throw new Error(`pins ${i - 1} → ${i} are ${d.toFixed(2)} apart, not PITCH`)
  }
  return pins
}

/**
 * Replaces existing male pin boxes with a headerRow at the same place: the row starts at the first pin's
 * board end and keeps its length and colour. `pick` selects the pins of one row; the rest stay.
 */
export function rebuildRow(parts, pick, { row, names, along, dir, prefix = '' }) {
  const pins = pinsAlong(parts, pick, along)
  if (pins.length !== names.length) throw new Error(`row ${row}: ${pins.length} pins in the model, ${names.length} names`)
  const out = DIRS[dir]
  const k = out.findIndex((c) => c)
  const len = pins[0].box[3 + k]
  const start = pins[0].box.slice(0, 3).map((c, j) => c - (out[j] * len) / 2)
  const hr = headerRow({ row, names, start, along, dir, len, color: pins[0].color, prefix })
  const keep = parts.filter((p) => !pins.includes(p))
  return { parts: keep, row: hr }
}

/** Face-local (u, v) on a box part → world point on that face (spec.md decal table), pushed out by `out`. */
export function onFace(part, face, u, v, out = 0) {
  const [cx, cy, cz, w, h, d] = part.box
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2
  switch (face) {
    case 'front': return [x0 + u, y0 + v, z1 + out]
    case 'back': return [x1 - u, y0 + v, z0 - out]
    case 'right': return [x1 + out, y0 + v, z1 - u]
    case 'left': return [x0 - out, y0 + v, z0 + u]
    case 'top': return [x0 + u, y0 - out, z0 + v]
    case 'bottom': return [x0 + u, y1 + out, z1 - v]
  }
  throw new Error(`unknown face ${face}`)
}
const FACE_AXIS = { front: ['z', '+z'], back: ['z', '-z'], right: ['x', '+x'], left: ['x', '-x'], top: ['y', '-y'], bottom: ['y', '+y'] }
export const faceDir = (face) => FACE_AXIS[face][1]

/**
 * Turns one disc decal of `part` into its own cylinder part (a button cap, an LED lens), so the simulator can
 * press or light it. The decal is removed. Returns the new part.
 */
export function discToPart(parts, part, pick, id, color) {
  const i = part.decals.findIndex(pick)
  if (i < 0) throw new Error(`${part.id}: no decal matches for ${id}`)
  const [dc] = part.decals.splice(i, 1)
  const [u, v, dia] = dc.disc
  const depth = dc.depth ?? 1.5
  const [axis, dir] = FACE_AXIS[dc.face]
  const sign = dir[0] === '+' ? 1 : -1
  const c = onFace(part, dc.face, u + dia / 2, v + dia / 2)
  const at = c.map((x, k) => (k === 'xyz'.indexOf(axis) ? x + (sign * depth) / 2 : x))
  const p = { id, cyl: { at, dia, len: depth, axis, seg: 36 }, color: color ?? dc.color }
  parts.push(p)
  return p
}

/** Gives repeated ids unique names, in model order: renameIds(parts, 'led', ['led-l', 'led-tx', 'led-rx']). */
export function renameIds(parts, id, names) {
  const hits = parts.filter((p) => p.id === id)
  if (hits.length !== names.length) throw new Error(`${hits.length} parts with id ${id}, ${names.length} names`)
  hits.forEach((p, i) => { p.id = names[i] })
  return hits
}

export const byId = (parts, id) => {
  const p = parts.find((q) => q.id === id)
  if (!p) throw new Error(`no part ${id}`)
  return p
}
/** Top centre (y up is negative) of a box or y-axis cylinder part, optionally raised by `out`. */
export function topOf(p, out = 0) {
  if (p.box) return [p.box[0], p.box[1] - p.box[4] / 2 - out, p.box[2]]
  const { at, len, dia, axis = 'z' } = p.cyl
  return [at[0], at[1] - (axis === 'y' ? len / 2 : dia / 2) - out, at[2]]
}
/** End of a cylinder along its axis: sign +1 or -1. */
export function cylEnd(p, sign = 1) {
  const { at, len, axis = 'z' } = p.cyl
  const k = 'xyz'.indexOf(axis)
  return at.map((c, j) => (j === k ? c + (sign * len) / 2 : c))
}

/**
 * Through-hole parts in a header socket (archived _socket / _led style): after scaleSpec, snaps the legs to
 * the breadboard grid (PITCH, offset 0 or PITCH/2 per axis, whichever moves them least) and redraws the
 * socket holes under them. Returns the leg centres [x, z] in model order.
 */
export function resocket(parts, { pickLeg = (p) => p.id === 'leg', socketId = 'socket', holeColor = 'ink' } = {}) {
  const legs = parts.filter(pickLeg)
  const best = (vals) => [0, PITCH / 2].map((o) => ({ o, cost: vals.reduce((s, v) => s + Math.abs(v - (Math.round((v - o) / PITCH) * PITCH + o)), 0) })).sort((a, b) => a.cost - b.cost)[0].o
  const ox = best(legs.map((p) => p.box[0])), oz = best(legs.map((p) => p.box[2]))
  const snap = (v, o) => r6(Math.round((v - o) / PITCH) * PITCH + o)
  for (const p of legs) { p.box[0] = snap(p.box[0], ox); p.box[2] = snap(p.box[2], oz) }
  const sock = byId(parts, socketId)
  const holeDia = (sock.decals.find((d) => d.face === 'top' && d.disc && d.color === holeColor)?.disc[2]) ?? 3
  sock.decals = sock.decals.filter((d) => !(d.face === 'top' && d.disc && d.color === holeColor))
  const [cx, , cz, w, , d] = sock.box
  const seen = new Set()
  for (const p of legs) {
    const key = `${p.box[0]},${p.box[2]}`
    if (seen.has(key)) continue
    seen.add(key)
    sock.decals.unshift({ face: 'top', disc: [r6(p.box[0] - (cx - w / 2) - holeDia / 2), r6(p.box[2] - (cz - d / 2) - holeDia / 2), holeDia], color: holeColor, depth: 1, line: false })
  }
  return legs.map((p) => [p.box[0], p.box[2]])
}

/**
 * Pins at given [x, z] positions sticking out of a face at height y (one loop for parts and PIN_* markers).
 * Use headerRow when pins are adjacent at PITCH; use this when the real legs skip holes (e.g. 2 or 4 holes apart),
 * then leave `row` out so the PITCH check doesn't apply.
 */
export function gridPins({ names, at, y, dir = '+y', len = 8, color = 'muted', row, prefix = '', id = 'tail' }) {
  const out = DIRS[dir]
  const parts = [], markers = []
  names.forEach((name, i) => {
    const base = [at[i][0], y, at[i][1]]
    parts.push({ id: `${prefix}${id}-${i}`.toLowerCase().replace(/\//g, '-'), box: [...base.map((c, k) => c + (out[k] * len) / 2), ...out.map((c) => (c ? len : 2.4))], color })
    markers.push({ name: `${prefix}PIN_${name}`, at: base.map((c, k) => c + out[k] * len), dir, ...(row ? { row } : {}) })
  })
  return { parts, markers }
}

/** Socket tails: headerRow under the socket, at the snapped leg positions (must be adjacent at PITCH along x). */
export function socketTails(parts, legsXZ, names, { row = 'J1', len = 8, socketId = 'socket' } = {}) {
  const sock = byId(parts, socketId)
  const y = sock.box[1] + sock.box[4] / 2
  const xs = [...legsXZ].sort((a, b) => a[0] - b[0])
  return headerRow({ row, names, start: [xs[0][0], y, xs[0][1]], along: '+x', dir: '+y', len, color: 'muted' })
}

/** A point given in a rotated box part's own frame (offset from its centre, before rotation) → world. Same maths as core.mjs. */
export function rotatedPoint(part, local) {
  const [a, b, c] = (part.rotate ?? [0, 0, 0]).map((d) => (d * Math.PI) / 180)
  const rX = (v) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]
  const rY = (v) => [v[0] * Math.cos(b) + v[2] * Math.sin(b), v[1], -v[0] * Math.sin(b) + v[2] * Math.cos(b)]
  const rZ = (v) => [v[0] * Math.cos(c) - v[1] * Math.sin(c), v[0] * Math.sin(c) + v[1] * Math.cos(c), v[2]]
  const v = rZ(rY(rX(local)))
  return part.box.slice(0, 3).map((x, k) => r6(x + v[k]))
}
export const rotatedDir = (part, d) => rotatedPoint({ ...part, box: [0, 0, 0] }, d)
