// Reaction effects in a container (a colour change shows in the mix itself).
// Each effect is sized by its strength, plays for 2–5 s, and with reduced motion jumps to its end state. What it
// leaves stays: full bubbles keep rising, and the solids in the container (solids.ts) move or change colour.
import * as THREE from 'three'
import { type LabEffect } from '../../api/types'
import { GAS_EFFECTS } from './benchTypes'
import { type LabObject } from './items'
import { PART, spread } from './solids'

type Blob = { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; delay: number; size: number; flat: boolean }

export type EffectInput = {
  effect: LabEffect
  strength: 'weak' | 'full'
  /** The colour the effect takes (foam tinted by food colouring), already read from its token. */
  color: THREE.Color
  /** False when the reaction has no colour of its own, and `color` is the foam's. */
  tinted: boolean
  /** Clean copper. */
  copper: THREE.Color
  /** The foam colour, to mix the tint into. */
  foam: THREE.Color
  /** The height the mix reaches in the container. */
  level: number
  /** Where spilled foam lands, relative to the container's base (the tray top is below it). */
  floor: number
  /** The solid things in the container, for the effect to act on. */
  solids?: THREE.Group
  /** The colours a swirl spreads, already read from their tokens. */
  swirl?: THREE.Color[]
}

/** A blown-up balloon on a cup's mouth, in model units. */
const BALLOON_RADIUS = 46
/** One bubble's trip to the surface. */
const RISE_MS = 1500
/** What a thermometer still shows in a cold mix. */
const COLD = 0.4

const rand = (seed: number) => {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Effects drawn in their own colour (the rest only take a hint of it). */
const TINTED: LabEffect[] = ['bubbles', 'foam', 'scatter', 'float', 'inflate', 'shine']

/** Effects that happen inside the mix: drawn over the cup's wall, which would hide them. */
const INSIDE: LabEffect[] = ['bubbles', 'fizz', 'float', 'swell', 'clumps', 'thicken', 'shine', 'crystals']
const INSIDE_RENDER_ORDER = 10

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
  /** The bands of `layers`, one per liquid. */
  private bands: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshLambertMaterial>[] = []
  /** What happens to the solids: called with how far the effect is (0 to 1) and the time in ms. */
  private readonly acts: ((done: number, time: number) => void)[] = []
  /** Solids the effect draws its own way, shown again when it goes. */
  private readonly replaced: THREE.Object3D[] = []
  private readonly still: boolean
  /** The bubbles that stay on the surface, by index in `blobs`. */
  private readonly froth = new Set<number>()

  constructor(obj: LabObject, input: EffectInput, now: number, reducedMotion: boolean) {
    const inner = obj.inner
    const r = inner?.radius ?? 40
    const top = inner?.top ?? obj.height
    const full = input.strength === 'full'
    const next = rand(input.effect.length * 7919 + (full ? 1 : 2))
    this.start = now
    this.loops = input.effect === 'bubbles' || input.effect === 'fizz'
    this.fades = GAS_EFFECTS.includes(input.effect) && !full
    this.still = reducedMotion
    this.duration = (full ? (input.effect === 'crystals' || input.effect === 'swirl' ? 4500 : 3500) : 2200) * (reducedMotion ? 0 : 1)

    const share = input.effect === 'foam' ? 0.4 : TINTED.includes(input.effect) ? 0.8 : 0.1
    const tinted = input.foam.clone().lerp(input.color, share)
    this.material = new THREE.MeshLambertMaterial({ color: tinted, transparent: false })
    const isInside = INSIDE.includes(input.effect)
    if (isInside) {
      this.material.depthTest = false
      this.material.transparent = true
      this.material.opacity = 0.9
    }
    this.geometry =
      input.effect === 'crystals' || input.effect === 'shine' ? new THREE.OctahedronGeometry(1, 0) : new THREE.SphereGeometry(1, 12, 8)

    const add = (from: THREE.Vector3, to: THREE.Vector3, size: number, delay: number, material = this.material) => {
      const mesh = new THREE.Mesh(this.geometry, material)
      if (isInside) mesh.renderOrder = INSIDE_RENDER_ORDER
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

    this.actOnSolids(input, obj, full)
    const solid = (name: string) => input.solids?.getObjectByName(name)

    switch (input.effect) {
      case 'bubbles':
      case 'fizz': {
        const fizz = input.effect === 'fizz'
        const n = fizz ? 20 : full ? 46 : 14
        // A coloured bubble is a drop of coloured water in oil: fewer and bigger.
        const drops = input.effect === 'bubbles' && input.tinted && inner?.clear
        const low = (inner?.bottom ?? 0) + 6
        const places = spread(16, r * 0.8)
        const electrodes = solid('pencil-electrodes')
        for (let i = 0; i < (drops ? 16 : n); i++) {
          const from = inside(low + next() * 10)
          if (drops) from.set(places[i]![0], from.y, places[i]![1])
          // Water splits into twice as much hydrogen as oxygen: one pencil bubbles twice as much.
          if (electrodes) from.set((i % 3 ? -19 : 19) + (next() - 0.5) * 12, low + next() * 50, (next() - 0.5) * 12)
          const size = drops ? 6 + next() * 6 : fizz ? 2 + next() * 2 : 2.5 + next() * (full ? 4.5 : 2.5)
          add(from, new THREE.Vector3(from.x, input.level, from.z), size, next())
        }
        // Froth that gathers on the surface.
        if (full && !drops) {
          for (const [x, z] of spread(fizz ? 16 : 44, r - 2)) {
            const at = new THREE.Vector3(x, input.level + 1, z)
            this.froth.add(this.blobs.length)
            add(at, at.clone(), (fizz ? 2 : 3.5) + next() * 3, next())
          }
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
        for (let i = 0; i < 36; i++) {
          const to = inside(top + next() * 46)
          add(surface.clone(), to, 17 + next() * 13, next() * 0.35)
        }
        for (let i = 0; i < 64; i++) {
          const a = next() * Math.PI * 2
          const k = next()
          const y = input.floor + 8 + (top - input.floor) * (1 - k)
          const d = r + 10 + k * 16 + next() * 6
          add(surface.clone(), new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d), 13 + next() * 10, 0.3 + k * 0.5)
        }
        for (let i = 0; i < 46; i++) {
          const a = next() * Math.PI * 2
          const d = r + 20 + next() * 90
          add(surface.clone(), new THREE.Vector3(Math.cos(a) * d, input.floor + 6, Math.sin(a) * d), 9 + next() * 9, 0.6 + next() * 0.35)
        }
        break
      }
      case 'crystals': {
        // On the string or stick if there is one, as frost outside an icy cup, else on the walls and the floor.
        const stick = solid('wooden-stick')
        const frost = solid('ice-cubes')
        const bottom = inner?.bottom ?? 0
        const n = full ? (frost ? 120 : 60) : 14
        for (let i = 0; i < n; i++) {
          const a = next() * Math.PI * 2
          const d = stick ? 5 + next() * 9 : frost ? r + 7 : i % 3 ? r - 4 : Math.sqrt(next()) * (r - 6)
          const y = bottom + (!stick && !frost && i % 3 === 0 ? 4 : 6 + next() * (input.level - bottom - 8))
          const at = new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d)
          add(at, at.clone(), (frost ? 1.2 : 4) + next() * (frost ? 2.2 : full ? 6 : 3), next() * 0.8)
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
      case 'layers': {
        // One flat band per liquid, heaviest at the bottom, just outside the mix so the bands hide its single colour.
        const colours = input.swirl?.length ? input.swirl : [input.color]
        const bottom = inner?.bottom ?? 0
        const step = (input.level - bottom) / colours.length
        this.bands = colours.map((color, i) => {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 4.5, r + 4.5, step + (i === colours.length - 1 ? 1 : 0), 48), new THREE.MeshLambertMaterial({ color }))
          band.position.y = bottom + step * (i + 0.5)
          this.group.add(band)
          return band
        })
        break
      }
      case 'scatter': {
        const n = full ? 90 : 40
        for (let i = 0; i < n; i++) {
          const from = inside(input.level + 1.5)
          const a = Math.atan2(from.z, from.x)
          const d = full ? r - 4 - next() * 8 : Math.min(r - 4, Math.hypot(from.x, from.z) + 8)
          add(from, new THREE.Vector3(Math.cos(a) * d, input.level + 1, Math.sin(a) * d), 2 + next() * 1.5, next() * 0.2)
        }
        break
      }
      case 'float':
      case 'swell':
      case 'inflate':
        // The egg and the balloon are solids: see actOnSolids.
        break
      case 'clumps':
        for (let i = 0; i < (full ? 40 : 10); i++) {
          const at = inside(input.level - (next() < 0.7 ? next() * 10 : next() * (input.level - (inner?.bottom ?? 0) - 8)))
          add(at, at.clone(), 5 + next() * (full ? 8 : 3), next() * 0.8)
        }
        break
      case 'thicken':
        for (let i = 0; i < (full ? 14 : 5); i++) {
          const at = inside(input.level)
          add(at, at.clone().multiplyScalar(0.8).setY(input.level + 2), 12 + next() * (full ? 12 : 4), next() * 0.6)
        }
        break
      case 'shine':
        for (let i = 0; i < (full ? 26 : 6); i++) {
          const at = inside((inner?.bottom ?? 0) + 4 + next() * Math.max(4, input.level - (inner?.bottom ?? 0)))
          add(at, at.clone(), 2.5 + next() * 3, next() * 0.8)
        }
        break
      case 'colour':
        break
    }
    this.update(performance.now())
  }

  /** What the effect does to the things in the container: the egg rises, the balloon fills, the copper shines. */
  private actOnSolids(input: EffectInput, obj: LabObject, full: boolean) {
    const { solids, effect } = input
    const inner = obj.inner
    if (!solids || !inner) return
    const parts = (name: string) => {
      const found: THREE.Mesh[] = []
      solids.getObjectByName(name)?.traverse((o) => {
        if (o.name === PART && o instanceof THREE.Mesh) found.push(o)
      })
      return found
    }
    const recolour = (name: string, to: THREE.Color) => {
      for (const m of parts(name)) {
        const material = m.material as THREE.MeshLambertMaterial
        const from = material.color.clone()
        this.acts.push((done) => material.color.lerpColors(from, to, done))
      }
    }
    const depth = input.level - inner.bottom
    if (effect === 'float') {
      for (const egg of parts('raw-egg')) {
        const from = egg.position.y
        const to = full ? Math.max(from, depth - 8) : from + 12
        // A floating egg bobs.
        this.acts.push((done, time) => egg.position.setY(from + (to - from) * done + (full ? Math.sin(time / 600) * 2.5 * done : 0)))
      }
    }
    if (effect === 'swell') {
      const grow = full ? 0.6 : 0.2
      for (const egg of parts('naked-egg')) {
        const [from, y] = [egg.scale.clone(), egg.position.y]
        this.acts.push((done) => {
          egg.scale.copy(from).multiplyScalar(1 + grow * done)
          egg.position.y = y * (1 + grow * done)
        })
      }
    }
    if (effect === 'inflate') {
      const size = full ? BALLOON_RADIUS : BALLOON_RADIUS / 3
      for (const body of parts('balloon')) {
        const from = body.scale.clone()
        const to = new THREE.Vector3(size, size * 1.15, size)
        this.acts.push((done) => body.scale.lerpVectors(from, to, done))
      }
    }
    if (effect === 'shine' && full) recolour('copper-wire', input.copper)
    if (effect === 'colour' && full && input.tinted) recolour('steel-wool', input.color)
    if (effect === 'bubbles' && full) {
      // Raisins ride up on their bubbles and sink again, each in its own time.
      for (const [i, raisin] of parts('raisins').entries()) {
        const from = raisin.position.y
        this.acts.push((done, time) => raisin.position.setY(from + (depth - 14 - from) * done * (0.5 - 0.5 * Math.cos(time / 700 + i * 1.7))))
      }
    }
    if ((effect === 'bubbles' || effect === 'crystals') && full) {
      for (const column of parts('thermometer')) this.acts.push((done) => column.scale.setY(1 - (1 - COLD) * done))
    }
    const redrawn = effect === 'scatter' ? 'ground-pepper' : effect === 'swirl' ? 'washable-marker' : null
    const old = redrawn && solids.getObjectByName(redrawn)
    if (old) {
      old.visible = false
      this.replaced.push(old)
    }
  }

  /** Moves the effect on. Returns false once it is over and nothing of it stays. */
  update(now: number): boolean {
    const t = this.duration === 0 ? 1 : Math.min(1, (now - this.start) / this.duration)
    const done = 1 - Math.pow(1 - t, 3)
    const time = this.still ? 0 : now - this.start
    for (const act of this.acts) act(done, time)
    for (const [i, blob] of this.blobs.entries()) {
      const k = this.duration === 0 ? 1 : Math.min(1, Math.max(0, (t - blob.delay * 0.5) / 0.5))
      if (this.loops) {
        // Full bubbles keep rising for as long as the result is there; a weak reaction stops.
        const over = this.fades && t >= 1
        const froth = this.froth.has(i)
        const cycle = froth ? 1 : ((this.still ? 0 : Math.max(0, time) / RISE_MS) + blob.delay) % 1
        blob.mesh.position.lerpVectors(blob.from, blob.to, cycle)
        blob.mesh.scale.setScalar(over ? 0.001 : Math.max(0.001, blob.size * (froth ? k : 0.5 + 0.5 * cycle)))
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
    return this.blobs.length > 0 || this.bands.length > 0 || this.acts.length > 0
  }

  dispose() {
    for (const solid of this.replaced) solid.visible = true
    this.group.removeFromParent()
    this.geometry.dispose()
    this.material.dispose()
    for (const m of this.swirlMaterials) m.dispose()
    for (const band of this.bands) {
      band.geometry.dispose()
      band.material.dispose()
    }
  }
}
