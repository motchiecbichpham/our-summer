// Pin, the mission coach: a small round robot in its own corner canvas, built from soft shapes with an ink
// outline (design: "Pin the Coach", docs/specs/practice-coach.md). Colours come from the CSS tokens.
// The render loop runs at most 30 fps, only while awake and visible, and not at all with reduced motion
// (each change is then drawn once).
import * as THREE from 'three'
import { readPalette, type Palette, type PaletteKey } from './parts'

export type CoachFigureState = 'idle' | 'watching' | 'thinking' | 'point' | 'nod' | 'ask' | 'warn' | 'cheer'

export type CoachFigureOptions = { reducedMotion: boolean }

type ScreenPoint = { x: number; y: number }

const OUTLINE = 2.4
const FRAME_MS = 1000 / 30
const TARGET = new THREE.Vector3(0, 150, 0)

const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v))
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)

type Pose = {
  yaw: number
  pitch: number
  roll: number
  lean: number
  armL: number
  armR: number
  armLy: number
  armRy: number
  lookX: number
  lookY: number
  cheek: number
  light: number
  eyeY: number
}

const restPose = (): Pose => ({
  yaw: 0,
  pitch: 0,
  roll: 0,
  lean: 0,
  armL: -0.25,
  armR: 0.25,
  armLy: 0,
  armRy: 0,
  lookX: 0,
  lookY: 0,
  cheek: 0.15,
  light: 0.35,
  eyeY: 1,
})

export class CoachFigure {
  private readonly container: HTMLElement
  private readonly options: CoachFigureOptions
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(28, 1, 1, 10000)
  private palette: Palette
  private readonly shared = new Map<PaletteKey, THREE.MeshLambertMaterial>()
  private readonly hullMat: THREE.MeshBasicMaterial
  private readonly hemi: THREE.HemisphereLight
  private readonly root = new THREE.Group()
  private readonly head = new THREE.Group()
  private readonly tail = new THREE.Group()
  private arms: THREE.Group[] = []
  private ears: THREE.Group[] = []
  private eyes: { open: THREE.Group; happy: THREE.Mesh }[] = []
  private mouth: Record<'smile' | 'open' | 'flat' | 'o', THREE.Mesh>
  private readonly earLight: THREE.MeshLambertMaterial
  private readonly cheekMat: THREE.MeshLambertMaterial
  private readonly ink: THREE.LineBasicMaterial

  private state: CoachFigureState = 'idle'
  private stateStart = performance.now()
  private look: ScreenPoint | null = null
  private target: ScreenPoint | null = null
  private cur: Pose = restPose()
  private nextBlink = performance.now() + 3000
  private blinkStart = -1
  private last = performance.now()
  private lastFrame = 0
  private frame = 0
  private awake = true
  private readonly cleanups: (() => void)[] = []

  constructor(container: HTMLElement, options: CoachFigureOptions) {
    this.container = container
    this.options = options
    this.palette = readPalette()
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    container.prepend(this.renderer.domElement)

    this.hullMat = new THREE.MeshBasicMaterial({ color: this.palette.ink, side: THREE.BackSide })
    this.ink = new THREE.LineBasicMaterial({ color: this.palette.ink })
    this.earLight = new THREE.MeshLambertMaterial({ color: this.palette.glow })
    this.cheekMat = new THREE.MeshLambertMaterial({ color: this.palette.rust })

    // Lights: intensities × π to match the design file (three r128 lighting).
    this.hemi = new THREE.HemisphereLight('white', new THREE.Color(this.palette.muted), 0.85 * Math.PI)
    this.scene.add(this.hemi)
    const sun = new THREE.DirectionalLight('white', 0.45 * Math.PI)
    sun.position.set(300, 700, 600)
    this.scene.add(sun)
    const rim = new THREE.DirectionalLight('white', 0.18 * Math.PI)
    rim.position.set(-500, 100, -600)
    this.scene.add(rim)
    this.scene.add(this.root)

    this.mouth = this.build()

    // Front-right, so Pin seems to turn toward the board on its left.
    const yaw = 0.4
    const pitch = 0.12
    const dist = 880
    this.camera.position.set(
      TARGET.x + dist * Math.sin(yaw) * Math.cos(pitch),
      TARGET.y + dist * Math.sin(pitch),
      TARGET.z + dist * Math.cos(yaw) * Math.cos(pitch),
    )
    this.camera.lookAt(TARGET)

    this.resize()
    const observer = new ResizeObserver(() => this.resize())
    observer.observe(container)
    this.cleanups.push(() => observer.disconnect())

    const retheme = () => this.retheme()
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', retheme)
    const themeObserver = new MutationObserver(retheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const onVisible = () => this.wake()
    document.addEventListener('visibilitychange', onVisible)
    this.cleanups.push(() => {
      media.removeEventListener('change', retheme)
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
    })

    this.draw(performance.now())
    this.wake()
  }

  // ---------- Public ----------

  setState(state: CoachFigureState) {
    if (state === this.state) return
    this.state = state
    this.stateStart = performance.now()
    this.wake()
  }

  /** Where to look while watching (the pointer), in client coordinates. Null looks ahead. */
  lookAt(point: ScreenPoint | null) {
    this.look = point
    if (this.state === 'watching') this.wake()
  }

  /** What to point at with the left arm, in client coordinates. */
  pointAt(point: ScreenPoint | null) {
    this.target = point
    this.wake()
  }

  /** Asleep: no rendering at all (coach hidden, or a dialog covers it). */
  setAwake(awake: boolean) {
    this.awake = awake
    if (awake) this.wake()
    else cancelAnimationFrame(this.frame)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    for (const c of this.cleanups) c()
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose()
    })
    for (const m of this.shared.values()) m.dispose()
    this.hullMat.dispose()
    this.ink.dispose()
    this.earLight.dispose()
    this.cheekMat.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  // ---------- Model (about fifteen soft shapes, no model file) ----------

  private mat(key: PaletteKey) {
    let m = this.shared.get(key)
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: this.palette[key] })
      this.shared.set(key, m)
    }
    return m
  }

  /** A soft ink outline: the same shape, a little bigger, drawn inside out. */
  private hull(mesh: THREE.Mesh, r: number) {
    const h = new THREE.Mesh(mesh.geometry, this.hullMat)
    h.scale.setScalar(1 + OUTLINE / r)
    mesh.add(h)
  }

  private blob(
    parent: THREE.Object3D,
    [x, y, z]: [number, number, number],
    r: number,
    material: THREE.Material,
    scale: [number, number, number] = [1, 1, 1],
  ) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), material)
    mesh.position.set(x, y, z)
    mesh.scale.set(...scale)
    this.hull(mesh, r)
    parent.add(mesh)
    return mesh
  }

  private arc(parent: THREE.Object3D, [x, y, z]: [number, number, number], r: number, tube: number, material: THREE.Material, rotZ: number) {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 32, Math.PI), material)
    mesh.position.set(x, y, z)
    mesh.rotation.z = rotZ
    parent.add(mesh)
    return mesh
  }

  private build() {
    const root = this.root
    // Feet
    for (const s of [-1, 1]) this.blob(root, [s * 30, 12, 10], 22, this.mat('raised'), [1.15, 0.55, 1.35])
    // Body: round and blue, with a cream belly and a half-moon pocket
    this.blob(root, [0, 70, 0], 62, this.mat('coach-2'), [1, 0.9, 0.9])
    this.blob(root, [0, 64, 30], 44, this.mat('raised'), [1, 0.92, 0.6])
    const pocketGeo = new THREE.CylinderGeometry(20, 20, 3, 32, 1, false, -Math.PI / 2, Math.PI)
    pocketGeo.rotateX(Math.PI / 2)
    const pocket = new THREE.Mesh(pocketGeo, this.mat('raised'))
    pocket.position.set(0, 60, 56.5)
    pocket.add(new THREE.LineSegments(new THREE.EdgesGeometry(pocketGeo, 40), this.ink))
    root.add(pocket)
    // Arms: two small round nubs, pivoting at the shoulder
    this.arms = [-1, 1].map((s) => {
      const g = new THREE.Group()
      g.position.set(s * 54, 92, 0)
      root.add(g)
      this.blob(g, [0, -16, 0], 15, this.mat('coach-2'), [0.85, 1.25, 0.85])
      this.blob(g, [0, -32, 0], 11, this.mat('raised'))
      return g
    })
    // Tail: a soft lightning bolt
    this.tail.position.set(0, 56, -50)
    root.add(this.tail)
    const pts: [number, number][] = [[0, 0], [16, 0], [22, 24], [36, 21], [52, 72], [28, 38], [15, 41]]
    const shape = new THREE.Shape()
    pts.forEach(([u, v], i) => (i ? shape.lineTo(u, v) : shape.moveTo(u, v)))
    const boltGeo = new THREE.ExtrudeGeometry(shape, { depth: 8, bevelEnabled: true, bevelSize: 2.5, bevelThickness: 2.5, bevelSegments: 3 })
    boltGeo.center()
    boltGeo.rotateY(Math.PI / 2)
    const bolt = new THREE.Mesh(boltGeo, this.mat('coach'))
    bolt.position.set(0, 30, -22)
    this.hull(bolt, 30)
    this.tail.add(bolt)

    // Head: one big yellow ball with a cream face
    const head = this.head
    head.position.set(0, 124, 0)
    root.add(head)
    this.blob(head, [0, 56, 0], 74, this.mat('coach'), [1.12, 0.95, 1])
    this.blob(head, [0, 46, 44], 56, this.mat('raised'), [1.18, 0.86, 0.5])
    // Eyes: big, dark, shiny
    const lens = this.mat('lens')
    this.eyes = [-1, 1].map((s) => {
      const g = new THREE.Group()
      g.position.set(s * 22, 58, 70)
      head.add(g)
      const open = new THREE.Group()
      g.add(open)
      this.blob(open, [0, 0, 0], 10, lens, [0.85, 1.3, 0.55])
      const shine = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), this.mat('raised'))
      shine.position.set(-3, 5, 5)
      open.add(shine)
      const happy = this.arc(g, [0, -3, 4], 8, 2.6, lens, 0)
      happy.visible = false
      return { open, happy }
    })
    // Cheeks: warm, they glow when Pin cheers
    for (const s of [-1, 1]) this.blob(head, [s * 46, 36, 62], 10, this.cheekMat, [1, 0.75, 0.4])
    // Mouth: four simple shapes, one shown at a time
    const smile = this.arc(head, [0, 38, 73], 7, 2, lens, Math.PI)
    const open = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lens)
    open.scale.set(1.1, 1.2, 0.5)
    open.position.set(0, 38, 72)
    head.add(open)
    const flatGeo = new THREE.CylinderGeometry(1.8, 1.8, 12, 12)
    flatGeo.rotateZ(Math.PI / 2)
    const flat = new THREE.Mesh(flatGeo, lens)
    flat.position.set(0, 35, 73.5)
    head.add(flat)
    const o = new THREE.Mesh(new THREE.TorusGeometry(3.6, 1.6, 10, 24), lens)
    o.position.set(0, 35, 73.5)
    head.add(o)
    // Ears: tall soft cones with dark tips, each holding an antenna light
    const profile = (a: number, b: number) => {
      const p: THREE.Vector2[] = []
      for (let i = 0; i <= 16; i++) {
        const y = a + (b - a) * (i / 16)
        // max(0, y): the ear starts a little below its pivot, and a negative base has no 1.7 power.
        p.push(new THREE.Vector2(Math.max(0.01, 19 * (1 - Math.pow(Math.max(0, y) / 92, 1.7))), y))
      }
      return p
    }
    this.ears = [-1, 1].map((s) => {
      const g = new THREE.Group()
      g.position.set(s * 42, 112, 0)
      g.rotation.z = -s * 0.35
      head.add(g)
      const ear = new THREE.Mesh(new THREE.LatheGeometry(profile(-8, 64), 32), this.mat('coach'))
      ear.scale.z = 0.55
      this.hull(ear, 19)
      g.add(ear)
      const tip = new THREE.Mesh(new THREE.LatheGeometry(profile(64, 92), 32), this.mat('tread'))
      tip.scale.z = 0.55
      this.hull(tip, 10)
      g.add(tip)
      const light = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 12), this.earLight)
      light.position.y = 94
      g.add(light)
      return g
    })
    return { smile, open, flat, o }
  }

  private retheme() {
    this.palette = readPalette()
    for (const [key, m] of this.shared) m.color.set(this.palette[key])
    this.hullMat.color.set(this.palette.ink)
    this.ink.color.set(this.palette.ink)
    this.cheekMat.color.set(this.palette.rust)
    this.hemi.groundColor.set(this.palette.muted)
    this.draw(performance.now())
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.container
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.draw(performance.now())
  }

  // ---------- Animation ----------

  private wake() {
    if (!this.awake) return
    cancelAnimationFrame(this.frame)
    if (this.options.reducedMotion || document.hidden) {
      // No motion: draw the new pose once, fully reached.
      this.draw(performance.now())
      return
    }
    this.frame = requestAnimationFrame(this.loop)
  }

  private loop = (now: number) => {
    if (!this.awake || document.hidden) return
    this.frame = requestAnimationFrame(this.loop)
    if (now - this.lastFrame < FRAME_MS) return
    this.lastFrame = now
    this.draw(now)
  }

  /** Head turn toward a point on screen, from the canvas centre. */
  private turnToward(point: ScreenPoint) {
    const rect = this.container.getBoundingClientRect()
    const dx = point.x - (rect.left + rect.width / 2)
    const dy = point.y - (rect.top + rect.height / 2)
    return { dx, dy, yaw: clamp(dx / 320, 0.61), pitch: clamp(-dy / 320, 0.45) }
  }

  private draw(now: number) {
    const reduced = this.options.reducedMotion
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    const t = now / 1000
    const e = (now - this.stateStart) / 1000
    const k = reduced ? 1 : 1 - Math.exp(-dt * 9)
    const tg = restPose()
    tg.yaw = reduced ? 0 : Math.sin(t * 0.5) * 0.08
    let happy = false
    let mouth: keyof typeof this.mouth = 'smile'
    let lightError = false
    let hop = 0
    let spin = 0
    let shake = 0
    let nod = 0

    const state = this.state
    if (state === 'watching' && this.look) {
      const { yaw, pitch } = this.turnToward(this.look)
      tg.yaw = yaw
      tg.pitch = pitch
      tg.lookX = yaw / 0.61
      tg.lookY = pitch / 0.45
    } else if (state === 'thinking' || state === 'ask') {
      tg.yaw = 0.12
      tg.pitch = 0.22
      tg.roll = 0.12
      tg.lookX = 0.6
      tg.lookY = 1
      tg.eyeY = 0.8
      mouth = 'o'
      tg.light = state === 'thinking' && !reduced ? 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5)) : 0.8
      tg.armL = -0.9
      tg.armLy = 0.9
    } else if (state === 'point') {
      tg.lean = 0.07
      mouth = 'open'
      if (this.target) {
        const { dx, dy, yaw, pitch } = this.turnToward(this.target)
        // The left arm hangs down; turning it by atan2(dx, dy) aims it at the point.
        tg.armL = Math.atan2(dx, dy)
        tg.armLy = 0.4
        tg.yaw = yaw
        tg.pitch = pitch
        tg.lookX = Math.sign(dx)
        tg.lookY = clamp(-dy / 200, 1)
      } else {
        tg.armL = -1.55
        tg.yaw = -0.42
        tg.lookX = -1
      }
    } else if (state === 'nod') {
      if (!reduced && e < 0.9) nod = Math.sin((e / 0.9) * Math.PI * 2) * 0.18
      tg.cheek = 0.5
    } else if (state === 'warn') {
      tg.eyeY = 0.45
      mouth = 'flat'
      lightError = e < 1
      tg.light = e < 1 ? 1 : 0.35
      tg.cheek = 0
      if (!reduced && e < 0.9) shake = Math.sin(e * Math.PI * 2 * 2.3) * 0.38 * (1 - e / 0.9)
      tg.armL = -0.1
      tg.armR = 0.1
    } else if (state === 'cheer') {
      happy = true
      mouth = 'open'
      tg.cheek = 1
      tg.light = 1
      tg.armL = -2.6
      tg.armR = 2.6
      tg.pitch = 0.1
      if (!reduced && e < 0.6) {
        hop = Math.sin((Math.PI * e) / 0.6) * 30
        spin = easeInOut(e / 0.6) * Math.PI * 2
      }
    }
    for (const key of Object.keys(tg) as (keyof Pose)[]) this.cur[key] += (tg[key] - this.cur[key]) * k
    const cur = this.cur

    this.root.position.y = (reduced ? 0 : Math.sin((t * Math.PI * 2) / 3) * 4) + hop
    this.root.rotation.y = spin
    this.root.rotation.z = cur.lean
    this.head.rotation.set(-cur.pitch + nod, cur.yaw + shake, cur.roll, 'YXZ')
    const sway = reduced ? 0 : Math.sin(t * 1.3) * 0.04
    this.arms[0]?.rotation.set(0, cur.armLy, cur.armL + sway)
    this.arms[1]?.rotation.set(0, cur.armRy, cur.armR - sway)
    if (this.ears[0]) this.ears[0].rotation.z = 0.35 + (reduced ? 0 : Math.sin(t * 1.7) * 0.05)
    if (this.ears[1]) this.ears[1].rotation.z = -0.35 - (reduced ? 0 : Math.sin(t * 1.7 + 1) * 0.05)
    this.tail.rotation.y = reduced ? 0 : Math.sin(t * (state === 'cheer' ? 7 : 2.2)) * (state === 'cheer' ? 0.35 : 0.16)

    let blink = 0
    if (!reduced && !happy && state !== 'warn') {
      if (this.blinkStart < 0 && now > this.nextBlink) this.blinkStart = now
      if (this.blinkStart >= 0) {
        const b = (now - this.blinkStart) / 160
        blink = b < 1 ? Math.sin(b * Math.PI) : 0
        if (b >= 1) {
          this.blinkStart = -1
          this.nextBlink = now + 4000 + Math.random() * 3000
        }
      }
    }
    for (const eye of this.eyes) {
      eye.open.visible = !happy
      eye.happy.visible = happy
      eye.open.scale.set(1, Math.max(0.08, cur.eyeY * (1 - blink)), 1)
      eye.open.position.set(cur.lookX * 5, cur.lookY * 4, 0)
    }
    for (const [name, mesh] of Object.entries(this.mouth)) mesh.visible = name === mouth

    const light = new THREE.Color(lightError ? this.palette.error : this.palette.glow)
    this.earLight.color.copy(light)
    this.earLight.emissive.copy(light).multiplyScalar(cur.light * 0.8)
    this.cheekMat.emissive.set(this.palette.rust).multiplyScalar(cur.cheek * 0.35)

    this.renderer.render(this.scene, this.camera)
  }
}
