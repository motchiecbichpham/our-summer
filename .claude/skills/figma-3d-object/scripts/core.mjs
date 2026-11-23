// Pure renderer shared by render.mjs (Node previews) and the Figma bundle (runs inside use_figma).
// No imports and no Node APIs: build-figma inlines this file.
// ---------- vector math (three.js world: X right, Y up, Z toward the front) ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const neg = (a) => mul(a, -1)
const norm = (a) => mul(a, 1 / Math.hypot(...a))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const madd = (o, ...terms) => terms.reduce((p, [v, s]) => add(p, mul(v, s)), o)

function rotation([rx = 0, ry = 0, rz = 0] = []) {
  const [a, b, c] = [rx, ry, rz].map((d) => (d * Math.PI) / 180)
  const rX = (v) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]
  const rY = (v) => [v[0] * Math.cos(b) + v[2] * Math.sin(b), v[1], -v[0] * Math.sin(b) + v[2] * Math.cos(b)]
  const rZ = (v) => [v[0] * Math.cos(c) - v[1] * Math.sin(c), v[0] * Math.sin(c) + v[1] * Math.cos(c), v[2]]
  return (v) => rZ(rY(rX(v)))
}

// Same light rig as KitViewer (hemisphere + sun + rim), reduced to one brightness factor per face.
const SUN = norm([300, 800, 600])
const RIM = norm([-500, -200, -600])
const shadeOf = (n) => {
  const m = 0.66 + 0.14 * ((n[1] + 1) / 2) + 0.3 * Math.max(0, dot(n, SUN)) + 0.08 * Math.max(0, dot(n, RIM))
  return Math.round(Math.min(1.08, m) * 100) / 100
}

// ---------- spec -> solids ----------
const FACES = ['front', 'back', 'right', 'left', 'top', 'bottom']
const EXTRUDE_MIN = 3

function boxFrames(s) {
  const [X, Y, Z] = s.axes
  const [hw, hh, hd] = s.half
  const C = s.center
  const f = {
    front: [madd(C, [X, -hw], [Y, hh], [Z, hd]), X, neg(Y), Z, 2 * hw, 2 * hh],
    back: [madd(C, [X, hw], [Y, hh], [Z, -hd]), neg(X), neg(Y), neg(Z), 2 * hw, 2 * hh],
    right: [madd(C, [X, hw], [Y, hh], [Z, hd]), neg(Z), neg(Y), X, 2 * hd, 2 * hh],
    left: [madd(C, [X, -hw], [Y, hh], [Z, -hd]), Z, neg(Y), neg(X), 2 * hd, 2 * hh],
    top: [madd(C, [X, -hw], [Y, hh], [Z, -hd]), X, Z, Y, 2 * hw, 2 * hd],
    bottom: [madd(C, [X, -hw], [Y, -hh], [Z, hd]), X, neg(Z), neg(Y), 2 * hw, 2 * hd],
  }
  return Object.fromEntries(Object.entries(f).map(([k, [o, u, v, n, W, H]]) => [k, { o, u, v, n, W, H }]))
}

export function toSolids(spec, palette) {
  const solids = []
  const checkColor = (c, where) => {
    if (!(c in palette.hex)) throw new Error(`${where}: unknown colour "${c}". Use a palette key: ${Object.keys(palette.hex).join(', ')}`)
  }
  spec.parts.forEach((p, i) => {
    const where = `parts[${i}]${p.id ? ` (${p.id})` : ''}`
    checkColor(p.color, where)
    const rot = rotation(p.rotate)
    if (p.box) {
      const [cx, cy, cz, w, h, d] = p.box
      const s = {
        kind: 'box', color: p.color, line: p.line !== false, id: p.id ?? `part${i}`,
        center: [cx, -cy, cz], axes: [rot([1, 0, 0]), rot([0, 1, 0]), rot([0, 0, 1])], half: [w / 2, h / 2, d / 2],
        flat: {}, children: {},
      }
      s.frames = boxFrames(s)
      for (const [j, dcl] of (p.decals ?? []).entries()) {
        const dw = `${where}.decals[${j}]`
        if (!FACES.includes(dcl.face)) throw new Error(`${dw}: face must be one of ${FACES.join(', ')}`)
        checkColor(dcl.color ?? 'ink', dw)
        const fr = s.frames[dcl.face]
        const depth = dcl.depth ?? 1.5
        const kind = dcl.rect ? 'rect' : dcl.disc ? 'disc' : dcl.label ? 'label' : null
        if (!kind) throw new Error(`${dw}: needs rect, disc or label`)
        if (kind !== 'label' && depth >= EXTRUDE_MIN) {
          const [x, y, w2, h2] = kind === 'rect' ? dcl.rect : [dcl.disc[0], dcl.disc[1], dcl.disc[2], dcl.disc[2]]
          const center = madd(fr.o, [fr.u, x + w2 / 2], [fr.v, y + h2 / 2], [fr.n, depth / 2 + 0.3])
          const child = kind === 'rect'
            ? { kind: 'box', color: dcl.color, line: dcl.line !== false, center, axes: [fr.u, neg(fr.v), fr.n], half: [w2 / 2, h2 / 2, depth / 2], flat: {}, children: {} }
            : { kind: 'cyl', color: dcl.color, line: dcl.line !== false, center, axis: fr.n, halfLen: depth / 2, radius: w2 / 2, seg: 28 }
          if (child.kind === 'box') child.frames = boxFrames(child)
          ;(s.children[dcl.face] ??= []).push({ depth, solid: child })
        } else {
          ;(s.flat[dcl.face] ??= []).push({ ...dcl, kind, depth, color: dcl.color ?? 'ink' })
        }
      }
      for (const k of Object.keys(s.flat)) s.flat[k].sort((a, b) => (a.kind === 'label') - (b.kind === 'label') || a.depth - b.depth)
      for (const k of Object.keys(s.children)) s.children[k].sort((a, b) => a.depth - b.depth)
      solids.push(s)
    } else if (p.cyl) {
      const { at, dia, len, axis = 'z' } = p.cyl
      const base = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis]
      if (!base) throw new Error(`${where}: cyl.axis must be x, y or z`)
      if (p.decals?.length) throw new Error(`${where}: decals are only supported on box parts`)
      solids.push({
        kind: 'cyl', color: p.color, line: p.line !== false, id: p.id ?? `part${i}`,
        center: [at[0], -at[1], at[2]], axis: rot(base), halfLen: len / 2, radius: dia / 2, seg: p.cyl.seg ?? 36,
      })
    } else {
      throw new Error(`${where}: needs box or cyl`)
    }
  })
  return solids
}

// ---------- rendering one view ----------
const r1 = (n) => Math.round(n * 10) / 10

function camera(yaw, pitch) {
  const t = (yaw * Math.PI) / 180
  const f = (pitch * Math.PI) / 180
  const c = [Math.sin(t) * Math.cos(f), Math.sin(f), Math.cos(t) * Math.cos(f)]
  const right = [Math.cos(t), 0, -Math.sin(t)]
  const up = cross(c, right)
  return { c, project: (p) => [dot(p, right), -dot(p, up)], vec: (v) => [dot(v, right), -dot(v, up)] }
}

function bounds(s) {
  const lo = [], hi = []
  for (let i = 0; i < 3; i++) {
    const e = s.kind === 'box'
      ? Math.abs(s.half[0] * s.axes[0][i]) + Math.abs(s.half[1] * s.axes[1][i]) + Math.abs(s.half[2] * s.axes[2][i])
      : Math.abs(s.axis[i]) * s.halfLen + s.radius * Math.sqrt(Math.max(0, 1 - s.axis[i] * s.axis[i]))
    lo.push(s.center[i] - e)
    hi.push(s.center[i] + e)
  }
  return { lo, hi }
}

// Painter's order: if two solids are split by an axis-aligned plane, the one on the far side of it draws first.
// Vertical splits are tried first (parts stacked on boards). Overlapping parts fall back to centre depth.
function paintOrder(solids, cam) {
  const c = cam.c
  const n = solids.length
  const bb = solids.map(bounds)
  const scr = bb.map(({ lo, hi }) => {
    const ps = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => cam.project([m & 1 ? hi[0] : lo[0], m & 2 ? hi[1] : lo[1], m & 4 ? hi[2] : lo[2]]))
    return [Math.min(...ps.map((q) => q[0])), Math.max(...ps.map((q) => q[0])), Math.min(...ps.map((q) => q[1])), Math.max(...ps.map((q) => q[1]))]
  })
  const depth = solids.map((s) => dot(s.center, c))
  const next = Array.from({ length: n }, () => [])
  const eps = 0.5
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = scr[i], b = scr[j]
    if (a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2]) continue
    for (const k of [1, 0, 2]) {
      if (Math.abs(c[k]) < 1e-6) continue
      let first = -1
      if (bb[i].hi[k] <= bb[j].lo[k] + eps) first = c[k] > 0 ? i : j
      else if (bb[j].hi[k] <= bb[i].lo[k] + eps) first = c[k] > 0 ? j : i
      if (first < 0) continue
      const second = first === i ? j : i
      next[first].push(second)
      break
    }
  }
  // Strongly connected components (Tarjan): a cycle of conflicting edges falls back to depth order inside it only.
  const comp = new Array(n).fill(-1)
  const low = new Array(n), idx = new Array(n).fill(-1)
  const stack = [], on = new Array(n).fill(false)
  let counter = 0, comps = 0
  const visit = (v) => {
    idx[v] = low[v] = counter++
    stack.push(v)
    on[v] = true
    for (const w of next[v]) {
      if (idx[w] < 0) { visit(w); low[v] = Math.min(low[v], low[w]) }
      else if (on[w]) low[v] = Math.min(low[v], idx[w])
    }
    if (low[v] === idx[v]) {
      let w
      do { w = stack.pop(); on[w] = false; comp[w] = comps } while (w !== v)
      comps++
    }
  }
  for (let i = 0; i < n; i++) if (idx[i] < 0) visit(i)
  const members = Array.from({ length: comps }, () => [])
  for (let i = 0; i < n; i++) members[comp[i]].push(i)
  const cin = new Array(comps).fill(0)
  const cnext = Array.from({ length: comps }, () => new Set())
  for (let i = 0; i < n; i++) for (const j of next[i]) if (comp[i] !== comp[j] && !cnext[comp[i]].has(comp[j])) { cnext[comp[i]].add(comp[j]); cin[comp[j]]++ }
  const cdepth = members.map((m) => Math.min(...m.map((i) => depth[i])))
  const ready = []
  for (let c2 = 0; c2 < comps; c2++) if (cin[c2] === 0) ready.push(c2)
  const out = []
  while (ready.length) {
    ready.sort((a, b) => cdepth[b] - cdepth[a])
    const c2 = ready.pop()
    for (const i of members[c2].sort((a, b) => depth[a] - depth[b])) out.push(solids[i])
    for (const d of cnext[c2]) if (--cin[d] === 0) ready.push(d)
  }
  return out
}

export function renderView(solids, spec, palette, view) {
  const cam = camera(view.yaw, view.pitch)
  const els = []
  const pts = []
  let n = 0
  const tag = (color, m) => `t_${color}_${m.toFixed(2)}_${n++}`
  const fillHex = (color, m) => mix(palette.hex[color], m)
  const poly = (world, color, m, line, seam = false) => {
    const s = world.map(cam.project)
    pts.push(...s)
    const d = 'M' + s.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z'
    const stroke = line
      ? ` stroke="${palette.hex.ink}" stroke-width="1" stroke-linejoin="round"`
      : seam ? ` stroke="${fillHex(color, m)}" stroke-width="0.6"` : ''
    els.push(`<path id="${tag(color, m)}${seam ? '_side' : ''}" d="${d}" fill="${fillHex(color, m)}"${stroke}/>`)
  }
  const polyline = (world) => {
    const s = world.map(cam.project)
    const d = 'M' + s.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')
    els.push(`<path id="${tag('ink', 1)}_line" d="${d}" fill="none" stroke="${palette.hex.ink}" stroke-width="1" stroke-linecap="round"/>`)
  }
  const facePoint = (fr, x, y, lift = 0.2) => madd(fr.o, [fr.u, x], [fr.v, y], [fr.n, lift])

  function drawBox(s, skipFace) {
    for (const face of FACES) {
      if (face === skipFace) continue
      const fr = s.frames[face]
      if (dot(fr.n, cam.c) <= 1e-6) continue
      const m = shadeOf(fr.n)
      poly([facePoint(fr, 0, 0, 0), facePoint(fr, fr.W, 0, 0), facePoint(fr, fr.W, fr.H, 0), facePoint(fr, 0, fr.H, 0)], s.color, m, s.line)
      for (const dcl of s.flat[face] ?? []) {
        if (dcl.kind === 'rect') {
          const [x, y, w, h] = dcl.rect
          poly([facePoint(fr, x, y), facePoint(fr, x + w, y), facePoint(fr, x + w, y + h), facePoint(fr, x, y + h)], dcl.color, m, dcl.line !== false)
        } else if (dcl.kind === 'disc') {
          const [x, y, dia] = dcl.disc
          const ring = Array.from({ length: 32 }, (_, k) => {
            const a = (k / 32) * Math.PI * 2
            return facePoint(fr, x + dia / 2 + (Math.cos(a) * dia) / 2, y + dia / 2 + (Math.sin(a) * dia) / 2)
          })
          poly(ring, dcl.color, m, dcl.line !== false)
        } else {
          const [x, y, w, h] = dcl.label
          const o = cam.project(facePoint(fr, 0, 0))
          const [a, b] = cam.vec(fr.u)
          const [c, d] = cam.vec(fr.v)
          pts.push(o)
          const text = String(dcl.text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
          els.push(
            `<text id="${tag(dcl.color, m)}_text" transform="matrix(${[a, b, c, d, o[0], o[1]].map((v) => Math.round(v * 1e4) / 1e4).join(' ')})" x="${r1(x + w / 2)}" y="${r1(y + h / 2)}" font-family="JetBrains Mono, monospace" font-size="${dcl.size ?? 8}" font-weight="${dcl.weight ?? 700}" text-anchor="middle" dominant-baseline="central" fill="${fillHex(dcl.color, m)}">${text}</text>`,
          )
        }
      }
      for (const { solid } of s.children[face] ?? []) draw(solid, true)
    }
  }

  function drawCyl(s) {
    const A = s.axis
    const P = norm(Math.abs(A[1]) < 0.9 ? cross(A, [0, 1, 0]) : cross(A, [1, 0, 0]))
    const Q = cross(A, P)
    const N = s.seg
    const ring = (end) => Array.from({ length: N }, (_, k) => {
      const a = (k / N) * Math.PI * 2
      return madd(s.center, [A, end * s.halfLen], [P, Math.cos(a) * s.radius], [Q, Math.sin(a) * s.radius])
    })
    const top = ring(1)
    const bot = ring(-1)
    const vis = Array.from({ length: N }, (_, k) => {
      const a = ((k + 0.5) / N) * Math.PI * 2
      return add(mul(P, Math.cos(a)), mul(Q, Math.sin(a)))
    })
    const visible = vis.map((nrm) => dot(nrm, cam.c) > 1e-6)
    for (let k = 0; k < N; k++) {
      if (!visible[k]) continue
      const k2 = (k + 1) % N
      poly([top[k], top[k2], bot[k2], bot[k]], s.color, shadeOf(vis[k]), false, true)
    }
    if (s.line) {
      for (let k = 0; k < N; k++) {
        if (!visible[k]) continue
        const k2 = (k + 1) % N
        polyline([top[k], top[k2]])
        polyline([bot[k], bot[k2]])
        if (!visible[(k - 1 + N) % N]) polyline([top[k], bot[k]])
        if (!visible[k2]) polyline([top[k2], bot[k2]])
      }
    }
    const capUp = dot(A, cam.c)
    if (Math.abs(capUp) > 1e-6) poly(capUp > 0 ? top : bot, s.color, shadeOf(capUp > 0 ? A : neg(A)), s.line)
  }

  function draw(s, isChild = false) {
    if (s.kind === 'box') drawBox(s, isChild ? 'back' : null)
    else drawCyl(s)
  }

  // floor shadow under the lowest point
  const shadow = spec.shadow !== false
  let shadowEl = ''
  if (shadow) {
    const all = solids.flatMap((s) => (s.kind === 'box' ? Object.values(s.frames).map((f) => f.o) : [add(s.center, mul(s.axis, s.halfLen)), add(s.center, mul(s.axis, -s.halfLen))]))
    const minY = Math.min(...solids.map((s) => s.center[1] - (s.kind === 'box' ? Math.abs(s.half[1] * s.axes[1][1]) + Math.abs(s.half[0] * s.axes[0][1]) + Math.abs(s.half[2] * s.axes[2][1]) : s.radius + Math.abs(s.axis[1]) * s.halfLen)))
    const xs = all.map((p) => p[0])
    const zs = all.map((p) => p[2])
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2
    const rx = ((Math.max(...xs) - Math.min(...xs)) / 2) * 1.35 + 20
    const rz = ((Math.max(...zs) - Math.min(...zs)) / 2) * 1.35 + 20
    const ring = Array.from({ length: 48 }, (_, k) => {
      const a = (k / 48) * Math.PI * 2
      return cam.project([cx + Math.cos(a) * rx, minY - 2, cz + Math.sin(a) * rz])
    })
    if (view.pitch > 0) {
      pts.push(...ring)
      shadowEl = `<path id="shadow" d="M${ring.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z" fill="url(#floor)"/>`
    }
  }

  for (const s of paintOrder(solids, cam)) draw(s)
  if (view.markers) drawMarkers(spec.markers ?? [], cam, palette, els, pts)

  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const pad = 24
  const minX = Math.floor(Math.min(...xs) - pad)
  const minY2 = Math.floor(Math.min(...ys) - pad)
  const W = Math.ceil(Math.max(...xs) + pad - minX)
  const H = Math.ceil(Math.max(...ys) + pad - minY2)
  const ink = palette.hex.ink
  return {
    width: W,
    height: H,
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${minX} ${minY2} ${W} ${H}">` +
      `<defs><radialGradient id="floor"><stop offset="0" stop-color="${ink}" stop-opacity="0.22"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient></defs>` +
      shadowEl +
      els.join('') +
      `</svg>`,
  }
}

// ---------- simulation markers (overlay views only; see spec.md "Markers") ----------
// Ids start with m_, not t_, so the Figma bundle leaves their colours as plain hex.
const MARK_COLOUR = { PIN: 'red-ink', EMIT: 'gold', PRESS: 'blue', PIVOT: 'green-2', KNOB: 'amber', SENSE: 'violet', SCREEN: 'glass', OPENING: 'green-3', POUR: 'green-3', LID: 'green-3' }
const MARK_AXES = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] }
const ARROW = 14

function drawMarkers(markers, cam, palette, els, pts) {
  const ink = palette.hex.ink
  const inRow = {}
  markers.forEach((mk, i) => {
    // Neighbouring pins in a row alternate short and long arrows so their labels don't overlap.
    const stagger = mk.row !== undefined ? ((inRow[mk.row] = (inRow[mk.row] ?? -1) + 1) % 3) * 11 : 0
    const raw = typeof mk.dir === 'string' ? MARK_AXES[mk.dir] : mk.dir
    if (!Array.isArray(mk.at) || !Array.isArray(raw)) return
    const d = norm([raw[0], -raw[1], raw[2]]) // spec y is down
    const p = [mk.at[0], -mk.at[1], mk.at[2]]
    const kind = (String(mk.name).split('/').pop().match(/^[A-Z]+/) ?? ['PIN'])[0]
    const col = palette.hex[MARK_COLOUR[kind]] ?? ink
    const op = dot(d, cam.c) > -0.25 ? 1 : 0.3
    const [x0, y0] = cam.project(p)
    const [x1, y1] = cam.project(add(p, mul(d, ARROW + stagger)))
    const text = String(mk.name).replace(/(^|\/)PIN_/, '$1').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const L = text.length * 4.2
    pts.push([x0, y0], [x1, y1], [x1 + L * 0.77 + 4, y1 - L * 0.64 - 4])
    els.push(
      `<path id="m_arrow_${i}" d="M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}" fill="none" stroke="${col}" stroke-width="1.4" stroke-linecap="round" opacity="${op}"/>` +
        `<circle id="m_dot_${i}" cx="${r1(x0)}" cy="${r1(y0)}" r="2.6" fill="${col}" stroke="${ink}" stroke-width="0.8" opacity="${op}"/>` +
        `<text id="m_label_${i}" transform="translate(${r1(x1 + 2)} ${r1(y1 - 2)}) rotate(-40)" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700" fill="${ink}" opacity="${op}">${text}</text>`,
    )
  })
}

export const MARKER_VIEWS = [
  { label: 'Markers front', yaw: 35, pitch: 22, markers: true },
  { label: 'Markers back', yaw: 215, pitch: 22, markers: true },
  { label: 'Markers bottom', yaw: 35, pitch: -55, markers: true },
]

export function mix(hex, m) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  const out = rgb.map((c) => (m <= 1 ? c * m : c + (255 - c) * (m - 1)))
  return '#' + out.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('')
}

export const DEFAULT_VIEWS = [
  { label: 'Front-right', yaw: 35, pitch: 22 },
  { label: 'Back-right', yaw: 145, pitch: 22 },
  { label: 'Back-left', yaw: 215, pitch: 22 },
  { label: 'Front-left', yaw: 325, pitch: 22 },
  { label: 'Top', yaw: 35, pitch: 70 },
  { label: 'Bottom', yaw: 35, pitch: -55 },
]
