// The lab's 3D items. Tools and containers (`LAB_BUILT_IN_MODELS`) are built here from simple shapes, because a
// container needs an inside for the mix; substances use their Device Hub model (they only appear as shelf thumbnails).
import * as THREE from 'three'
import { type HubModel } from '../../api/types'
import { buildHubModel } from '../hubModel'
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

/** A wide plate with a low rim: the milk lies in a thin layer, so a swirl has room to spread. */
function plate(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const radius = 120
  const height = 22
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius - 30, radius - 34, 6, 48), b.mat('raised'))
  base.position.y = 3
  b.outline(base, 40)
  group.add(base)
  const bowlMat = new THREE.MeshLambertMaterial({ color: b.color('raised'), side: THREE.DoubleSide })
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius - 30, height - 6, 48, 1, true), bowlMat)
  bowl.position.y = 6 + (height - 6) / 2
  b.outline(bowl, 40)
  group.add(bowl)
  const floor = new THREE.Mesh(new THREE.CircleGeometry(radius - 30, 48), b.mat('raised'))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 6.2
  group.add(floor)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 3, 8, 48), b.mat('raised'))
  rim.rotation.x = Math.PI / 2
  rim.position.y = height
  b.outline(rim, 40)
  group.add(rim)
  // A thin see-through skin over the bowl: the bench tints it red when the mix is wrong, as it does a bottle's glass.
  const glassMat = new THREE.MeshLambertMaterial({
    color: b.color('glass'),
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(radius + 1, radius - 29, height - 5, 48, 1, true), glassMat)
  glass.position.y = bowl.position.y
  group.add(glass)
  const liquidMat = new THREE.MeshLambertMaterial({ color: b.color('liquid'), transparent: true, opacity: 0.95 })
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(radius - 8, radius - 30, 1, 48), liquidMat)
  liquid.visible = false
  group.add(liquid)
  return { group, height, radius: radius + 4, inner: { radius: radius - 10, bottom: 7, top: height - 3, liquid, glass } }
}

/** A cotton swab lying on the table: a thin stick with a cotton bud at each end. */
function cottonSwab(b: ModelBuilder): LabObject {
  const group = new THREE.Group()
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 150, 12), b.mat('raised'))
  stick.rotation.z = Math.PI / 2
  stick.position.y = 7
  b.outline(stick)
  group.add(stick)
  for (const x of [-80, 80]) {
    const bud = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), b.mat('raised'))
    bud.scale.set(1.6, 1, 1)
    bud.position.set(x, 7, 0)
    b.outline(bud, 40)
    group.add(bud)
  }
  group.rotation.y = -0.4
  return { group, height: 15, radius: 90 }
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
  if (key === 'plate') return plate(b)
  if (key === 'cotton-swab') return cottonSwab(b)
  const model = hubModels[key]
  if (!model) return jar(b)
  const group = buildHubModel(b, model)
  const box = new THREE.Box3().setFromObject(group)
  const size = box.getSize(new THREE.Vector3())
  return { group, height: size.y, radius: Math.max(size.x, size.z) / 2 }
}

/** The keys built in code above: `labItems.test.ts` checks they are exactly `LAB_BUILT_IN_MODELS`. */
export const BUILT_IN_CODE = ['bottle', 'tray', 'tablespoon', 'plate', 'cotton-swab'] as const
