// Reaction effects in a container: bubbles, foam, fizz, crystals, swirl (colour and layers show in the mix itself).
// Each effect is sized by its strength, plays for 2–6 s, and with reduced motion jumps to its end state.
import * as THREE from 'three'
import { type LabEffect } from '../../api/types'
import { type LabObject } from './items'

type Blob = { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; delay: number; size: number; flat: boolean }

export type EffectInput = {
  effect: LabEffect
  strength: 'weak' | 'full'
  /** The colour the effect takes (foam tinted by food colouring), already read from its token. */
  color: THREE.Color
  /** The foam colour, to mix the tint into. */
  foam: THREE.Color
  /** The height the mix reaches in the container. */
  level: number
  /** Where spilled foam lands, relative to the container's base (the tray top is below it). */
  floor: number
  /** The colours a swirl spreads, already read from their tokens. */
  swirl?: THREE.Color[]
}

const rand = (seed: number) => {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export class ReactionEffect {
  readonly group = new THREE.Group()
  private readonly blobs: Blob[] = []
  private readonly start: number
  private readonly duration: number
  private readonly loops: boolean
  private readonly fades: boolean
  private readonly geometry: THREE.BufferGeometry
  private readonly material: THREE.MeshLambertMaterial
  /** One material per swirl colour. */
  private readonly swirlMaterials: THREE.MeshLambertMaterial[] = []

  constructor(obj: LabObject, input: EffectInput, now: number, reducedMotion: boolean) {
    const inner = obj.inner
    const r = inner?.radius ?? 40
    const top = inner?.top ?? obj.height
    const full = input.strength === 'full'
    const next = rand(input.effect.length * 7919 + (full ? 1 : 2))
    this.start = now
    this.loops = input.effect === 'bubbles' || input.effect === 'fizz'
    this.fades = this.loops || (input.effect === 'foam' && !full)
    this.duration = (input.effect === 'crystals' ? 6000 : input.effect === 'swirl' ? 5000 : full ? 4000 : 2200) * (reducedMotion ? 0 : 1)

    const tinted = input.foam.clone().lerp(input.color, input.effect === 'foam' ? 0.7 : 0.25)
    this.material = new THREE.MeshLambertMaterial({ color: tinted, transparent: this.loops, opacity: this.loops ? 0.7 : 1 })
    this.geometry =
      input.effect === 'crystals' ? new THREE.OctahedronGeometry(1, 0) : new THREE.SphereGeometry(1, 12, 8)

    const add = (from: THREE.Vector3, to: THREE.Vector3, size: number, delay: number, material = this.material) => {
      const mesh = new THREE.Mesh(this.geometry, material)
      mesh.position.copy(from)
      mesh.scale.setScalar(0.001)
      this.group.add(mesh)
      this.blobs.push({ mesh, from, to, delay, size, flat: material !== this.material })
    }
    const inside = (y: number) => {
      const a = next() * Math.PI * 2
      const d = Math.sqrt(next()) * (r - 6)
      return new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d)
    }

    switch (input.effect) {
      case 'bubbles':
      case 'fizz': {
        const n = input.effect === 'fizz' ? 18 : full ? 40 : 14
        const low = input.effect === 'fizz' ? Math.max(input.level - 20, inner?.bottom ?? 0) : (inner?.bottom ?? 0) + 4
        for (let i = 0; i < n; i++) {
          const from = inside(low + next() * 10)
          add(from, new THREE.Vector3(from.x, input.level, from.z), 2 + next() * (full ? 4 : 2.5), next())
        }
        break
      }
      case 'foam': {
        const surface = new THREE.Vector3(0, input.level, 0)
        if (!full) {
          for (let i = 0; i < 14; i++) add(surface.clone(), inside(input.level + 4 + next() * 14), 8 + next() * 6, next() * 0.4)
          break
        }
        // A dome over the rim, then a cascade down the outside, then a pool on the tray.
        for (let i = 0; i < 26; i++) {
          const to = inside(top + next() * 46)
          add(surface.clone(), to, 14 + next() * 12, next() * 0.35)
        }
        for (let i = 0; i < 36; i++) {
          const a = next() * Math.PI * 2
          const k = next()
          const y = input.floor + 8 + (top - input.floor) * (1 - k)
          const d = r + 10 + k * 16 + next() * 6
          add(surface.clone(), new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d), 11 + next() * 8, 0.3 + k * 0.5)
        }
        for (let i = 0; i < 30; i++) {
          const a = next() * Math.PI * 2
          const d = r + 20 + next() * 90
          add(surface.clone(), new THREE.Vector3(Math.cos(a) * d, input.floor + 6, Math.sin(a) * d), 9 + next() * 9, 0.6 + next() * 0.35)
        }
        break
      }
      case 'crystals': {
        const n = full ? 30 : 10
        for (let i = 0; i < n; i++) {
          const a = next() * Math.PI * 2
          const y = (inner?.bottom ?? 0) + next() * (input.level - (inner?.bottom ?? 0))
          const at = new THREE.Vector3(Math.cos(a) * (r - 3), y, Math.sin(a) * (r - 3))
          add(at, at.clone(), 3 + next() * (full ? 6 : 3), next() * 0.8)
        }
        break
      }
      case 'swirl': {
        // Drops of colour rush out from the middle along curving arms, flat on the surface of the milk.
        const colours = input.swirl?.length ? input.swirl : [input.color]
        for (const c of colours) this.swirlMaterials.push(new THREE.MeshLambertMaterial({ color: c }))
        const arms = full ? 5 : 3
        const reach = (r - 8) * (full ? 0.95 : 0.5)
        const y = input.level + 0.6
        for (let arm = 0; arm < arms; arm++) {
          const material = this.swirlMaterials[arm % this.swirlMaterials.length]!
          const turn = (arm / arms) * Math.PI * 2 + next() * 0.4
          const n = full ? 16 : 8
          for (let i = 0; i < n; i++) {
            const k = (i + 1) / n
            const a = turn + k * 2.2
            const d = reach * k
            const from = new THREE.Vector3(Math.cos(turn) * 6, y, Math.sin(turn) * 6)
            add(from, new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d), 5 + next() * 4 + k * 3, k * 0.7, material)
          }
        }
        break
      }
      case 'colour':
      case 'layers':
        break
    }
    this.update(now)
  }

  /** Moves the effect on. Returns false once it is over and nothing of it stays. */
  update(now: number): boolean {
    const t = this.duration === 0 ? 1 : Math.min(1, (now - this.start) / this.duration)
    for (const blob of this.blobs) {
      const k = this.duration === 0 ? 1 : Math.min(1, Math.max(0, (t - blob.delay * 0.5) / 0.5))
      if (this.loops) {
        // Bubbles rise over and over until the effect ends.
        const cycle = this.duration === 0 ? 1 : ((now - this.start) / 900 + blob.delay) % 1
        blob.mesh.position.lerpVectors(blob.from, blob.to, cycle)
        blob.mesh.scale.setScalar(t < 1 ? blob.size : 0.001)
        continue
      }
      const e = 1 - Math.pow(1 - k, 3)
      blob.mesh.position.lerpVectors(blob.from, blob.to, e)
      const fade = this.fades && t >= 1 ? 0.001 : 1
      const size = Math.max(0.001, blob.size * e * fade)
      // Swirl drops lie flat on the surface.
      blob.mesh.scale.set(size, blob.flat ? Math.max(0.001, size * 0.15) : size, size)
    }
    return t < 1 || !this.fades
  }

  get playing() {
    return this.blobs.length > 0
  }

  dispose() {
    this.group.removeFromParent()
    this.geometry.dispose()
    this.material.dispose()
    for (const m of this.swirlMaterials) m.dispose()
  }
}
