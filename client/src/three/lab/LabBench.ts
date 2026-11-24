// The lab bench in 3D (docs/specs/experiment-practice.md, "3D"): the table and its spots, the items on it, the mix
// in each container, glows, red outlines and flashes, reactions, camera views and picking. The page owns every
// gesture and every rule; this only draws what it is told and says what is under the pointer.
import * as THREE from 'three'
import { type HubModel, type LabEffect, type LabRole, type LabSpot } from '../../api/types'
import { easeInOut, FOV, makeScene } from '../KitViewer'
import { LAB_SPOT_AT } from '../labItems'
import { ModelBuilder, disposeTree, readPalette, type Palette } from '../parts'
import { ReactionEffect } from './effects'
import { buildLabItem, type LabObject } from './items'

export type BenchPlaced = {
  key: string
  /** The Device Hub object it is drawn with. */
  hubDevice: string
  /** A table spot, or the key of the surface it stands on. */
  at: { spot: LabSpot } | { on: string }
}

export type BenchContainer = {
  key: string
  /** How full it is, from 0 to 1. */
  fill: number
  /** A `--color-3d-*` token for the mix's colour, or null. */
  tint: string | null
  /** Only powders inside: drawn as a heap rather than a liquid. */
  powder: boolean
  wrong: boolean
}

export type BenchView = {
  placed: BenchPlaced[]
  containers: BenchContainer[]
  /** Spots and items that glow (possible targets while dragging). */
  glow: string[]
  highlight: string | null
}

export type CameraView = 'front' | 'top' | 'reset'

export type LabBenchOptions = {
  reducedMotion: boolean
  hubModels: Record<string, HubModel>
  /** The lab roles of each hub object on the shelf: a container gets an inside, a surface a top. */
  roles: Record<string, LabRole[]>
}

type Entry = { key: string; hubDevice: string; obj: LabObject; ring: THREE.Mesh; base: THREE.Vector3 }

type Pose = { target: THREE.Vector3; dist: number; yaw: number; pitch: number }

const TABLE = { w: 1000, d: 560, h: 40 }
const SPOT_RADIUS = 80
const PICK_RADIUS = 130

export class LabBench {
  private readonly renderer: THREE.WebGLRenderer
  private scene!: THREE.Scene
  private readonly camera = new THREE.PerspectiveCamera(FOV, 4 / 3, 1, 20000)
  private palette: Palette
  private builder: ModelBuilder
  private readonly entries = new Map<string, Entry>()
  private readonly spots = new Map<LabSpot, THREE.Mesh>()
  private readonly effects = new Map<string, ReactionEffect[]>()
  private readonly flashes = new Map<string, number>()
  private readonly wobbles = new Map<string, number>()
  /** The last reaction in each container, to draw again after a theme change. */
  private readonly played = new Map<string, { effect: LabEffect; strength: 'weak' | 'full'; tint: string | null }>()
  private viewName: CameraView | 'look' = 'reset'
  private table!: THREE.Group
  private view: BenchView = { placed: [], containers: [], glow: [], highlight: null }
  private pose: Pose
  private tween: { from: Pose; to: Pose; start: number } | null = null
  private snapper: THREE.WebGLRenderer | null = null
  private frame = 0
  private readonly cleanups: (() => void)[] = []
  private readonly container: HTMLElement
  private readonly options: LabBenchOptions

  constructor(container: HTMLElement, options: LabBenchOptions) {
    this.container = container
    this.options = options
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const canvas = this.renderer.domElement
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'lab-bench__canvas'
    container.prepend(canvas)
    this.palette = readPalette()
    this.builder = new ModelBuilder(this.palette)
    this.pose = this.defaultPose()
    this.build()
    this.listen()
    this.frame = requestAnimationFrame(this.loop)
  }

  // --- State ---

  setState(view: BenchView) {
    const before = new Map(this.view.containers.map((c) => [c.key, c]))
    this.view = view
    const keep = new Set(view.placed.map((p) => p.key))
    for (const [key, entry] of this.entries) {
      if (!keep.has(key)) {
        disposeTree(entry.obj.group)
        entry.obj.group.removeFromParent()
        this.entries.delete(key)
        this.clearEffects(key)
      }
    }
    for (const placed of view.placed) {
      let entry = this.entries.get(placed.key)
      if (!entry || entry.hubDevice !== placed.hubDevice) {
        if (entry) {
          disposeTree(entry.obj.group)
          entry.obj.group.removeFromParent()
        }
        entry = this.makeEntry(placed.key, placed.hubDevice)
      }
    }
    // Surfaces first, so what stands on them knows their place.
    const order = [...view.placed].sort((a, b) => Number('on' in a.at) - Number('on' in b.at))
    for (const placed of order) {
      const entry = this.entries.get(placed.key) as Entry
      if ('spot' in placed.at) {
        const [x, z] = LAB_SPOT_AT[placed.at.spot]
        entry.base.set(x, 0, z)
      } else {
        const surface = this.entries.get(placed.at.on)
        const top = surface?.obj.surfaceTop ?? surface?.obj.height ?? 0
        entry.base.copy(surface?.base ?? new THREE.Vector3()).setY((surface?.base.y ?? 0) + top)
      }
      entry.obj.group.position.copy(entry.base)
    }
    for (const c of view.containers) {
      const prev = before.get(c.key)
      if (prev && prev.fill > 0 && c.fill === 0) this.clearEffects(c.key)
      this.paintMix(c)
    }
    this.paint()
  }

  /** Plays a reaction in a container. `instant` shows its end state (a reload, or reduced motion). */
  react(key: string, effect: LabEffect, strength: 'weak' | 'full', tint: string | null, instant = false) {
    const entry = this.entries.get(key)
    if (!entry?.obj.inner) return
    const container = this.view.containers.find((c) => c.key === key)
    const inner = entry.obj.inner
    const level = inner.bottom + (inner.top - inner.bottom) * Math.max(0.08, container?.fill ?? 0)
    this.played.set(key, { effect, strength, tint })
    const fx = new ReactionEffect(
      entry.obj,
      {
        effect,
        strength,
        color: tint ? this.token(tint) : this.builder.color('foam'),
        foam: this.builder.color('foam'),
        level,
        floor: 0,
        swirl: ['--color-3d-lava', '--color-3d-glow', '--color-3d-base', '--color-3d-glass'].map((t) => this.token(t)),
      },
      instant ? -1e9 : performance.now(),
      this.options.reducedMotion || instant,
    )
    if (!fx.playing) {
      fx.dispose()
      return
    }
    entry.obj.group.add(fx.group)
    const list = this.effects.get(key) ?? []
    // A reaction that has played stays as its end state; a new one replaces the old.
    for (const old of list) old.dispose()
    this.effects.set(key, [fx])
  }

  clearEffects(key: string) {
    for (const fx of this.effects.get(key) ?? []) fx.dispose()
    this.effects.delete(key)
    this.played.delete(key)
  }

  /** Flashes items or spots red for a second (a warning). Steady with reduced motion. */
  flash(keys: string[]) {
    const until = performance.now() + 1000
    for (const key of keys) this.flashes.set(key, until)
    this.paint()
  }

  /** A short stirring wobble. */
  stir(key: string) {
    if (this.options.reducedMotion) return
    this.wobbles.set(key, performance.now())
  }

  // --- Picking and screen positions ---

  /** The placed item under a point (its key), else the nearest table spot, else null. */
  pick(clientX: number, clientY: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect()
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(ndc, this.camera)
    let best: { key: string; distance: number } | null = null
    for (const entry of this.entries.values()) {
      const hit = ray.intersectObject(entry.obj.group, true).find((h) => h.object.type === 'Mesh')
      // Containers win over the surface they stand on.
      const distance = hit ? hit.distance - (entry.obj.inner ? 1000 : 0) : Infinity
      if (hit && (!best || distance < best.distance)) best = { key: entry.key, distance }
    }
    if (best) return best.key
    const point = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3())
    if (!point) return null
    let nearest: { spot: LabSpot; d: number } | null = null
    for (const spot of Object.keys(LAB_SPOT_AT) as LabSpot[]) {
      const [x, z] = LAB_SPOT_AT[spot]
      const d = Math.hypot(point.x - x, point.z - z)
      if (d < PICK_RADIUS && (!nearest || d < nearest.d)) nearest = { spot, d }
    }
    return nearest?.spot ?? null
  }

  /** Where a key (item or spot) is on screen, relative to the bench element. */
  screenOf(key: string): { x: number; y: number } | null {
    const entry = this.entries.get(key)
    const at = entry
      ? entry.base.clone().setY(entry.base.y + entry.obj.height + 10)
      : key in LAB_SPOT_AT
        ? new THREE.Vector3(LAB_SPOT_AT[key as LabSpot][0], 0, LAB_SPOT_AT[key as LabSpot][1])
        : null
    if (!at) return null
    const p = at.project(this.camera)
    const rect = this.renderer.domElement.getBoundingClientRect()
    return { x: ((p.x + 1) / 2) * rect.width, y: ((1 - p.y) / 2) * rect.height }
  }

  /** The point just under an item on screen (the lowest corner of its box), relative to the bench element. */
  screenBelow(key: string): { x: number; y: number } | null {
    const entry = this.entries.get(key)
    if (!entry) return null
    const box = new THREE.Box3().setFromObject(entry.obj.group)
    const rect = this.renderer.domElement.getBoundingClientRect()
    let bottom = -Infinity
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const p = new THREE.Vector3(x, y, z).project(this.camera)
          bottom = Math.max(bottom, ((1 - p.y) / 2) * rect.height)
        }
    const center = box.getCenter(new THREE.Vector3()).project(this.camera)
    return { x: ((center.x + 1) / 2) * rect.width, y: bottom }
  }

  // --- Camera ---

  setView(view: CameraView, instant = false) {
    this.viewName = view
    const fit = this.defaultPose()
    this.flyTo(instant, view === 'front' ? { ...fit, pitch: 0.16 } : view === 'top' ? { ...fit, pitch: 1.47, yaw: 0.0001 } : fit)
  }

  /** Flies the camera to an item ("Look closer"). Returns false if it isn't on the bench. */
  lookAt(key: string): boolean {
    const entry = this.entries.get(key)
    if (!entry) return false
    this.viewName = 'look'
    this.flyTo(false, {
      target: entry.base.clone().setY(entry.base.y + entry.obj.height / 2),
      dist: Math.max(420, entry.obj.height * 4),
      yaw: 0.25,
      pitch: 0.3,
    })
    return true
  }

  /** A picture of one hub object, for the shelf. */
  snapshot(hubDevice: string, width: number, height: number): string | null {
    if (!this.snapper) {
      this.snapper = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      this.snapper.setPixelRatio(1)
    }
    this.snapper.setSize(width, height)
    const scene = makeScene(this.palette)
    const camera = new THREE.PerspectiveCamera(FOV, width / height, 1, 20000)
    const obj = buildLabItem(this.builder, hubDevice, this.options.hubModels)
    scene.add(obj.group)
    const box = new THREE.Box3().setFromObject(obj.group)
    const center = box.getCenter(new THREE.Vector3())
    const radius = box.getSize(new THREE.Vector3()).length() / 2
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.02
    camera.position.set(center.x + dist * Math.sin(0.6) * Math.cos(0.32), center.y + dist * Math.sin(0.32), center.z + dist * Math.cos(0.6) * Math.cos(0.32))
    camera.lookAt(center)
    this.snapper.render(scene, camera)
    disposeTree(obj.group)
    return this.snapper.domElement.toDataURL('image/png')
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.cleanups.forEach((fn) => fn())
    for (const key of [...this.effects.keys()]) this.clearEffects(key)
    disposeTree(this.scene)
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.snapper?.dispose()
  }

  // --- Inside ---

  private token(name: string) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    return new THREE.Color(value || this.palette.foam)
  }

  private defaultPose(): Pose {
    const rect = this.container.getBoundingClientRect()
    const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.6
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const dist = Math.max(TABLE.w / 2 / (half * aspect), TABLE.d / 2 / half) * 1.08
    return { target: new THREE.Vector3(0, 40, -10), dist, yaw: 0, pitch: 0.62 }
  }

  private flyTo(instant: boolean, to: Pose) {
    if (instant || this.options.reducedMotion) {
      this.pose = to
      this.tween = null
      return
    }
    this.tween = { from: { ...this.pose, target: this.pose.target.clone() }, to, start: performance.now() }
  }

  private build() {
    this.scene = makeScene(this.palette)
    this.builder = new ModelBuilder(this.palette)
    this.table = new THREE.Group()
    const top = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w, TABLE.h, TABLE.d), this.builder.mat('wood'))
    top.position.y = -TABLE.h / 2
    this.builder.outline(top)
    this.table.add(top)
    this.builder.floorShadow(this.table, -TABLE.h - 2, TABLE.w * 0.62, TABLE.d * 0.7)
    this.spots.clear()
    for (const spot of Object.keys(LAB_SPOT_AT) as LabSpot[]) {
      const [x, z] = LAB_SPOT_AT[spot]
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(SPOT_RADIUS, 40),
        new THREE.MeshBasicMaterial({ color: this.builder.color('line-strong'), transparent: true, opacity: 0.18, depthWrite: false }),
      )
      disc.rotation.x = -Math.PI / 2
      disc.position.set(x, 0.6, z)
      this.table.add(disc)
      this.spots.set(spot, disc)
    }
    this.scene.add(this.table)
    const models = [...this.entries.values()].map((e) => [e.key, e.hubDevice] as const)
    this.entries.clear()
    for (const [key, hubDevice] of models) this.makeEntry(key, hubDevice)
  }

  private makeEntry(key: string, hubDevice: string): Entry {
    const obj = buildLabItem(this.builder, hubDevice, this.options.hubModels, this.options.roles[hubDevice])
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(obj.radius + 6, 3.5, 8, 48),
      new THREE.MeshBasicMaterial({ color: this.builder.color('error') }),
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = 3
    ring.visible = false
    obj.group.add(ring)
    this.scene.add(obj.group)
    const entry: Entry = { key, hubDevice, obj, ring, base: new THREE.Vector3() }
    this.entries.set(key, entry)
    return entry
  }

  private paintMix(c: BenchContainer) {
    const inner = this.entries.get(c.key)?.obj.inner
    if (!inner) return
    const fill = Math.min(1, Math.max(0, c.fill))
    inner.liquid.visible = fill > 0
    const height = Math.max(2, (inner.top - inner.bottom) * fill)
    inner.liquid.scale.y = height
    inner.liquid.position.y = inner.bottom + height / 2
    const material = inner.liquid.material as THREE.MeshLambertMaterial
    const base = this.builder.color(c.powder ? 'powder' : 'liquid')
    material.color.copy(c.tint ? base.lerp(this.token(c.tint), 0.75) : base)
    material.opacity = c.powder ? 1 : 0.88
    const glass = inner.glass.material as THREE.MeshLambertMaterial
    glass.color.copy(this.builder.color(c.wrong ? 'error' : 'glass'))
    glass.opacity = c.wrong ? 0.4 : 0.28
  }

  private paint(now = performance.now()) {
    const wrong = new Set(this.view.containers.filter((c) => c.wrong).map((c) => c.key))
    const glow = new Set(this.view.glow)
    const flashOn = (key: string) => {
      const until = this.flashes.get(key)
      if (!until) return false
      if (now > until) {
        this.flashes.delete(key)
        return false
      }
      return this.options.reducedMotion || Math.floor((until - now) / 160) % 2 === 0
    }
    for (const entry of this.entries.values()) {
      const red = wrong.has(entry.key) || flashOn(entry.key)
      const lit = glow.has(entry.key) || this.view.highlight === entry.key
      entry.ring.visible = red || lit
      ;(entry.ring.material as THREE.MeshBasicMaterial).color.copy(this.builder.color(red ? 'error' : 'glow'))
    }
    const occupied = new Set(this.view.placed.flatMap((p) => ('spot' in p.at ? [p.at.spot] : [])))
    for (const [spot, disc] of this.spots) {
      const material = disc.material as THREE.MeshBasicMaterial
      const red = flashOn(spot)
      const lit = glow.has(spot) || this.view.highlight === spot
      disc.visible = red || lit || !occupied.has(spot)
      material.color.copy(this.builder.color(red ? 'error' : lit ? 'glow' : 'line-strong'))
      material.opacity = red || lit ? 0.55 : 0.18
    }
  }

  private listen() {
    const resize = () => {
      const { width, height } = this.container.getBoundingClientRect()
      if (width === 0 || height === 0) return
      this.renderer.setSize(width, height, false)
      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
      if (this.viewName !== 'look') this.setView(this.viewName, true)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(this.container)
    resize()
    this.cleanups.push(() => resizeObserver.disconnect())

    const retheme = () => {
      this.palette = readPalette()
      const played = [...this.played]
      for (const key of [...this.effects.keys()]) this.clearEffects(key)
      disposeTree(this.scene)
      this.build()
      this.setState(this.view)
      for (const [key, r] of played) this.react(key, r.effect, r.strength, r.tint, true)
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', retheme)
    const themeObserver = new MutationObserver(retheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    this.cleanups.push(() => {
      media.removeEventListener('change', retheme)
      themeObserver.disconnect()
    })
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop)
    if (document.hidden) return
    if (this.tween) {
      const k = Math.min(1, (now - this.tween.start) / 600)
      const e = easeInOut(k)
      const { from, to } = this.tween
      this.pose = {
        target: from.target.clone().lerp(to.target, e),
        dist: from.dist + (to.dist - from.dist) * e,
        yaw: from.yaw + (to.yaw - from.yaw) * e,
        pitch: from.pitch + (to.pitch - from.pitch) * e,
      }
      if (k >= 1) this.tween = null
    }
    const { target, dist, yaw, pitch } = this.pose
    this.camera.position.set(
      target.x + dist * Math.sin(yaw) * Math.cos(pitch),
      target.y + dist * Math.sin(pitch),
      target.z + dist * Math.cos(yaw) * Math.cos(pitch),
    )
    this.camera.lookAt(target)
    for (const [key, list] of this.effects) {
      const alive = list.filter((fx) => {
        if (fx.update(now)) return true
        fx.dispose()
        return false
      })
      if (alive.length) this.effects.set(key, alive)
      else this.effects.delete(key)
    }
    for (const [key, start] of this.wobbles) {
      const group = this.entries.get(key)?.obj.group
      const k = (now - start) / 800
      if (!group || k >= 1) {
        group?.rotation.set(0, 0, 0)
        this.wobbles.delete(key)
      } else group.rotation.set(Math.sin(k * Math.PI * 6) * 0.05 * (1 - k), 0, Math.cos(k * Math.PI * 6) * 0.05 * (1 - k))
    }
    if (this.flashes.size) this.paint(now)
    this.renderer.render(this.scene, this.camera)
  }
}
