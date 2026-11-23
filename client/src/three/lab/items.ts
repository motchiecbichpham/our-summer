// The lab's 3D items, one per `LAB_MODELS` key in `../labItems.ts`. Tools and containers are built here from
// simple shapes; substances reuse their Device Hub model (they only appear as shelf thumbnails).
import * as THREE from 'three'
import { type HubModel } from '../../api/types'
import { buildHubModel } from '../hubModel'
import { LAB_MODELS, type LabModelKey } from '../labItems'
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

function bottle(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const radius = 48
  const height = 190
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(radius - 6, radius - 4, 8, 40), b.mat('glass'))
  foot.position.y = 4
  b.outline(foot, 40)
  group.add(foot)
  const glassMat = new THREE.MeshLambertMaterial({
    color: b.color('glass'),
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(radius + 6, radius - 4, height - 8, 40, 1, true), glassMat)
  glass.position.y = 8 + (height - 8) / 2
  b.outline(glass, 40)
  group.add(glass)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius + 6, 3, 8, 40), b.mat('raised'))
  rim.rotation.x = Math.PI / 2
  rim.position.y = height
  group.add(rim)
  for (let i = 0; i < 4; i++) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 14 : 24, 2.5, 2), b.mat('ink-2'))
    const y = 40 + i * 36
    mark.position.set(0, y, radius - 2 + (y / height) * 8)
    group.add(mark)
  }
  const liquidMat = new THREE.MeshLambertMaterial({ color: b.color('liquid'), transparent: true, opacity: 0.9 })
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(radius - 2, radius - 6, 1, 40), liquidMat)
  liquid.visible = false
  group.add(liquid)
  return { group, height, radius: radius + 8, inner: { radius: radius - 4, bottom: 9, top: height - 4, liquid, glass } }
}

function tray(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const w = 330
  const d = 240
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 8, d), b.mat('blue'))
  base.position.y = 4
  b.outline(base)
  group.add(base)
  for (const [x, z, sw, sd] of [
    [0, d / 2 - 4, w, 8],
    [0, -d / 2 + 4, w, 8],
    [w / 2 - 4, 0, 8, d],
    [-w / 2 + 4, 0, 8, d],
  ] as const) {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(sw, 14, sd), b.mat('blue'))
    lip.position.set(x, 11, z)
    b.outline(lip)
    group.add(lip)
  }
  return { group, height: 18, radius: Math.hypot(w, d) / 2, surfaceTop: 8 }
}

function tablespoon(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const handle = new THREE.Mesh(new THREE.BoxGeometry(150, 5, 16), b.mat('line-strong'))
  handle.position.set(-50, 5, 0)
  handle.rotation.z = 0.06
  b.outline(handle)
  group.add(handle)
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), b.mat('line-strong'))
  bowl.scale.set(1.25, 0.45, 1)
  bowl.rotation.x = Math.PI
  bowl.position.set(52, 13, 0)
  b.outline(bowl, 40)
  group.add(bowl)
  group.rotation.y = -0.5
  return { group, height: 16, radius: 95 }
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

/** Builds an item. A hub model that didn't load falls back to a plain jar, so the shelf always has a picture. */
export function buildLabItem(b: ModelBuilder, key: string, hubModels: Record<string, HubModel>): LabObject {
  if (key === 'bottle') return bottle(b)
  if (key === 'tray') return tray(b)
  if (key === 'tablespoon') return tablespoon(b)
  const hub = key in LAB_MODELS ? LAB_MODELS[key as LabModelKey].hub : null
  const model = hub ? hubModels[hub] : undefined
  if (!model) return jar(b)
  const group = buildHubModel(b, model)
  const box = new THREE.Box3().setFromObject(group)
  const size = box.getSize(new THREE.Vector3())
  return { group, height: size.y, radius: Math.max(size.x, size.z) / 2 }
}

/** The keys built in code (the others come from the hub). Used by `labItems.test.ts`. */
export const BUILT_IN_CODE = ['bottle', 'tray', 'tablespoon'] as const
