// Draws a Device Hub object's 3D model (hub_device.model) as a flat SVG from one of the 6 camera views.
// A port of the design views of .claude/skills/figma-3d-object/scripts/core.mjs (markers left out);
// render.test.ts checks both draw the same bytes for every spec in docs/3d-objects/.
import { type MaterialView } from '../types/experiment.js'
import { PALETTE_HEX } from './palette.js'

/** Bump when the drawing changes, so versioned image URLs change with it. */
export const RENDER_VERSION = '1'

type Vec = [number, number, number]
type Color = keyof typeof PALETTE_HEX
type Face = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom'

type Decal = {
  face: Face
  color?: string
  depth?: number
  line?: boolean
  rect?: [number, number, number, number]
  disc?: [number, number, number]
  label?: [number, number, number, number]
  text?: string | number
  size?: number
  weight?: number
}

type Part = {
  id?: string
  color: string
  line?: boolean
  rotate?: [number?, number?, number?]
  box?: [number, number, number, number, number, number]
  cyl?: { at: Vec; dia: number; len: number; axis?: 'x' | 'y' | 'z'; seg?: number }
  decals?: Decal[]
}

/** The stored model: `parts` is what gets drawn; markers and sim are ignored here. */
export type HubModel = { parts: Part[]; shadow?: boolean }

type Frame = { o: Vec; u: Vec; v: Vec; n: Vec; W: number; H: number }
type FlatDecal = Decal & { kind: 'rect' | 'disc' | 'label'; depth: number; color: Color }
type Box = {
  kind: 'box'
  color: Color
  line: boolean
  center: Vec
  axes: [Vec, Vec, Vec]
  half: Vec
  frames: Record<Face, Frame>
  flat: Partial<Record<Face, FlatDecal[]>>
  children: Partial<Record<Face, { depth: number; solid: Solid }[]>>
}
type Cyl = { kind: 'cyl'; color: Color; line: boolean; center: Vec; axis: Vec; halfLen: number; radius: number; seg: number }
type Solid = Box | Cyl

// ---------- vector math (three.js world: X right, Y up, Z toward the front) ----------
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const mul = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const neg = (a: Vec) => mul(a, -1)
const norm = (a: Vec) => mul(a, 1 / Math.hypot(...a))
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const madd = (o: Vec, ...terms: [Vec, number][]) => terms.reduce((p, [v, s]) => add(p, mul(v, s)), o)

function rotation([rx = 0, ry = 0, rz = 0]: [number?, number?, number?] = []) {
  const [a, b, c] = [rx, ry, rz].map((d) => (d * Math.PI) / 180) as Vec
  const rX = (v: Vec): Vec => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]
  const rY = (v: Vec): Vec => [v[0] * Math.cos(b) + v[2] * Math.sin(b), v[1], -v[0] * Math.sin(b) + v[2] * Math.cos(b)]
  const rZ = (v: Vec): Vec => [v[0] * Math.cos(c) - v[1] * Math.sin(c), v[0] * Math.sin(c) + v[1] * Math.cos(c), v[2]]
  return (v: Vec) => rZ(rY(rX(v)))
}

// Same light rig as KitViewer (hemisphere + sun + rim), reduced to one brightness factor per face.
const SUN = norm([300, 800, 600])
const RIM = norm([-500, -200, -600])
const shadeOf = (n: Vec) => {
  const m = 0.66 + 0.14 * ((n[1] + 1) / 2) + 0.3 * Math.max(0, dot(n, SUN)) + 0.08 * Math.max(0, dot(n, RIM))
  return Math.round(Math.min(1.08, m) * 100) / 100
}

// ---------- model -> solids ----------
const FACES: Face[] = ['front', 'back', 'right', 'left', 'top', 'bottom']
const EXTRUDE_MIN = 3

function boxFrames(s: Pick<Box, 'axes' | 'half' | 'center'>): Record<Face, Frame> {
  const [X, Y, Z] = s.axes
  const [hw, hh, hd] = s.half
  const C = s.center
  const f: Record<Face, [Vec, Vec, Vec, Vec, number, number]> = {
    front: [madd(C, [X, -hw], [Y, hh], [Z, hd]), X, neg(Y), Z, 2 * hw, 2 * hh],
    back: [madd(C, [X, hw], [Y, hh], [Z, -hd]), neg(X), neg(Y), neg(Z), 2 * hw, 2 * hh],
    right: [madd(C, [X, hw], [Y, hh], [Z, hd]), neg(Z), neg(Y), X, 2 * hd, 2 * hh],
    left: [madd(C, [X, -hw], [Y, hh], [Z, -hd]), Z, neg(Y), neg(X), 2 * hd, 2 * hh],
    top: [madd(C, [X, -hw], [Y, hh], [Z, -hd]), X, Z, Y, 2 * hw, 2 * hd],
    bottom: [madd(C, [X, -hw], [Y, -hh], [Z, hd]), X, neg(Z), neg(Y), 2 * hw, 2 * hd],
  }
  return Object.fromEntries(
    Object.entries(f).map(([k, [o, u, v, n, W, H]]) => [k, { o, u, v, n, W, H }]),
  ) as Record<Face, Frame>
}

function colorOf(c: string | undefined, where: string): Color {
  if (c === undefined || !(c in PALETTE_HEX)) throw new Error(`${where}: unknown colour "${c}"`)
  return c as Color
}

function toSolids(model: HubModel): Solid[] {
  const solids: Solid[] = []
  model.parts.forEach((p, i) => {
    const where = `parts[${i}]${p.id ? ` (${p.id})` : ''}`
    const color = colorOf(p.color, where)
    const rot = rotation(p.rotate)
    if (p.box) {
      const [cx, cy, cz, w, h, d] = p.box
      const base = {
        center: [cx, -cy, cz] as Vec,
        axes: [rot([1, 0, 0]), rot([0, 1, 0]), rot([0, 0, 1])] as [Vec, Vec, Vec],
        half: [w / 2, h / 2, d / 2] as Vec,
      }
      const s: Box = { kind: 'box', color, line: p.line !== false, ...base, frames: boxFrames(base), flat: {}, children: {} }
      for (const [j, dcl] of (p.decals ?? []).entries()) {
        const dw = `${where}.decals[${j}]`
        if (!FACES.includes(dcl.face)) throw new Error(`${dw}: face must be one of ${FACES.join(', ')}`)
        const dcolor = colorOf(dcl.color ?? 'ink', dw)
        const fr = s.frames[dcl.face]
        const depth = dcl.depth ?? 1.5
        const kind = dcl.rect ? 'rect' : dcl.disc ? 'disc' : dcl.label ? 'label' : null
        if (!kind) throw new Error(`${dw}: needs rect, disc or label`)
        if (kind !== 'label' && depth >= EXTRUDE_MIN) {
          const [x, y, w2, h2] =
            kind === 'rect' ? dcl.rect! : [dcl.disc![0], dcl.disc![1], dcl.disc![2], dcl.disc![2]]
          const center = madd(fr.o, [fr.u, x + w2 / 2], [fr.v, y + h2 / 2], [fr.n, depth / 2 + 0.3])
          let child: Solid
          if (kind === 'rect') {
            const cb = { center, axes: [fr.u, neg(fr.v), fr.n] as [Vec, Vec, Vec], half: [w2 / 2, h2 / 2, depth / 2] as Vec }
            child = { kind: 'box', color: dcolor, line: dcl.line !== false, ...cb, frames: boxFrames(cb), flat: {}, children: {} }
          } else {
            child = { kind: 'cyl', color: dcolor, line: dcl.line !== false, center, axis: fr.n, halfLen: depth / 2, radius: w2 / 2, seg: 28 }
          }
          ;(s.children[dcl.face] ??= []).push({ depth, solid: child })
        } else {
          ;(s.flat[dcl.face] ??= []).push({ ...dcl, kind, depth, color: dcolor })
        }
      }
      for (const list of Object.values(s.flat))
        list.sort((a, b) => Number(a.kind === 'label') - Number(b.kind === 'label') || a.depth - b.depth)
      for (const list of Object.values(s.children)) list.sort((a, b) => a.depth - b.depth)
      solids.push(s)
    } else if (p.cyl) {
      const { at, dia, len, axis = 'z' } = p.cyl
      const base = ({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } as Record<string, Vec>)[axis]
      if (!base) throw new Error(`${where}: cyl.axis must be x, y or z`)
      if (p.decals?.length) throw new Error(`${where}: decals are only supported on box parts`)
      solids.push({
        kind: 'cyl', color, line: p.line !== false,
        center: [at[0], -at[1], at[2]], axis: rot(base), halfLen: len / 2, radius: dia / 2, seg: p.cyl.seg ?? 36,
      })
    } else {
      throw new Error(`${where}: needs box or cyl`)
    }
  })
  return solids
}

// ---------- drawing one view ----------
const r1 = (n: number) => Math.round(n * 10) / 10

type Camera = { c: Vec; project: (p: Vec) => [number, number]; vec: (v: Vec) => [number, number] }

function camera(yaw: number, pitch: number): Camera {
  const t = (yaw * Math.PI) / 180
  const f = (pitch * Math.PI) / 180
  const c: Vec = [Math.sin(t) * Math.cos(f), Math.sin(f), Math.cos(t) * Math.cos(f)]
  const right: Vec = [Math.cos(t), 0, -Math.sin(t)]
  const up = cross(c, right)
  return { c, project: (p) => [dot(p, right), -dot(p, up)], vec: (v) => [dot(v, right), -dot(v, up)] }
}

function bounds(s: Solid) {
  const lo: number[] = [], hi: number[] = []
  for (let i = 0; i < 3; i++) {
    const e =
      s.kind === 'box'
        ? Math.abs(s.half[0] * s.axes[0][i]!) + Math.abs(s.half[1] * s.axes[1][i]!) + Math.abs(s.half[2] * s.axes[2][i]!)
        : Math.abs(s.axis[i]!) * s.halfLen + s.radius * Math.sqrt(Math.max(0, 1 - s.axis[i]! * s.axis[i]!))
    lo.push(s.center[i]! - e)
    hi.push(s.center[i]! + e)
  }
  return { lo, hi }
}

// Painter's order: if two solids are split by an axis-aligned plane, the one on the far side of it draws first.
// Vertical splits are tried first (parts stacked on boards). Overlapping parts fall back to centre depth.
function paintOrder(solids: Solid[], cam: Camera): Solid[] {
  const c = cam.c
  const n = solids.length
  const bb = solids.map(bounds)
  const scr = bb.map(({ lo, hi }) => {
    const ps = [0, 1, 2, 3, 4, 5, 6, 7].map((m) =>
      cam.project([m & 1 ? hi[0]! : lo[0]!, m & 2 ? hi[1]! : lo[1]!, m & 4 ? hi[2]! : lo[2]!]),
    )
    return [
      Math.min(...ps.map((q) => q[0])), Math.max(...ps.map((q) => q[0])),
      Math.min(...ps.map((q) => q[1])), Math.max(...ps.map((q) => q[1])),
    ] as const
  })
  const depth = solids.map((s) => dot(s.center, c))
  const next: number[][] = Array.from({ length: n }, () => [])
  const eps = 0.5
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = scr[i]!, b = scr[j]!
      if (a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2]) continue
      for (const k of [1, 0, 2]) {
        if (Math.abs(c[k]!) < 1e-6) continue
        let first = -1
        if (bb[i]!.hi[k]! <= bb[j]!.lo[k]! + eps) first = c[k]! > 0 ? i : j
        else if (bb[j]!.hi[k]! <= bb[i]!.lo[k]! + eps) first = c[k]! > 0 ? j : i
        if (first < 0) continue
        next[first]!.push(first === i ? j : i)
        break
      }
    }
  // Strongly connected components (Tarjan): a cycle of conflicting edges falls back to depth order inside it only.
  const comp = new Array<number>(n).fill(-1)
  const low = new Array<number>(n), idx = new Array<number>(n).fill(-1)
  const stack: number[] = [], on = new Array<boolean>(n).fill(false)
  let counter = 0, comps = 0
  const visit = (v: number) => {
    idx[v] = low[v] = counter++
    stack.push(v)
    on[v] = true
    for (const w of next[v]!) {
      if (idx[w]! < 0) { visit(w); low[v] = Math.min(low[v]!, low[w]!) }
      else if (on[w]) low[v] = Math.min(low[v]!, idx[w]!)
    }
    if (low[v] === idx[v]) {
      let w: number
      do { w = stack.pop()!; on[w] = false; comp[w] = comps } while (w !== v)
      comps++
    }
  }
  for (let i = 0; i < n; i++) if (idx[i]! < 0) visit(i)
  const members: number[][] = Array.from({ length: comps }, () => [])
  for (let i = 0; i < n; i++) members[comp[i]!]!.push(i)
  const cin = new Array<number>(comps).fill(0)
  const cnext = Array.from({ length: comps }, () => new Set<number>())
  for (let i = 0; i < n; i++)
    for (const j of next[i]!)
      if (comp[i] !== comp[j] && !cnext[comp[i]!]!.has(comp[j]!)) { cnext[comp[i]!]!.add(comp[j]!); cin[comp[j]!]!++ }
  const cdepth = members.map((m) => Math.min(...m.map((i) => depth[i]!)))
  const ready: number[] = []
  for (let c2 = 0; c2 < comps; c2++) if (cin[c2] === 0) ready.push(c2)
  const out: Solid[] = []
  while (ready.length) {
    ready.sort((a, b) => cdepth[b]! - cdepth[a]!)
    const c2 = ready.pop()!
    for (const i of members[c2]!.sort((a, b) => depth[a]! - depth[b]!)) out.push(solids[i]!)
    for (const d of cnext[c2]!) if (--cin[d]! === 0) ready.push(d)
  }
  return out
}

function mix(hex: string, m: number) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  const out = rgb.map((c) => (m <= 1 ? c * m : c + (255 - c) * (m - 1)))
  return '#' + out.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('')
}

/** The camera of each view; same angles as DEFAULT_VIEWS in core.mjs. */
export const VIEW_ANGLES: Record<MaterialView, { yaw: number; pitch: number }> = {
  'front-right': { yaw: 35, pitch: 22 },
  'back-right': { yaw: 145, pitch: 22 },
  'back-left': { yaw: 215, pitch: 22 },
  'front-left': { yaw: 325, pitch: 22 },
  top: { yaw: 35, pitch: 70 },
  bottom: { yaw: 35, pitch: -55 },
}

export function renderHubView(model: HubModel, view: MaterialView): string {
  const solids = toSolids(model)
  const { yaw, pitch } = VIEW_ANGLES[view]
  const cam = camera(yaw, pitch)
  const ink = PALETTE_HEX.ink
  const els: string[] = []
  const pts: [number, number][] = []
  let n = 0
  const tag = (color: Color, m: number) => `t_${color}_${m.toFixed(2)}_${n++}`
  const fillHex = (color: Color, m: number) => mix(PALETTE_HEX[color], m)
  const poly = (world: Vec[], color: Color, m: number, line: boolean, seam = false) => {
    const s = world.map(cam.project)
    pts.push(...s)
    const d = 'M' + s.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z'
    const stroke = line
      ? ` stroke="${ink}" stroke-width="1" stroke-linejoin="round"`
      : seam ? ` stroke="${fillHex(color, m)}" stroke-width="0.6"` : ''
    els.push(`<path id="${tag(color, m)}${seam ? '_side' : ''}" d="${d}" fill="${fillHex(color, m)}"${stroke}/>`)
  }
  const polyline = (world: Vec[]) => {
    const s = world.map(cam.project)
    const d = 'M' + s.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')
    els.push(`<path id="${tag('ink', 1)}_line" d="${d}" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`)
  }
  const facePoint = (fr: Frame, x: number, y: number, lift = 0.2) => madd(fr.o, [fr.u, x], [fr.v, y], [fr.n, lift])

  function drawBox(s: Box, skipFace: Face | null) {
    for (const face of FACES) {
      if (face === skipFace) continue
      const fr = s.frames[face]
      if (dot(fr.n, cam.c) <= 1e-6) continue
      const m = shadeOf(fr.n)
      poly([facePoint(fr, 0, 0, 0), facePoint(fr, fr.W, 0, 0), facePoint(fr, fr.W, fr.H, 0), facePoint(fr, 0, fr.H, 0)], s.color, m, s.line)
      for (const dcl of s.flat[face] ?? []) {
        if (dcl.kind === 'rect') {
          const [x, y, w, h] = dcl.rect!
          poly([facePoint(fr, x, y), facePoint(fr, x + w, y), facePoint(fr, x + w, y + h), facePoint(fr, x, y + h)], dcl.color, m, dcl.line !== false)
        } else if (dcl.kind === 'disc') {
          const [x, y, dia] = dcl.disc!
          const ring = Array.from({ length: 32 }, (_, k) => {
            const a = (k / 32) * Math.PI * 2
            return facePoint(fr, x + dia / 2 + (Math.cos(a) * dia) / 2, y + dia / 2 + (Math.sin(a) * dia) / 2)
          })
          poly(ring, dcl.color, m, dcl.line !== false)
        } else {
          const [x, y, w, h] = dcl.label!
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

  function drawCyl(s: Cyl) {
    const A = s.axis
    const P = norm(Math.abs(A[1]) < 0.9 ? cross(A, [0, 1, 0]) : cross(A, [1, 0, 0]))
    const Q = cross(A, P)
    const N = s.seg
    const ring = (end: number) =>
      Array.from({ length: N }, (_, k) => {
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
      poly([top[k]!, top[k2]!, bot[k2]!, bot[k]!], s.color, shadeOf(vis[k]!), false, true)
    }
    if (s.line) {
      for (let k = 0; k < N; k++) {
        if (!visible[k]) continue
        const k2 = (k + 1) % N
        polyline([top[k]!, top[k2]!])
        polyline([bot[k]!, bot[k2]!])
        if (!visible[(k - 1 + N) % N]) polyline([top[k]!, bot[k]!])
        if (!visible[k2]) polyline([top[k2]!, bot[k2]!])
      }
    }
    const capUp = dot(A, cam.c)
    if (Math.abs(capUp) > 1e-6) poly(capUp > 0 ? top : bot, s.color, shadeOf(capUp > 0 ? A : neg(A)), s.line)
  }

  function draw(s: Solid, isChild = false) {
    if (s.kind === 'box') drawBox(s, isChild ? 'back' : null)
    else drawCyl(s)
  }

  // floor shadow under the lowest point
  let shadowEl = ''
  if (model.shadow !== false) {
    const all = solids.flatMap((s) =>
      s.kind === 'box'
        ? Object.values(s.frames).map((f) => f.o)
        : [add(s.center, mul(s.axis, s.halfLen)), add(s.center, mul(s.axis, -s.halfLen))],
    )
    const minY = Math.min(
      ...solids.map(
        (s) =>
          s.center[1] -
          (s.kind === 'box'
            ? Math.abs(s.half[1] * s.axes[1][1]) + Math.abs(s.half[0] * s.axes[0][1]) + Math.abs(s.half[2] * s.axes[2][1])
            : s.radius * Math.sqrt(Math.max(0, 1 - s.axis[1] ** 2)) + Math.abs(s.axis[1]) * s.halfLen),
      ),
    )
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
    if (pitch > 0) {
      pts.push(...ring)
      shadowEl = `<path id="shadow" d="M${ring.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z" fill="url(#floor)"/>`
    }
  }

  for (const s of paintOrder(solids, cam)) draw(s)

  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const pad = 24
  const minX = Math.floor(Math.min(...xs) - pad)
  const minY2 = Math.floor(Math.min(...ys) - pad)
  const W = Math.ceil(Math.max(...xs) + pad - minX)
  const H = Math.ceil(Math.max(...ys) + pad - minY2)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${minX} ${minY2} ${W} ${H}">` +
    `<defs><radialGradient id="floor"><stop offset="0" stop-color="${ink}" stop-opacity="0.22"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient></defs>` +
    shadowEl +
    els.join('') +
    `</svg>`
  )
}
