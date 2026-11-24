import * as THREE from 'three'
import { type HubModel, type HubModelPart } from '../api/types'
import { PALETTE_TOKENS, type ModelBuilder, type PaletteKey, type Part } from './parts'

const isPaletteKey = (c: string | undefined): c is PaletteKey => c !== undefined && c in PALETTE_TOKENS
const colorOf = (c: string | undefined, fallback: PaletteKey): PaletteKey => (isPaletteKey(c) ? c : fallback)
const DEG = Math.PI / 180

function holder(group: THREE.Group, at: [number, number, number], rotate: HubModelPart['rotate']) {
  const g = new THREE.Group()
  g.position.set(at[0], -at[1], at[2])
  if (rotate) g.rotation.set(rotate[0] * DEG, rotate[1] * DEG, rotate[2] * DEG, 'ZYX')
  group.add(g)
  return g
}

function addPart(b: ModelBuilder, group: THREE.Group, p: HubModelPart) {
  const color = colorOf(p.color, 'muted')
  if ('box' in p) {
    const [cx, cy, cz, w, h, d] = p.box
    const g = holder(group, [cx, cy, cz], p.rotate)
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), b.mat(color))
    if (p.line !== false) b.outline(mesh)
    g.add(mesh)
    const part: Part = { group: g, cx: 0, cy: 0, cz: 0, w, h, d, mesh }
    for (const dcl of p.decals ?? []) {
      const c = colorOf(dcl.color, 'ink')
      if ('rect' in dcl) b.rect(part, dcl.face, ...dcl.rect, c, dcl.depth ?? 1.5, dcl.line !== false)
      else if ('disc' in dcl) b.disc(part, dcl.face, ...dcl.disc, c, dcl.depth ?? 1.5, dcl.line !== false)
      else b.label(part, dcl.face, ...dcl.label, dcl.text, dcl.size ?? 8, c, dcl.weight ?? 700)
    }
    return
  }
  const { at, dia, len, axis = 'z', seg = 36 } = p.cyl
  const g = holder(group, at, p.rotate)
  const geometry = new THREE.CylinderGeometry(dia / 2, dia / 2, len, seg)
  if (axis === 'z') geometry.rotateX(Math.PI / 2)
  else if (axis === 'x') geometry.rotateZ(Math.PI / 2)
  const mesh = new THREE.Mesh(geometry, b.mat(color))
  if (p.line !== false) b.outline(mesh, 40)
  g.add(mesh)
}

/** The name of the floor shadow group: not part of the object, so leave it out when measuring it. */
export const FLOOR_SHADOW = 'floor-shadow'

export function buildHubModel(b: ModelBuilder, model: HubModel): THREE.Group {
  const group = new THREE.Group()
  for (const part of model.parts) addPart(b, group, part)
  const box = new THREE.Box3().setFromObject(group)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const shadow = new THREE.Group()
  shadow.name = FLOOR_SHADOW
  shadow.position.set(center.x, 0, center.z)
  b.floorShadow(shadow, box.min.y - 1, (size.x / 2) * 1.35 + 20, (size.z / 2) * 1.35 + 20)
  group.add(shadow)
  return group
}
