// The lab's 3D items. Every item is its Device Hub object (`material.lab.hub_device`), drawn from the hub model, so
// the bench shows the same design as the hub and the experiment page. The bench only adds what the design can't
// carry: for a container, the mix inside and a see-through skin it tints red when the mix is wrong; for a surface,
// the height things stand at. Both come from the model's OPENING marker.
import * as THREE from 'three'
import { type HubModel, type LabRole } from '../../api/types'
import { buildHubModel, FLOOR_SHADOW } from '../hubModel'
import { type ModelBuilder } from '../parts'

export type LabObject = {
  group: THREE.Group
  /** Height of the item's top above its base. */
  height: number
  /** Footprint radius, for glows and outlines. */
  radius: number
  /** For a container: the inside, where the mix and the reactions go. */
  inner?: { radius: number; bottom: number; top: number; liquid: THREE.Mesh; glass: THREE.Mesh }
  /** For a surface: the height a container stands at. */
  surfaceTop?: number
}

/** Palette keys a designer uses for clear material (a plastic cup): drawn see-through on a container. */
const CLEAR = ['liquid', 'glass'] as const

/** The height of the model's OPENING marker above its base (spec y is down), or null when it has none. */
export function openingHeight(model: HubModel): number | null {
  const opening = model.markers?.find((m) => m.name === 'OPENING')
  return opening ? -opening.at[1] : null
}

function seeThrough(b: ModelBuilder, group: THREE.Group) {
  const clear = new Set(CLEAR.map((key) => b.mat(key)))
  group.traverse((o) => {
    if (o instanceof THREE.Mesh && clear.has(o.material)) {
      const m = (o.material as THREE.MeshLambertMaterial).clone()
      m.transparent = true
      m.opacity = 0.35
      m.depthWrite = false
      m.side = THREE.DoubleSide
      o.material = m
    }
  })
}

/**
 * The inside of a container, from its mouth (`opening`, the OPENING marker) and the mouth's radius. A design with
 * clear walls (a plastic cup) shows the mix through them, filling up from the floor. An opaque one (a ceramic plate)
 * is solid in the model, so the mix lies on it as a layer at the opening.
 */
function addInside(b: ModelBuilder, obj: LabObject, opening: number, mouth: number, clear: boolean) {
  const radius = mouth * 0.86
  const [bottom, top] = clear ? [10, opening - 8] : [opening - 0.5, opening + 3]
  const glassMat = new THREE.MeshLambertMaterial({
    color: b.color('glass'),
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  // The skin the bench tints red: inside clear walls, or a short band round an opaque rim.
  const [skinBottom, skinTop, skinTopR, skinBottomR] = clear
    ? [2, opening - 4, radius + 1, radius * 0.82 + 1]
    : [opening - 3, opening + 4, mouth + 2, mouth + 2]
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(skinTopR, skinBottomR, skinTop - skinBottom, 48, 1, true), glassMat)
  glass.position.y = (skinTop + skinBottom) / 2
  obj.group.add(glass)
  const liquidMat = new THREE.MeshLambertMaterial({ color: b.color('liquid'), transparent: true, opacity: 0.9 })
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(radius - 1, clear ? radius * 0.82 : radius - 4, 1, 48), liquidMat)
  liquid.visible = false
  obj.group.add(liquid)
  obj.inner = { radius: radius - 4, bottom, top, liquid, glass }
}

function jar(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const body = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 110, 32), b.mat('raised'))
  body.position.y = 55
  b.outline(body, 40)
  group.add(body)
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 18, 32), b.mat('amber'))
  lid.position.y = 119
  b.outline(lid, 40)
  group.add(lid)
  return { group, height: 128, radius: 44 }
}

/**
 * Builds an item from its hub object. A hub model that didn't load falls back to a plain jar, so the lab still
 * works and the shelf always has a picture.
 */
export function buildLabItem(
  b: ModelBuilder,
  hubDevice: string,
  hubModels: Record<string, HubModel>,
  roles: readonly LabRole[] = [],
): LabObject {
  const model = hubModels[hubDevice]
  if (!model) return jar(b)
  const group = buildHubModel(b, model)
  const container = roles.includes('container')
  const clear = container && model.parts.some((p) => (CLEAR as readonly string[]).includes(p.color))
  if (clear) seeThrough(b, group)
  // The object itself, without its floor shadow.
  const box = new THREE.Box3()
  for (const child of group.children) if (child.name !== FLOOR_SHADOW) box.expandByObject(child)
  const size = box.getSize(new THREE.Vector3())
  const obj: LabObject = { group, height: box.max.y, radius: Math.max(size.x, size.z) / 2 }
  const opening = openingHeight(model)
  if (container) addInside(b, obj, opening ?? obj.height, Math.min(size.x, size.z) / 2, clear)
  if (roles.includes('surface')) obj.surfaceTop = opening ?? obj.height
  return obj
}
