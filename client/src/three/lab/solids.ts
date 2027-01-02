// The solid things a learner puts in a container (an egg, raisins, chalk, a thermometer…), drawn in simple shapes
// inside the mix, so a reaction shows what it happens to. Each is a group named after its material; the moving part,
// if any, is a child with the name in PART. The effects (effects.ts) move and recolour them.
import * as THREE from 'three'
import { type BenchSolid } from './benchTypes'
import { type ModelBuilder, type PaletteKey } from '../parts'
import { type LabObject } from './items'

/** The part of a solid an effect moves or recolours. */
export const PART = 'moving-part'

type Inner = NonNullable<LabObject['inner']>
type Draw = (group: THREE.Group, inner: Inner, level: number) => void

const EGG = { radius: 21, tall: 1.28 }

/** Places on a disc in a sunflower pattern: even, and the same each time. */
export function spread(n: number, radius: number): [number, number][] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: n }, (_, i) => {
    const d = radius * Math.sqrt((i + 0.5) / n)
    return [Math.cos(i * golden) * d, Math.sin(i * golden) * d]
  })
}

/** Draws the solids in a container. Their materials are their own, so an effect can recolour one. */
export function buildSolids(b: ModelBuilder, items: readonly BenchSolid[], inner: Inner, level: number): THREE.Group {
  const all = new THREE.Group()
  const mesh = (geometry: THREE.BufferGeometry, color: PaletteKey, line = true) => {
    const m = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: b.color(color) }))
    if (line) b.outline(m, 40)
    return m
  }
  const egg = (color: PaletteKey): Draw => (group) => {
    const m = mesh(new THREE.SphereGeometry(EGG.radius, 24, 18), color, false)
    m.name = PART
    m.scale.set(1, EGG.tall, 1)
    m.position.y = EGG.radius * EGG.tall
    group.add(m)
  }
  /** A stick leaning in the container, its foot near the floor. */
  const lean = (group: THREE.Group, length: number, x: number, tilt: number) => {
    const stick = new THREE.Group()
    stick.position.x = x
    stick.rotation.z = tilt
    group.add(stick)
    return (m: THREE.Mesh, y: number) => {
      m.position.y = y * length
      stick.add(m)
    }
  }
  const draw: Record<BenchSolid, Draw> = {
    'raw-egg': egg('sand'),
    'naked-egg': egg('gold'),
    raisins: (group) => {
      for (const [x, z] of spread(6, inner.radius * 0.7)) {
        const m = mesh(new THREE.DodecahedronGeometry(7, 0), 'red-ink', false)
        m.name = PART
        m.scale.set(1.25, 0.85, 1)
        m.position.set(x, 7, z)
        group.add(m)
      }
    },
    chalk: (group) => {
      const m = mesh(new THREE.CylinderGeometry(9, 9, 52, 20), 'raised')
      m.position.y = 20
      m.rotation.z = 1.15
      group.add(m)
    },
    'crushed-chalk': (group) => {
      for (const [i, [x, z]] of spread(26, inner.radius * 0.8).entries()) {
        const m = mesh(new THREE.DodecahedronGeometry(3 + (i % 3) * 1.5, 0), 'raised', false)
        m.position.set(x, 4, z)
        group.add(m)
      }
    },
    'copper-wire': (group) => {
      const material = new THREE.MeshLambertMaterial({ color: b.color('wood').multiplyScalar(0.5) })
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(new THREE.TorusGeometry(22, 3.2, 10, 36), material)
        m.name = PART
        m.rotation.x = Math.PI / 2
        m.position.y = 8 + i * 7.5
        group.add(m)
      }
    },
    'steel-wool': (group) => {
      const material = new THREE.MeshLambertMaterial({ color: b.color('muted') })
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(new THREE.TorusKnotGeometry(17, 2, 90, 5, 3 + i, 7), material)
        m.name = PART
        m.rotation.set(i * 0.9, i * 1.3, 0)
        m.position.y = 28
        group.add(m)
      }
    },
    'ice-cubes': (group) => {
      for (const [i, [x, z]] of spread(7, inner.radius * 0.62).entries()) {
        const m = mesh(new THREE.BoxGeometry(21, 21, 21), 'blue')
        m.position.set(x, 12 + (i % 3) * 21, z)
        m.rotation.y = i
        group.add(m)
      }
    },
    'wooden-stick': (group) => lean(group, 1, 0, 0)(mesh(new THREE.CylinderGeometry(3.5, 3.5, 215, 12), 'wood'), 112),
    thermometer: (group) => {
      const add = lean(group, 1, 16, -0.1)
      add(mesh(new THREE.CylinderGeometry(6, 6, 200, 16), 'raised'), 110)
      const column = mesh(new THREE.BoxGeometry(5, 120, 3).translate(0, 60, 0), 'error', false)
      column.name = PART
      column.position.z = 6
      add(column, 24)
      const bulb = mesh(new THREE.SphereGeometry(9, 16, 12), 'error', false)
      add(bulb, 12)
    },
    'pencil-electrodes': (group) => {
      for (const side of [-1, 1]) {
        const add = lean(group, 1, side * 19, 0)
        add(mesh(new THREE.CylinderGeometry(4.5, 4.5, 130, 6), 'gold'), 140)
        add(mesh(new THREE.CylinderGeometry(3.5, 3.5, 66, 10), 'tread'), 42)
      }
    },
    balloon: (group) => {
      // Stretched over the mouth and hanging empty until gas fills it.
      group.position.y = inner.top + 8
      const neck = mesh(new THREE.CylinderGeometry(11, inner.radius + 8, 18, 28), 'error', false)
      neck.position.y = 8
      group.add(neck)
      const body = mesh(new THREE.SphereGeometry(1, 28, 20).translate(0, 1, 0), 'error', false)
      body.name = PART
      body.position.y = 14
      body.scale.set(14, 11, 9)
      group.add(body)
    },
    'ground-pepper': (group) => {
      for (const [x, z] of spread(70, inner.radius - 6)) {
        const m = mesh(new THREE.BoxGeometry(3.4, 1.6, 3.4), 'lens', false)
        m.position.set(x, level - inner.bottom + 1.5, z)
        m.rotation.y = x
        group.add(m)
      }
    },
    'washable-marker': (group) => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2
        const m = mesh(new THREE.CylinderGeometry(5, 5, 1.5, 16), 'lens', false)
        m.position.set(Math.cos(a) * 15, level - inner.bottom + 1, Math.sin(a) * 15)
        group.add(m)
      }
    },
  }
  for (const item of items) {
    const group = new THREE.Group()
    group.name = item
    group.position.y = inner.bottom
    draw[item](group, inner, level)
    all.add(group)
  }
  return all
}
