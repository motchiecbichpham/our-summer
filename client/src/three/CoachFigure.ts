import * as THREE from 'three'
import { buildRobotAntennas, buildRobotArm, buildRobotBody, buildRobotHead, ROBOT_JOINTS } from './kits/butterBot'
import { disposeTree, ModelBuilder, readPalette, type Palette } from './parts'

export type CoachFigureState = 'idle' | 'watching' | 'thinking' | 'point' | 'nod' | 'ask' | 'warn' | 'cheer' | 'talk'

export type CoachFigureOptions = { reducedMotion: boolean }

type ScreenPoint = { x: number; y: number }

const FRAME_MS = 1000 / 30
const TARGET = new THREE.Vector3(0, -40, 0)

const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v))
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)

type Stop = { until: number; x: number; act: 'look' | 'ponder' | 'drive' }

const WANDER: Stop[] = [
  { until: 3, x: 0, act: 'look' },
  { until: 5.5, x: -45, act: 'drive' },
  { until: 10, x: -45, act: 'ponder' },
  { until: 13, x: 40, act: 'drive' },
  { until: 15, x: 40, act: 'look' },
  { until: 17.5, x: 0, act: 'drive' },
  { until: 22, x: 0, act: 'ponder' },
]
const WANDER_LOOP = 22

function wanderAt(e: number) {
  const p = e % WANDER_LOOP
  let start = 0
  let from = 0
  for (const stop of WANDER) {
    if (p < stop.until) {
      const k = (p - start) / (stop.until - start)
      if (stop.act !== 'drive') return { x: stop.x, turn: 0, act: stop.act, k, moving: false }
      const m = easeInOut(k)
      return { x: from + (stop.x - from) * m, turn: Math.sign(stop.x - from) * 0.6 * Math.sin(Math.PI * k), act: stop.act, k, moving: true }
    }
    start = stop.until
    from = stop.x
  }
  return { x: 0, turn: 0, act: 'look' as const, k: 0, moving: false }
}

type Pose = {
  yaw: number
  pitch: number
  roll: number
  lean: number
  armL: number
  armR: number
  armLy: number
  armRy: number
  armLx: number
  armRx: number
  lookX: number
  lookY: number
  light: number
  eyeY: number
  x: number
  turn: number
}

const restPose = (): Pose => ({
  yaw: 0,
  pitch: 0,
  roll: 0,
  lean: 0,
  armL: -0.08,
  armR: 0.08,
  armLy: 0,
  armRy: 0,
  armLx: 0,
  armRx: 0,
  lookX: 0,
  lookY: 0,
  light: 0,
  eyeY: 1,
  x: 0,
  turn: 0,
})

function pivot(parent: THREE.Object3D, x: number, y: number, z = 0) {
  const joint = new THREE.Group()
  joint.position.set(x, y, z)
  parent.add(joint)
  const inner = new THREE.Group()
  inner.position.set(-x, -y, -z)
  joint.add(inner)
  return { joint, inner }
}

export class CoachFigure {
  private readonly container: HTMLElement
  private readonly options: CoachFigureOptions
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(28, 1, 1, 10000)
  private palette: Palette
  private readonly hemi: THREE.HemisphereLight
  private readonly root = new THREE.Group()
  private readonly ground = new THREE.Group()
  private head = new THREE.Group()
  private antennas = new THREE.Group()
  private arms: THREE.Group[] = []
  private eye = new THREE.Group()
  private pupil = new THREE.Group()
  private happy: THREE.Object3D[] = []
  private open: THREE.Object3D[] = []
  private ringMat = new THREE.MeshLambertMaterial()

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

    this.hemi = new THREE.HemisphereLight('white', new THREE.Color(this.palette.muted), 0.85 * Math.PI)
    this.scene.add(this.hemi)
    const sun = new THREE.DirectionalLight('white', 0.45 * Math.PI)
    sun.position.set(300, 700, 600)
    this.scene.add(sun)
    const rim = new THREE.DirectionalLight('white', 0.18 * Math.PI)
    rim.position.set(-500, 100, -600)
    this.scene.add(rim)
    this.scene.add(this.root, this.ground)

    this.build()

    const yaw = 0.4
    const pitch = 0.12
    const dist = 1150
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

  setState(state: CoachFigureState) {
    if (state === this.state) return
    this.state = state
    this.stateStart = performance.now()
    this.wake()
  }

  lookAt(point: ScreenPoint | null) {
    this.look = point
    if (this.state === 'watching') this.wake()
  }

  pointAt(point: ScreenPoint | null) {
    this.target = point
    this.wake()
  }

  setAwake(awake: boolean) {
    this.awake = awake
    if (awake) this.wake()
    else cancelAnimationFrame(this.frame)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    for (const c of this.cleanups) c()
    this.clear()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  private clear() {
    for (const g of [this.root, this.ground]) {
      disposeTree(g)
      g.clear()
    }
  }

  private build() {
    this.clear()
    const b = new ModelBuilder(this.palette)
    buildRobotBody(b, this.root)

    const neck = pivot(this.root, 0, -ROBOT_JOINTS.neck)
    this.head = neck.joint
    const face = buildRobotHead(b, neck.inner)

    const { x: ex, y: ey, z: ez } = ROBOT_JOINTS.eye
    const center = new THREE.Vector3(ex, -ey, ez)
    this.eye = new THREE.Group()
    this.eye.position.copy(center)
    neck.inner.add(this.eye)
    this.pupil = new THREE.Group()
    this.eye.add(this.pupil)
    const move = (obj: THREE.Object3D, to: THREE.Group) => {
      obj.position.sub(center)
      to.add(obj)
    }
    move(face.lens, this.eye)
    for (const p of face.pupil) move(p, this.pupil)
    const happy = new THREE.Mesh(new THREE.TorusGeometry(22, 5, 12, 32, Math.PI), b.mat('lens'))
    happy.position.set(0, -8, 10)
    b.outline(happy, 40)
    this.eye.add(happy)
    this.happy = [happy]
    this.open = [face.lens, this.pupil]

    this.ringMat = new THREE.MeshLambertMaterial({ color: this.palette.muted })
    if (face.ring instanceof THREE.Mesh) face.ring.material = this.ringMat

    const ant = pivot(neck.inner, ROBOT_JOINTS.antenna.x, -ROBOT_JOINTS.antenna.y)
    this.antennas = ant.joint
    buildRobotAntennas(b, ant.inner)

    this.arms = [-1, 1].map((s) => {
      const arm = pivot(neck.inner, s * ROBOT_JOINTS.shoulder.x, -ROBOT_JOINTS.shoulder.y)
      buildRobotArm(b, arm.inner, s)
      return arm.joint
    })

    b.floorShadow(this.ground, -262, 230, 160)
  }

  private retheme() {
    this.palette = readPalette()
    this.hemi.groundColor.set(this.palette.muted)
    this.build()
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

  private wake() {
    if (!this.awake) return
    cancelAnimationFrame(this.frame)
    if (this.options.reducedMotion || document.hidden) {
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
    let lightError = false
    let hop = 0
    let spin = 0
    let shake = 0
    let nod = 0

    const state = this.state
    tg.x = this.cur.x
    let rumble = 0
    if (state === 'idle' && !reduced) {
      const w = wanderAt(e)
      tg.x = w.x
      tg.turn = w.turn
      if (w.moving) {
        rumble = Math.abs(Math.sin(t * 22)) * 1.5
        tg.yaw = w.turn * 0.4
        tg.lookX = Math.sign(w.turn)
      } else if (w.act === 'look') {
        tg.yaw = Math.sin(w.k * Math.PI * 2) * 0.35
        tg.lookX = Math.sin(w.k * Math.PI * 2)
        tg.lookY = 0.2
      } else {
        const sway = Math.sin(t * 1.1)
        tg.armR = -0.25
        tg.armRx = -1.25 + Math.max(0, Math.sin(t * 2.4)) * 0.08
        tg.roll = -0.1 + sway * 0.05
        tg.pitch = 0.18
        tg.yaw = -0.1 + sway * 0.06
        tg.lookX = -0.5 + Math.sin(t * 0.7) * 0.4
        tg.lookY = 1
        tg.eyeY = 0.85
        tg.light = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 3))
      }
    } else if (state === 'watching' && this.look) {
      const { yaw, pitch } = this.turnToward(this.look)
      tg.yaw = yaw
      tg.pitch = pitch
      tg.lookX = yaw / 0.61
      tg.lookY = pitch / 0.45
    } else if (state === 'thinking' || state === 'ask') {
      const mull = state === 'thinking' && !reduced
      tg.yaw = 0.12 + (mull ? Math.sin(t * 0.9) * 0.12 : 0)
      tg.pitch = 0.18
      tg.roll = 0.1 + (mull ? Math.sin(t * 1.4) * 0.06 : 0)
      tg.lookX = mull ? Math.sin(t * 1.8) * 0.8 : 0.6
      tg.lookY = 1
      tg.eyeY = 0.8
      tg.light = state === 'thinking' && !reduced ? 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5)) : 0.7
      tg.armL = 0.25
      tg.armLx = -1.25 + (mull ? Math.max(0, Math.sin(t * 6)) * 0.1 : 0)
    } else if (state === 'point') {
      tg.lean = 0.05
      tg.light = 0.4
      if (this.target) {
        const { dx, dy, yaw, pitch } = this.turnToward(this.target)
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
    } else if (state === 'talk') {
      // Narrating (Pin's recap): the eye light pulses like speech and the head bobs a little.
      tg.light = reduced ? 0.5 : 0.35 + 0.35 * Math.abs(Math.sin(t * 7) * Math.sin(t * 2.3))
      tg.pitch = reduced ? 0 : Math.sin(t * 2.1) * 0.04
      tg.yaw = reduced ? 0 : Math.sin(t * 0.7) * 0.08
    } else if (state === 'nod') {
      if (!reduced && e < 0.9) nod = Math.sin((e / 0.9) * Math.PI * 2) * 0.15
      tg.light = 0.3
    } else if (state === 'warn') {
      tg.eyeY = 0.45
      lightError = e < 1
      tg.light = e < 1 ? 1 : 0
      if (!reduced && e < 0.9) shake = Math.sin(e * Math.PI * 2 * 2.3) * 0.38 * (1 - e / 0.9)
      tg.armL = 0
      tg.armR = 0
    } else if (state === 'cheer') {
      happy = true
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

    this.root.position.y = (reduced ? 0 : Math.sin((t * Math.PI * 2) / 3) * 4) + hop + rumble
    this.root.position.x = cur.x
    this.ground.position.x = cur.x
    this.root.rotation.y = spin + cur.turn
    this.root.rotation.z = cur.lean
    this.head.rotation.set(-cur.pitch + nod, cur.yaw + shake, cur.roll, 'YXZ')
    const sway = reduced ? 0 : Math.sin(t * 1.3) * 0.04
    this.arms[0]?.rotation.set(cur.armLx, cur.armLy, cur.armL + sway)
    this.arms[1]?.rotation.set(cur.armRx, cur.armRy, cur.armR - sway)
    this.antennas.rotation.z = reduced ? 0 : Math.sin(t * (state === 'cheer' ? 7 : 1.7)) * (state === 'cheer' ? 0.2 : 0.06)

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
    for (const o of this.open) o.visible = !happy
    for (const o of this.happy) o.visible = happy
    this.eye.scale.set(1, Math.max(0.08, cur.eyeY * (1 - blink)), 1)
    this.pupil.position.set(cur.lookX * 12, cur.lookY * 10, 0)

    const light = new THREE.Color(lightError ? this.palette.error : this.palette.glow)
    const level = Math.max(0, Math.min(1, cur.light))
    this.ringMat.color.set(this.palette.muted).lerp(light, level)
    this.ringMat.emissive.copy(light).multiplyScalar(level * 0.5)

    this.renderer.render(this.scene, this.camera)
  }
}
