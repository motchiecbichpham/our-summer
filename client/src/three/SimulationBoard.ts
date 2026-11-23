import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { FOV, SIDE_ANGLES, aim, angleOf, easeInOut, frameOf, makeScene } from './KitViewer'
import { type Angle, type AnchorKind, type Side } from './kitSlugs'
import { ModelBuilder, disposeTree, readPalette, type Palette } from './parts'
import { Rope, cableLength, snapAngle, tightPull, type Vec3 } from './cable'
import { Sounds, type SoundName } from './sounds'
import { type KitAnchor, type KitDefinition } from './types'

export type BoardPart = { key: string; device: string; parent: { key: string; anchor: string } | null; wrong: boolean }
export type BoardLink = { key: string; kind: 'cable' | 'wire' | 'plug'; from: string; to: string; wrong: boolean }

export type BoardState = {
  parts: BoardPart[]
  links: BoardLink[]
  wrongAnchors: string[]
  onAnchors: string[]
  linkable: string[]
  holdable: string[]
}

export type ScreenPoint = { x: number; y: number }

/** What the page did with a drop or a put-down, so the board knows how to animate it. */
export type DropResult = 'applied' | 'refused' | 'warning' | 'ignored'

export type BoardCallbacks = {
  onPartClick: (partKey: string, at: ScreenPoint) => void
  onAnchorClick: (anchorKey: string, at: ScreenPoint) => void
  onPartDrop: (partKey: string, anchorKey: string) => DropResult | void
  onLink: (fromKey: string, toKey: string) => void
  onHold: (anchorKey: string) => void
  onHoldProgress: (anchorKey: string | null, progress: number, at: ScreenPoint | null) => void
  onHover: (key: string | null, at: ScreenPoint | null) => void
  targetsForPart: (partKey: string) => { key: string; free: boolean }[]
  targetsForLink: (anchorKey: string) => { key: string; free: boolean }[]
  onLinking: (anchorKey: string | null) => void
  onAim?: (held: string | null, target: string | null) => void
  onFocus?: (partKey: string | null) => void
  onAngle?: (angle: Angle) => void
  onSpin?: (on: boolean) => void
  /** A part let go away from any spot: on the mat, or over the tray. */
  onPutDown?: (partKey: string, overTray: boolean) => DropResult | void
  onPulling?: (partKey: string | null) => void
  /** The part picked up (or selected) changed or moved on screen. */
  onHeld?: (partKey: string | null, at: ScreenPoint | null) => void
  /** True while a carried part is near a spot but turned too far to fit. */
  onAlign?: (needsTurn: boolean) => void
}

export type SimulationBoardOptions = {
  kit: KitDefinition
  baseKey: string | null
  sceneryKeys: string[]
  reducedMotion: boolean
  callbacks: BoardCallbacks
}

const HOLD_MS = 1000
const DRAG_THRESHOLD = 6
const SNAP_PX = 44
const ANIMATE_MS = 320
const FLY_MS = 480
const DOUBLE_CLICK_MS = 350
const FOCUS_PITCH = 0.35
const LIFT = 70
const PULL_PX = 90
const ALIGN = (35 * Math.PI) / 180
const TURN_STEP = Math.PI / 12
const MAX_LIFT = 320
const CREAK_MS = 700
const WIRE_RADIUS = 2.6

type Pose = { p: THREE.Vector3; q: THREE.Quaternion }
type Axis = 'x' | 'y' | 'z'
const AXES: Record<Axis, THREE.Vector3> = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
}
type Ease = (k: number) => number
const easeOutCubic: Ease = (k) => 1 - Math.pow(1 - k, 3)
const easeOutQuart: Ease = (k) => 1 - Math.pow(1 - k, 4)
const easeOutBack: Ease = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
type Feel = { ease: Ease; ms: number; start?: SoundName; end: SoundName }
const FEEL: Partial<Record<AnchorKind, Feel>> = {
  slot: { ease: easeOutQuart, ms: 380, start: 'slide', end: 'thud' },
  spot: { ease: easeOutBack, ms: 300, end: 'snap' },
  connector: { ease: easeOutCubic, ms: 260, end: 'double' },
  mount: { ease: easeOutCubic, ms: 380, end: 'clunk' },
}
const DEFAULT_FEEL: Feel = { ease: easeOutCubic, ms: ANIMATE_MS, end: 'tock' }

type Anim = {
  fromP: THREE.Vector3
  toP: THREE.Vector3
  fromQ: THREE.Quaternion
  toQ: THREE.Quaternion
  start: number
  ms: number
  ease: Ease
  done?: () => void
}

type Lift = {
  from: THREE.Vector3
  fromQ: THREE.Quaternion
  offset: THREE.Vector3
  planeY: number
  extra: number
  parent: THREE.Object3D | null
  raw: THREE.Vector3
  rawQ: THREE.Quaternion
  poses: Map<string, Pose>
}
type Pull = { key: string; pose: Pose; k: number } | null

type Limits = { min: number; max: number; maxPolar: number }
type Home = { center: THREE.Vector3; reach: number }
type Fly = {
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
  from: { theta: number; phi: number; radius: number }
  to: { theta: number; phi: number; radius: number }
  start: number
  duration: number
  limits: Limits
}

const deviceOf = (key: string) => key.split('#')[0] ?? key
const splitAnchor = (anchorKey: string) => {
  const at = anchorKey.lastIndexOf('@')
  return { part: anchorKey.slice(0, at), anchor: anchorKey.slice(at + 1) }
}

type Piece = {
  key: string
  group: THREE.Group
  anchors: Map<string, { info: KitAnchor; marker: THREE.Mesh }>
  outline: THREE.LineSegments
  meshes: THREE.Mesh[]
}

type Gesture =
  | { type: 'none' }
  | { type: 'press-part'; key: string; x: number; y: number; dragging: boolean; lift: Lift | null; pulling: boolean }
  | { type: 'press-orbit'; key: string | null; x: number; y: number }
  | { type: 'press-anchor'; key: string; x: number; y: number }
  | { type: 'hold'; key: string; start: number; ticks?: number }
  | { type: 'link'; from: string; clicked: boolean }
  | {
      type: 'ring'
      axis: Axis
      center: ScreenPoint
      start: ScreenPoint
      pivot: THREE.Vector3
      p0: THREE.Vector3
      q0: THREE.Quaternion
      sign: number
      edge: boolean
      applied: number
    }
  | { type: 'lift'; y: number; extra0: number }

export class SimulationBoard {
  private readonly renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private readonly camera = new THREE.PerspectiveCamera(FOV, 4 / 3, 1, 40000)
  private readonly controls: OrbitControls
  private readonly container: HTMLElement
  private readonly options: SimulationBoardOptions
  private readonly cleanups: (() => void)[] = []
  private palette: Palette = readPalette()
  private pieces = new Map<string, Piece>()
  private links = new THREE.Group()
  private loose: THREE.Line | null = null
  private state: BoardState = { parts: [], links: [], wrongAnchors: [], onAnchors: [], linkable: [], holdable: [] }
  private candidates = new Map<string, boolean>()
  private highlighted: string | null = null
  private flashing: { keys: string[]; until: number } | null = null
  private celebrating: { keys: string[]; until: number } | null = null
  private animations = new Map<string, Anim>()
  private poses = new Map<string, Pose>()
  private held: { key: string; free: boolean; extra: number } | null = null
  private handles: THREE.Group | null = null
  private ropes = new Map<string, Rope>()
  private ropeMeshes = new Map<string, THREE.Mesh>()
  private ropeFloors = new Map<string, number>()
  private readonly sounds = new Sounds()
  private pendingJoin: { key: string; anchor: string; pose: Pose } | null = null
  private released: { key: string; lift: Lift | null } | null = null
  private pendingHold: string | null = null
  private pull: Pull = null
  private lastCreak = 0
  private heldAt: ScreenPoint | null = null
  private gesture: Gesture = { type: 'none' }
  private hovered: string | null = null
  private pointer = new THREE.Vector2()
  private frame = 0
  private snapper: THREE.WebGLRenderer | null = null
  private mat: THREE.Object3D | null = null
  private matTop = 0
  private focused: { key: string; dist: number } | null = null
  private home: Home = { center: new THREE.Vector3(), reach: 0 }
  private fly: Fly | null = null
  private angle: Angle | null = null
  private lastClick: { key: string; time: number } | null = null

  constructor(container: HTMLElement, options: SimulationBoardOptions) {
    if (!options.kit.board) throw new Error(`Kit "${options.kit.slug}" has no simulation board`)
    this.container = container
    this.options = options
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const canvas = this.renderer.domElement
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'board__canvas'
    container.prepend(canvas)

    this.scene = makeScene(this.palette)
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.enableZoom = true
    this.controls.enablePan = true
    this.controls.screenSpacePanning = true
    this.controls.autoRotateSpeed = 2
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05
    this.build()
    this.view('reset', true)
    this.listen()
    this.frame = requestAnimationFrame(this.loop)
  }

  setState(state: BoardState) {
    if (this.gesture.type === 'press-part' && this.gesture.dragging) {
      this.gesture = { type: 'none' }
      this.controls.enabled = true
      this.candidates.clear()
      this.highlighted = null
      this.pull = null
      this.options.callbacks.onAim?.(null, null)
      this.options.callbacks.onPulling?.(null)
      this.options.callbacks.onAlign?.(false)
    }
    const placedAt = (p: BoardPart) => `${p.parent?.key ?? ''}@${p.parent?.anchor ?? ''}`
    const before = new Map(this.state.parts.map((p) => [p.key, placedAt(p)]))
    const beforeLinks = new Set(this.state.links.map((l) => l.key))
    const beforeOn = new Set(this.state.onAnchors)
    const kindBefore = (anchorKey: string) => this.anchorKind(anchorKey)
    const removedOn = this.state.onAnchors.filter((k) => !state.onAnchors.includes(k)).map(kindBefore)
    const join = this.pendingJoin
    this.pendingJoin = null
    this.released = null
    const joinWorld = join ? join.pose : null
    this.state = state
    const keep = new Set([...(this.options.baseKey ? [this.options.baseKey] : []), ...this.options.sceneryKeys, ...state.parts.filter((p) => !p.parent).map((p) => p.key)])
    for (const key of [...this.poses.keys()]) if (!keep.has(key)) this.poses.delete(key)
    for (const key of [...this.ropes.keys()]) if (!state.links.some((l) => l.key === key)) this.ropes.delete(key)
    this.ropeFloors.clear()
    this.build()
    this.animations.clear()
    if (this.focused && !this.pieces.has(this.focused.key)) this.exitFocus()
    if (this.held && !this.pieces.has(this.held.key)) this.release()

    let sound: SoundName | null = null
    for (const part of state.parts) {
      const piece = this.pieces.get(part.key)
      if (!piece || !part.parent || before.get(part.key) === placedAt(part)) continue
      const kind = this.anchorKind(`${part.parent.key}@${part.parent.anchor}`)
      const feel = (kind && FEEL[kind]) || DEFAULT_FEEL
      sound = feel.end
      if (this.options.reducedMotion) continue
      const toP = piece.group.position.clone()
      const toQ = piece.group.quaternion.clone()
      const parent = piece.group.parent ?? this.scene
      let fromP = toP.clone().add(new THREE.Vector3(0, 160, 0))
      let fromQ = toQ.clone()
      if (join && joinWorld && join.key === part.key) {
        parent.updateMatrixWorld(true)
        fromP = parent.worldToLocal(joinWorld.p.clone())
        const parentQ = parent.getWorldQuaternion(new THREE.Quaternion())
        fromQ = parentQ.invert().multiply(joinWorld.q.clone())
      }
      if (feel.start) this.sounds.play(feel.start)
      const end = feel.end
      sound = null
      this.animations.set(part.key, {
        fromP,
        toP,
        fromQ,
        toQ,
        start: performance.now(),
        ms: feel.ms,
        ease: feel.ease,
        done: () => this.sounds.play(end),
      })
    }
    if (!sound && state.parts.some((p) => !p.parent && before.has(p.key) && before.get(p.key) !== placedAt(p))) sound = 'pop'
    if (!sound && state.links.some((l) => !beforeLinks.has(l.key))) sound = 'plug'
    if (!sound && this.state.links.length < beforeLinks.size) sound = 'pop'
    const addedOn = state.onAnchors.filter((k) => !beforeOn.has(k)).map((k) => this.anchorKind(k))
    if (!sound && [...addedOn, ...removedOn].length > 0) {
      const kind = addedOn[0] ?? removedOn[0]
      sound = kind === 'screw' ? 'ratchet' : 'clack'
    }
    if (sound) this.sounds.play(sound)

    if (this.pendingHold && this.pieces.has(this.pendingHold)) {
      const key = this.pendingHold
      this.pendingHold = null
      this.hold(key)
    } else if (this.held) {
      this.hold(this.held.key, true)
    }
  }

  /** The last drop didn't fit: it goes in partway, is pushed back out and slides off beside the spot. */
  refuse() {
    const released = this.released
    const join = this.pendingJoin
    this.released = null
    this.pendingJoin = null
    this.sounds.play('bump')
    if (!released || !join) return
    const piece = this.pieces.get(released.key)
    if (!piece) return
    const atP = piece.group.position.clone()
    const atQ = piece.group.quaternion.clone()
    const away = atP.clone().sub(join.pose.p).setY(0)
    if (away.lengthSq() < 1) away.set(1, 0, 0)
    const size = new THREE.Box3().setFromObject(piece.group).getSize(new THREE.Vector3())
    away.setLength(Math.max(size.x, size.z) * 0.8 + 40)
    const besides = () => {
      if (released.lift?.parent) {
        this.settle(released.key, released.lift)
        return
      }
      piece.group.position.add(away)
      this.restOn(piece)
      const toP = piece.group.position.clone()
      piece.group.position.copy(atP)
      this.storePose(released.key, toP, atQ)
      this.animate(released.key, atP, toP, atQ, atQ, 240, easeOutCubic, () => this.sounds.play('tock'))
    }
    if (this.options.reducedMotion) {
      besides()
      return
    }
    const inP = atP.clone().lerp(join.pose.p, 0.45)
    this.animate(released.key, atP, inP, atQ, atQ, 110, easeOutCubic, () =>
      this.animate(released.key, inP, atP, atQ, atQ, 160, easeOutCubic, besides),
    )
  }

  /** The last drop or put-down was refused with a warning: the part resists and drops back where it was. */
  putBack() {
    const released = this.released
    this.released = null
    this.pendingJoin = null
    if (!released) return
    const piece = this.pieces.get(released.key)
    if (!piece) return
    if (released.lift?.parent) this.settle(released.key, released.lift)
    else {
      const from = piece.group.position.clone()
      this.restOn(piece)
      this.storePose(released.key, piece.group.position.clone(), piece.group.quaternion.clone())
      if (!this.options.reducedMotion) {
        const to = piece.group.position.clone()
        piece.group.position.copy(from)
        this.animate(released.key, from, to, piece.group.quaternion, piece.group.quaternion, 200, easeOutCubic)
      }
    }
  }

  /** A part dragged from the tray and let go on the mat away from any spot: it lands there and is held. */
  dropLoose(key: string, clientX: number, clientY: number) {
    const hit = this.pointerOnPlane({ clientX, clientY }, this.matTop)
    if (!hit) return false
    this.clampToMat(hit)
    this.poses.set(key, { p: hit, q: new THREE.Quaternion() })
    this.pendingHold = key
    return true
  }

  setSound(on: boolean) {
    this.sounds.on = on
  }

  get heldKey() {
    return this.held?.key ?? null
  }

  /** True when the held part is on its own (it has handles and can be put down). */
  get heldFree() {
    return !!this.held?.free
  }

  /** Puts the held part down where it is (Esc, a click on empty space, or the Put down button). */
  putDownHeld() {
    const held = this.held
    if (!held) return
    this.release()
    if (!held.free) return
    const piece = this.pieces.get(held.key)
    if (!piece) return
    const from = piece.group.position.clone()
    this.restOn(piece)
    const to = piece.group.position.clone()
    this.storePose(held.key, to, piece.group.quaternion.clone())
    this.sounds.play('tock', this.options.reducedMotion ? 0 : 0.18)
    if (this.options.reducedMotion) return
    piece.group.position.copy(from)
    this.animate(held.key, from, to, piece.group.quaternion, piece.group.quaternion, 220, easeOutCubic)
  }

  setCandidates(targets: { key: string; free: boolean }[]) {
    this.candidates = new Map(targets.map((t) => [t.key, t.free]))
    this.paint()
  }

  highlight(key: string | null) {
    this.highlighted = key
    this.paint()
  }

  flash(keys: string[]) {
    this.flashing = { keys, until: performance.now() + 1000 }
  }

  celebrate(keys: string[]) {
    if (this.options.reducedMotion) return
    this.celebrating = { keys, until: performance.now() + 2200 }
  }

  cancelGesture() {
    if (this.gesture.type === 'link') {
      this.options.callbacks.onLinking(null)
      this.options.callbacks.onAim?.(null, null)
    }
    if (this.gesture.type === 'hold') this.options.callbacks.onHoldProgress(null, 0, null)
    if (this.gesture.type === 'press-part' && this.gesture.dragging) {
      const { key, lift } = this.gesture
      this.gesture = { type: 'none' }
      this.options.callbacks.onAim?.(null, null)
      this.options.callbacks.onPulling?.(null)
      this.highlighted = null
      this.pull = null
      this.options.callbacks.onAlign?.(false)
      this.settle(key, lift)
    }
    this.gesture = { type: 'none' }
    this.setLoose(null)
    this.candidates.clear()
    this.paint()
  }

  view(which: 'front' | 'top' | 'reset', instant = false) {
    const board = this.options.kit.board
    if (!board) return
    this.leaveFocus()
    const { target, dist, yaw, pitch } = board.view
    const center = new THREE.Vector3(...target)
    const [theta, elevation] = which === 'front' ? [0, 0.18] : which === 'top' ? [0.0001, Math.PI / 2 - 0.06] : [yaw, pitch]
    this.home = { center, reach: dist * 0.5 }
    this.flyTo(center, dist, theta, Math.PI / 2 - elevation, { min: dist * 0.3, max: dist * 1.8, maxPolar: Math.PI / 2 - 0.05 }, instant)
  }

  get focusKey() {
    return this.focused?.key ?? null
  }

  focusOn(key: string): boolean {
    const piece = this.pieces.get(key)
    if (!piece) return false
    const { center, dist } = frameOf(piece.group)
    const was = this.focused?.key
    this.focused = { key, dist }
    this.setSpin(false)
    this.home = { center, reach: dist * 0.6 }
    const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target))
    this.flyTo(center, dist, sph.theta, Math.PI / 2 - FOCUS_PITCH, { min: dist * 0.35, max: dist * 3, maxPolar: Math.PI })
    this.angle = null
    if (was !== key) this.options.callbacks.onFocus?.(key)
    return true
  }

  exitFocus() {
    if (!this.focused) return
    this.view('reset')
  }

  jumpTo(side: Side) {
    if (!this.focused) return
    this.setSpin(false)
    const [yaw, pitch] = SIDE_ANGLES[side]
    const { dist } = this.focused
    this.flyTo(this.home.center, dist, yaw, Math.PI / 2 - pitch, { min: dist * 0.35, max: dist * 3, maxPolar: Math.PI })
  }

  resetFocus() {
    if (this.focused) this.focusOn(this.focused.key)
  }

  setSpin(on: boolean) {
    const spin = on && !!this.focused
    if (this.controls.autoRotate === spin) return
    this.controls.autoRotate = spin
    this.options.callbacks.onSpin?.(spin)
  }

  screenOf(key: string): ScreenPoint | null {
    const world = this.worldOf(key)
    return world ? this.project(world) : null
  }

  dragHover(partKey: string, clientX: number, clientY: number): string | null {
    if (this.candidates.size === 0) this.candidates = new Map(this.options.callbacks.targetsForPart(partKey).map((t) => [t.key, t.free]))
    const key = this.nearestCandidate(clientX, clientY)
    this.highlighted = key
    this.options.callbacks.onAim?.(partKey, key)
    this.paint()
    return key
  }

  dragEnd(clientX: number, clientY: number): string | null {
    const key = this.nearestCandidate(clientX, clientY)
    this.options.callbacks.onAim?.(null, null)
    this.candidates.clear()
    this.highlighted = null
    this.paint()
    return key
  }

  snapshot(device: string, width: number, height: number): string | null {
    const def = this.options.kit.devices[device]
    if (!def) return null
    if (!this.snapper) {
      this.snapper = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      this.snapper.setPixelRatio(1)
    }
    this.snapper.setSize(width, height)
    const scene = makeScene(this.palette)
    const camera = new THREE.PerspectiveCamera(FOV, width / height, 1, 20000)
    const group = (def.piece ?? def.build)(new ModelBuilder(this.palette))
    scene.add(group)
    aim(camera, frameOf(group), def.piece ? 0.5 : (def.yaw ?? 0.6), def.piece ? 0.3 : (def.pitch ?? 0.32))
    this.snapper.render(scene, camera)
    disposeTree(group)
    return this.snapper.domElement.toDataURL('image/png')
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.cleanups.forEach((fn) => fn())
    this.controls.dispose()
    this.clear()
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.snapper?.dispose()
    this.sounds.dispose()
  }

  private anchorKind(anchorKey: string): AnchorKind | null {
    const { part, anchor } = splitAnchor(anchorKey)
    return this.pieces.get(part)?.anchors.get(anchor)?.info.kind ?? null
  }

  private animate(key: string, fromP: THREE.Vector3, toP: THREE.Vector3, fromQ: THREE.Quaternion, toQ: THREE.Quaternion, ms: number, ease: Ease, done?: () => void) {
    if (this.options.reducedMotion || ms <= 0) {
      const piece = this.pieces.get(key)
      piece?.group.position.copy(toP)
      piece?.group.quaternion.copy(toQ)
      done?.()
      return
    }
    this.animations.set(key, { fromP: fromP.clone(), toP: toP.clone(), fromQ: fromQ.clone(), toQ: toQ.clone(), start: performance.now(), ms, ease, done })
  }

  private storePose(key: string, p: THREE.Vector3, q: THREE.Quaternion) {
    this.poses.set(key, { p: p.clone(), q: q.clone() })
  }

  /** A piece that sits on the mat on its own (not joined to another part): the base, the scenery, loose parts. */
  private isRoot(key: string) {
    const piece = this.pieces.get(key)
    return !!piece && piece.group.parent === this.scene
  }

  private rootOf(object: THREE.Object3D): Piece | null {
    let node: THREE.Object3D | null = object
    while (node && node.parent && node.parent !== this.scene) node = node.parent
    const key = node?.userData.pieceKey as string | undefined
    return key ? (this.pieces.get(key) ?? null) : null
  }

  private within(object: THREE.Object3D, root: THREE.Object3D) {
    let node: THREE.Object3D | null = object
    while (node && node !== root) node = node.parent
    return !!node
  }

  private clampToMat(p: THREE.Vector3) {
    if (!this.mat) return p
    const box = new THREE.Box3().setFromObject(this.mat)
    p.x = Math.min(Math.max(p.x, box.min.x + 40), box.max.x - 40)
    p.z = Math.min(Math.max(p.z, box.min.z + 40), box.max.z - 40)
    return p
  }

  /** Drops a root piece straight down until it rests on the mat or on the part under it, keeping its turn. */
  private restOn(piece: Piece) {
    piece.group.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(piece.group)
    const center = box.getCenter(new THREE.Vector3())
    let surface = this.matTop
    const others = [...this.pieces.values()].filter((p) => !this.within(p.group, piece.group)).flatMap((p) => p.meshes)
    const ray = new THREE.Raycaster(new THREE.Vector3(center.x, box.max.y + 2000, center.z), new THREE.Vector3(0, -1, 0))
    for (const hit of ray.intersectObjects(others, false)) {
      if (hit.point.y < box.max.y + 1) {
        surface = Math.max(surface, hit.point.y)
        break
      }
    }
    piece.group.position.y += surface - box.min.y
    this.clampToMat(piece.group.position)
  }

  /** Where a piece would sit (in world space) if it joined this anchor. */
  private targetPose(piece: Piece, anchorKey: string, cache?: Map<string, Pose>): Pose | null {
    const { part, anchor } = splitAnchor(anchorKey)
    const parent = this.pieces.get(part)
    const info = parent?.anchors.get(anchor)?.info
    if (!parent || !info) return null
    let local = cache?.get(anchorKey) ?? this.seatPose(piece, info) ?? undefined
    if (!local) {
      const q = new THREE.Quaternion()
      const position = new THREE.Vector3(...info.position)
      if (info.normal) {
        const normal = new THREE.Vector3(...info.normal).normalize()
        if (info.kind !== 'slot') q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
        const savedP = piece.group.position.clone()
        const savedQ = piece.group.quaternion.clone()
        const savedParent = piece.group.parent
        this.scene.attach(piece.group)
        piece.group.position.set(0, 0, 0)
        piece.group.quaternion.copy(q)
        piece.group.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(piece.group)
        piece.group.position.copy(savedP)
        piece.group.quaternion.copy(savedQ)
        if (savedParent && savedParent !== this.scene) savedParent.attach(piece.group)
        piece.group.updateMatrixWorld(true)
        const corners = [box.min, box.max]
        let back = Infinity
        for (const x of corners) for (const y of corners) for (const z of corners) {
          back = Math.min(back, new THREE.Vector3(x.x, y.y, z.z).dot(normal))
        }
        position.addScaledVector(normal, -back + 1)
      }
      local = { p: position, q }
      cache?.set(anchorKey, local)
    }
    parent.group.updateMatrixWorld(true)
    return {
      p: local.p.clone().applyMatrix4(parent.group.matrixWorld),
      q: parent.group.getWorldQuaternion(new THREE.Quaternion()).multiply(local.q),
    }
  }

  /** Picks a part up: a part on its own lifts and gets the turning handles; a joined part is only selected. */
  private hold(key: string, again = false) {
    const piece = this.pieces.get(key)
    if (!piece) return
    if (this.held && this.held.key !== key) this.putDownHeld()
    const free = this.isRoot(key)
    const extra = again && this.held ? this.held.extra : free ? LIFT : 0
    if (free && !again) {
      const from = piece.group.position.clone()
      const to = from.clone().setY(from.y + LIFT)
      this.storePose(key, to, piece.group.quaternion)
      this.animate(key, from, to, piece.group.quaternion, piece.group.quaternion, 160, easeOutCubic)
      this.sounds.play('tick')
    }
    this.held = { key, free, extra }
    this.highlighted = key
    this.makeHandles(free ? piece : null)
    this.heldAt = null
  }

  private release() {
    if (!this.held) return
    this.held = null
    this.highlighted = null
    this.makeHandles(null)
    this.heldAt = null
    this.options.callbacks.onHeld?.(null, null)
  }

  private makeHandles(piece: Piece | null) {
    if (this.handles) {
      this.scene.remove(this.handles)
      disposeTree(this.handles)
      this.handles = null
    }
    if (!piece) return
    const size = new THREE.Box3().setFromObject(piece.group).getSize(new THREE.Vector3())
    const radius = Math.max(size.x, size.y, size.z) * 0.62 + 20
    const group = new THREE.Group()
    const colors: Record<Axis, string> = { x: this.palette['axis-x'], y: this.palette['axis-y'], z: this.palette['axis-z'] }
    const turn: Record<Axis, THREE.Euler> = { x: new THREE.Euler(0, Math.PI / 2, 0), y: new THREE.Euler(Math.PI / 2, 0, 0), z: new THREE.Euler() }
    for (const axis of ['x', 'y', 'z'] as Axis[]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 2.6, 8, 72),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(colors[axis]), depthTest: false, transparent: true, opacity: 0.9 }),
      )
      ring.rotation.copy(turn[axis])
      ring.renderOrder = 30
      const grip = new THREE.Mesh(new THREE.TorusGeometry(radius, 16, 6, 48), new THREE.MeshBasicMaterial({ visible: false }))
      grip.rotation.copy(turn[axis])
      grip.userData.handle = axis
      group.add(ring, grip)
    }
    const lift = new THREE.Mesh(
      new THREE.ConeGeometry(16, 34, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.glow), depthTest: false }),
    )
    lift.position.set(0, radius + 34, 0)
    lift.renderOrder = 31
    const down = lift.clone()
    down.rotation.x = Math.PI
    down.position.set(0, radius + 4, 0)
    const liftGrip = new THREE.Mesh(new THREE.SphereGeometry(34, 12, 8), new THREE.MeshBasicMaterial({ visible: false }))
    liftGrip.position.set(0, radius + 20, 0)
    liftGrip.userData.handle = 'lift'
    group.add(lift, down, liftGrip)
    this.handles = group
    this.scene.add(group)
    this.placeHandles()
  }

  private placeHandles() {
    if (!this.handles || !this.held) return
    const piece = this.pieces.get(this.held.key)
    if (!piece) return
    const center = new THREE.Box3().setFromObject(piece.group).getCenter(new THREE.Vector3())
    this.handles.position.copy(center)
  }

  private pickHandle(clientX: number, clientY: number): Axis | 'lift' | null {
    if (!this.handles) return null
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(this.pointer, this.camera)
    const grips = this.handles.children.filter((c) => c.userData.handle)
    const hit = ray.intersectObjects(grips, false)[0]
    return (hit?.object.userData.handle as Axis | 'lift' | undefined) ?? null
  }

  /** Turns the held part around a board axis, about its centre. */
  private turnHeld(g: Extract<Gesture, { type: 'ring' }>, angle: number) {
    const piece = this.held ? this.pieces.get(this.held.key) : null
    if (!piece) return
    const turn = new THREE.Quaternion().setFromAxisAngle(AXES[g.axis], angle)
    piece.group.quaternion.copy(turn.clone().multiply(g.q0))
    piece.group.position.copy(g.p0.clone().sub(g.pivot).applyQuaternion(turn).add(g.pivot))
    this.storePose(piece.key, piece.group.position, piece.group.quaternion)
  }

  private worldPerPixel() {
    const dist = this.camera.position.distanceTo(this.controls.target)
    const height = this.container.getBoundingClientRect().height || 1
    return (2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / height
  }

  private overTray(clientX: number, clientY: number) {
    const el = document.elementFromPoint(clientX, clientY)
    return !!el?.closest('.parts-tray')
  }

  /** Cables follow their ends, sag and rest on the mat. A tight cable drags the part at its other end. */
  private updateRopes(carrying: Piece | null, now: number) {
    for (const link of this.state.links) {
      const mesh = this.ropeMeshes.get(link.key)
      const a = this.anchorWorld(link.from)
      const b = this.anchorWorld(link.to)
      if (!mesh || !a || !b) continue
      let rope = this.ropes.get(link.key)
      const va: Vec3 = [a.x, a.y, a.z]
      const vb: Vec3 = [b.x, b.y, b.z]
      let floor = this.ropeFloors.get(link.key)
      if (floor === undefined || carrying) {
        floor = this.surfaceBelow((a.x + b.x) / 2, (a.z + b.z) / 2, Math.min(a.y, b.y))
        this.ropeFloors.set(link.key, floor)
      }
      if (!rope) {
        const kitLength = this.anchorInfo(link.from)?.cableLength ?? this.anchorInfo(link.to)?.cableLength
        rope = new Rope(va, vb, cableLength(va, vb, kitLength))
        rope.settle(va, vb, floor)
        this.ropes.set(link.key, rope)
      }
      if (carrying) {
        const fromPart = this.pieces.get(splitAnchor(link.from).part)
        const toPart = this.pieces.get(splitAnchor(link.to).part)
        const aIn = !!fromPart && this.within(fromPart.group, carrying.group)
        const bIn = !!toPart && this.within(toPart.group, carrying.group)
        if (aIn !== bIn) {
          const free = aIn ? toPart : fromPart
          const root = free ? this.rootOf(free.group) : null
          const pull = root && root !== carrying ? tightPull(aIn ? va : vb, aIn ? vb : va, rope.length) : null
          if (root && pull) {
            root.group.position.add(new THREE.Vector3(...pull))
            this.clampToMat(root.group.position)
            this.storePose(root.key, root.group.position, root.group.quaternion)
            if (now - this.lastCreak > CREAK_MS) {
              this.lastCreak = now
              this.sounds.play('creak')
            }
          }
        }
      }
      if (this.options.reducedMotion) rope.settle(va, vb, floor)
      else rope.step(va, vb, floor)
      const curve = new THREE.CatmullRomCurve3(rope.points.map((p) => new THREE.Vector3(...p)))
      mesh.geometry.dispose()
      mesh.geometry = new THREE.TubeGeometry(curve, 48, link.kind === 'wire' ? WIRE_RADIUS : 3.4, 8, false)
    }
  }

  /** The top of whatever lies under a point (a part, the scenery, or the mat), below `under`. */
  private surfaceBelow(x: number, z: number, under: number) {
    const meshes = [...this.pieces.values()].flatMap((p) => p.meshes)
    const ray = new THREE.Raycaster(new THREE.Vector3(x, under - 1, z), new THREE.Vector3(0, -1, 0))
    const hit = ray.intersectObjects(meshes, false)[0]
    return Math.max(this.matTop, hit ? hit.point.y : this.matTop)
  }

  private anchorInfo(anchorKey: string): KitAnchor | null {
    const { part, anchor } = splitAnchor(anchorKey)
    return this.pieces.get(part)?.anchors.get(anchor)?.info ?? null
  }

  private leaveFocus() {
    if (!this.focused) return
    this.focused = null
    this.setSpin(false)
    this.options.callbacks.onFocus?.(null)
  }

  private flyTo(center: THREE.Vector3, radius: number, theta: number, phi: number, limits: Limits, instant = false) {
    const fromTarget = this.controls.target.clone()
    const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(fromTarget))
    if (sph.radius === 0) sph.set(radius, phi, theta)
    let to = theta
    while (to - sph.theta > Math.PI) to -= 2 * Math.PI
    while (to - sph.theta < -Math.PI) to += 2 * Math.PI
    this.controls.minDistance = 0
    this.controls.maxDistance = Infinity
    this.controls.maxPolarAngle = Math.PI
    this.fly = {
      fromTarget,
      toTarget: center.clone(),
      from: { theta: sph.theta, phi: sph.phi, radius: sph.radius },
      to: { theta: to, phi, radius },
      start: performance.now(),
      duration: instant || this.options.reducedMotion ? 0 : FLY_MS,
      limits,
    }
    if (this.fly.duration === 0) this.stepFly(performance.now())
  }

  private stepFly(now: number) {
    const f = this.fly
    if (!f) return
    const k = f.duration === 0 ? 1 : Math.min(1, (now - f.start) / f.duration)
    const e = easeInOut(k)
    const target = f.fromTarget.clone().lerp(f.toTarget, e)
    const phi = Math.min(Math.max(f.from.phi + (f.to.phi - f.from.phi) * e, 0.0005), Math.PI - 0.0005)
    const sph = new THREE.Spherical(f.from.radius + (f.to.radius - f.from.radius) * e, phi, f.from.theta + (f.to.theta - f.from.theta) * e)
    this.controls.target.copy(target)
    this.camera.position.copy(new THREE.Vector3().setFromSpherical(sph).add(target))
    this.camera.lookAt(target)
    if (k >= 1) this.endFly()
  }

  private endFly() {
    const f = this.fly
    if (!f) return
    this.fly = null
    this.controls.minDistance = f.limits.min
    this.controls.maxDistance = f.limits.max
    this.controls.maxPolarAngle = f.limits.maxPolar
    this.controls.update()
  }

  private keepInReach() {
    const offset = this.controls.target.clone().sub(this.home.center)
    const over = offset.length() - this.home.reach
    if (over <= 0) return
    const back = offset.setLength(-over)
    this.controls.target.add(back)
    this.camera.position.add(back)
  }

  private clear() {
    for (const child of [...this.scene.children]) {
      if (child instanceof THREE.Light) continue
      this.scene.remove(child)
      disposeTree(child)
    }
    this.pieces.clear()
    this.loose = null
  }

  private build() {
    const board = this.options.kit.board
    if (!board) return
    this.clear()
    const b = new ModelBuilder(this.palette)
    this.mat = board.mat(b)
    this.matTop = new THREE.Box3().setFromObject(this.mat).max.y
    this.scene.add(this.mat)

    const placeRoot = (piece: Piece) => {
      const pose = this.poses.get(piece.key)
      if (pose) {
        piece.group.position.copy(pose.p)
        piece.group.quaternion.copy(pose.q)
      }
      this.scene.add(piece.group)
    }
    const base = this.options.baseKey ? this.makePiece(this.options.baseKey, deviceOf(this.options.baseKey)) : null
    if (base) {
      base.group.position.set(...board.basePosition)
      placeRoot(base)
    }
    for (const key of this.options.sceneryKeys) {
      const scenery = board.scenery[deviceOf(key)]
      if (!scenery) continue
      const piece = this.makePiece(key, deviceOf(key), scenery.build, scenery.anchors)
      piece.group.position.set(...scenery.position)
      piece.group.rotation.set(...scenery.rotation)
      placeRoot(piece)
    }
    let looseIndex = 0
    const pending = [...this.state.parts]
    for (let guard = 0; pending.length > 0 && guard < 50; guard++) {
      for (let i = pending.length - 1; i >= 0; i--) {
        const part = pending[i] as BoardPart
        const parent = part.parent ? this.pieces.get(part.parent.key) : null
        if (part.parent && !parent) continue
        pending.splice(i, 1)
        const piece = this.makePiece(part.key, part.device)
        if (!piece) continue
        if (parent && part.parent) this.attach(piece, parent, part.parent.anchor)
        else {
          const known = this.poses.get(part.key)
          if (!known) {
            const [bx, , bz] = board.basePosition
            piece.group.position.set(bx + 420 + 150 * (looseIndex % 3), this.matTop, bz + 360 + 150 * Math.floor(looseIndex / 3))
          }
          looseIndex++
          placeRoot(piece)
          if (!known || known.p.y <= this.matTop) {
            this.restOn(piece)
            this.storePose(part.key, piece.group.position, piece.group.quaternion)
          }
        }
      }
    }
    this.scene.updateMatrixWorld(true)
    this.links = new THREE.Group()
    this.ropeMeshes.clear()
    for (const link of this.state.links) {
      const mesh = new THREE.Mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(link.wrong ? this.palette.error : link.kind === 'wire' ? this.palette.rust : this.palette['ink-2']) }),
      )
      mesh.userData.linkKey = link.key
      this.ropeMeshes.set(link.key, mesh)
      this.links.add(mesh)
    }
    this.scene.add(this.links)
    this.updateRopes(null, performance.now())
    this.paint()
  }

  private makePiece(
    key: string,
    device: string,
    build?: (b: ModelBuilder) => THREE.Group,
    anchors?: KitAnchor[],
  ): Piece {
    const def = this.options.kit.devices[device]
    const b = new ModelBuilder(this.palette)
    const group = (build ?? def?.piece ?? def?.build ?? (() => new THREE.Group()))(b)
    const meshes: THREE.Mesh[] = []
    group.traverse((obj) => {
      obj.userData.partKey = key
      if (obj instanceof THREE.Mesh) meshes.push(obj)
    })
    group.userData.pieceKey = key
    const box = new THREE.Box3().setFromObject(group)
    const size = box.getSize(new THREE.Vector3()).addScalar(8)
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z)),
      new THREE.LineDashedMaterial({ color: this.palette.error, dashSize: 10, gapSize: 7, depthTest: false }),
    )
    outline.position.copy(box.getCenter(new THREE.Vector3()))
    outline.computeLineDistances()
    outline.visible = false
    outline.renderOrder = 10
    group.add(outline)

    const piece: Piece = { key, group, anchors: new Map(), outline, meshes }
    for (const info of anchors ?? def?.anchors ?? []) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(info.size ?? (info.kind === 'slot' || info.kind === 'spot' || info.kind === 'mount' ? 9 : 6), 16, 10),
        new THREE.MeshBasicMaterial({ color: this.palette['line-strong'], transparent: true, opacity: 0.75, depthTest: false }),
      )
      marker.position.set(...info.position)
      marker.renderOrder = 5
      marker.userData.anchorKey = `${key}@${info.id}`
      group.add(marker)
      piece.anchors.set(info.id, { info, marker })
    }
    this.pieces.set(key, piece)
    return piece
  }

  /** Where a part with a seat (a leg tip, a bottom) sits on an anchor, in the parent's space. */
  private seatPose(piece: Piece, anchor: KitAnchor): Pose | null {
    const seat = this.options.kit.devices[deviceOf(piece.key)]?.seat
    if (!seat) return null
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), seat.yaw ?? 0)
    const p = new THREE.Vector3(...anchor.position).sub(new THREE.Vector3(...seat.at).applyQuaternion(q))
    return { p, q }
  }

  private attach(piece: Piece, parent: Piece, anchorId: string) {
    const anchor = parent.anchors.get(anchorId)?.info
    if (!anchor) return
    const { group } = piece
    const seated = this.seatPose(piece, anchor)
    if (seated) {
      group.position.copy(seated.p)
      group.quaternion.copy(seated.q)
      parent.group.add(group)
      return
    }
    const position = new THREE.Vector3(...anchor.position)
    if (anchor.normal) {
      const normal = new THREE.Vector3(...anchor.normal).normalize()
      if (anchor.kind !== 'slot') group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
      group.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(group)
      const corners = [box.min, box.max]
      let back = Infinity
      for (const x of corners) for (const y of corners) for (const z of corners) {
        back = Math.min(back, new THREE.Vector3(x.x, y.y, z.z).dot(normal))
      }
      position.addScaledVector(normal, -back + 1)
    }
    group.position.copy(position)
    parent.group.add(group)
  }

  private anchorWorld(anchorKey: string): THREE.Vector3 | null {
    const { part, anchor } = splitAnchor(anchorKey)
    const marker = this.pieces.get(part)?.anchors.get(anchor)?.marker
    return marker ? marker.getWorldPosition(new THREE.Vector3()) : null
  }

  private worldOf(key: string): THREE.Vector3 | null {
    if (key.includes('@')) return this.anchorWorld(key)
    const piece = this.pieces.get(key)
    if (!piece) return null
    const box = new THREE.Box3().setFromObject(piece.group)
    return new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2)
  }

  private curve(a: THREE.Vector3, b: THREE.Vector3) {
    const mid = a.clone().add(b).multiplyScalar(0.5)
    mid.y += Math.min(260, a.distanceTo(b) * 0.35) + 30
    return new THREE.QuadraticBezierCurve3(a, mid, b)
  }

  private setLoose(from: THREE.Vector3 | null, to?: THREE.Vector3) {
    if (this.loose) {
      this.scene.remove(this.loose)
      disposeTree(this.loose)
      this.loose = null
    }
    if (!from || !to) return
    this.loose = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(this.curve(from, to).getPoints(30)),
      new THREE.LineBasicMaterial({ color: this.palette.glow, depthTest: false }),
    )
    this.loose.renderOrder = 20
    this.scene.add(this.loose)
  }

  private paint(now = performance.now()) {
    const wrongParts = new Set(this.state.parts.filter((p) => p.wrong).map((p) => p.key))
    const wrongAnchors = new Set(this.state.wrongAnchors)
    const onAnchors = new Set(this.state.onAnchors)
    const flash = this.flashing && now < this.flashing.until ? new Set(this.flashing.keys) : null
    const flashOn = flash && (this.options.reducedMotion || Math.floor((this.flashing!.until - now) / 160) % 2 === 0)
    const party = this.celebrating && now < this.celebrating.until ? new Set(this.celebrating.keys) : null
    const error = new THREE.Color(this.palette.error)
    const glow = new THREE.Color(this.palette.glow)
    const green = new THREE.Color(this.palette['green-3'])
    const black = new THREE.Color(0x000000)
    const pulse = 1 + 0.25 * Math.sin(now / 180)

    for (const piece of this.pieces.values()) {
      const red = wrongParts.has(piece.key) || !!(flashOn && flash?.has(piece.key))
      const tint = red ? error : party?.has(piece.key) ? green : this.highlighted === piece.key ? glow : null
      for (const mesh of piece.meshes) {
        const material = mesh.material as THREE.MeshLambertMaterial
        if (!material.emissive) continue
        if (mesh.userData.partKey !== piece.key) continue
        material.emissive.copy(tint ?? black).multiplyScalar(tint ? 0.45 : 0)
      }
      piece.outline.visible = wrongParts.has(piece.key)
      for (const [id, { marker }] of piece.anchors) {
        const key = `${piece.key}@${id}`
        const material = marker.material as THREE.MeshBasicMaterial
        const candidate = this.candidates.get(key)
        const isRed = wrongAnchors.has(key) || (flashOn && flash?.has(key))
        const color = isRed
          ? error
          : candidate === true || this.highlighted === key
            ? glow
            : onAnchors.has(key)
              ? green
              : new THREE.Color(this.palette['line-strong'])
        material.color.copy(color)
        material.opacity = candidate === false ? 0.35 : 0.85
        const grow = candidate === true ? (this.options.reducedMotion ? 1.5 : 1.5 * pulse) : this.highlighted === key ? 1.6 : 1
        marker.scale.setScalar(grow)
        marker.visible = this.candidates.size === 0 || candidate !== undefined || !!isRed
      }
    }
  }

  private project(world: THREE.Vector3): ScreenPoint {
    const v = world.clone().project(this.camera)
    const { width, height } = this.container.getBoundingClientRect()
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height }
  }

  private local(clientX: number, clientY: number): ScreenPoint {
    const rect = this.container.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  private nearestCandidate(clientX: number, clientY: number): string | null {
    const at = this.local(clientX, clientY)
    let best: string | null = null
    let bestDist = SNAP_PX
    for (const key of this.candidates.keys()) {
      const p = this.screenOf(key)
      if (!p) continue
      const d = Math.hypot(p.x - at.x, p.y - at.y)
      if (d < bestDist) {
        best = key
        bestDist = d
      }
    }
    return best
  }

  private pick(clientX: number, clientY: number): { anchor: string | null; part: string | null } {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(this.pointer, this.camera)
    const markers = [...this.pieces.values()].flatMap((p) => [...p.anchors.values()].map((a) => a.marker)).filter((m) => m.visible)
    const anchorHit = ray.intersectObjects(markers, false)[0]
    if (anchorHit) return { anchor: anchorHit.object.userData.anchorKey as string, part: null }
    const meshes = [...this.pieces.values()].flatMap((p) => p.meshes)
    const hit = ray.intersectObjects(meshes, false)[0]
    return { anchor: null, part: (hit?.object.userData.partKey as string | undefined) ?? null }
  }

  private isFixed(partKey: string) {
    return partKey === this.options.baseKey || this.options.sceneryKeys.includes(partKey)
  }

  private listen() {
    const canvas = this.renderer.domElement
    const { callbacks } = this.options

    const onDown = (e: PointerEvent) => {
      if (this.fly) this.endFly()
      if (e.button !== 0 || !e.isPrimary || e.shiftKey && !this.held) return
      this.setSpin(false)
      if (this.gesture.type === 'link') {
        this.controls.enabled = false
        const target = this.nearestCandidate(e.clientX, e.clientY)
        const from = this.gesture.from
        this.cancelGesture()
        if (target) callbacks.onLink(from, target)
        return
      }
      if (this.candidates.size > 0) {
        const target = this.nearestCandidate(e.clientX, e.clientY)
        if (target) {
          this.controls.enabled = false
          callbacks.onAnchorClick(target, this.local(e.clientX, e.clientY))
        }
        return
      }
      const handle = this.held?.free ? this.pickHandle(e.clientX, e.clientY) : null
      if (handle && this.held) {
        this.controls.enabled = false
        canvas.setPointerCapture(e.pointerId)
        if (handle === 'lift') {
          this.gesture = { type: 'lift', y: e.clientY, extra0: this.held.extra }
          return
        }
        if (this.doubleClicked(`ring:${handle}`, false)) {
          const piece = this.pieces.get(this.held.key)
          if (piece) {
            piece.group.quaternion.identity()
            this.storePose(piece.key, piece.group.position, piece.group.quaternion)
            this.sounds.play('tick')
          }
          this.gesture = { type: 'none' }
          return
        }
        const piece = this.pieces.get(this.held.key)
        if (!piece) return
        const pivot = new THREE.Box3().setFromObject(piece.group).getCenter(new THREE.Vector3())
        const view = this.camera.position.clone().sub(pivot).normalize()
        const facing = AXES[handle].dot(view)
        this.gesture = {
          type: 'ring',
          axis: handle,
          center: this.project(pivot),
          start: this.local(e.clientX, e.clientY),
          pivot,
          p0: piece.group.position.clone(),
          q0: piece.group.quaternion.clone(),
          sign: facing >= 0 ? 1 : -1,
          edge: Math.abs(facing) < 0.25,
          applied: 0,
        }
        return
      }
      const { anchor, part } = this.pick(e.clientX, e.clientY)
      if (anchor) {
        this.controls.enabled = false
        if (this.state.holdable.includes(anchor)) {
          this.gesture = { type: 'hold', key: anchor, start: performance.now() }
          callbacks.onHoldProgress(anchor, 0, this.screenOf(anchor))
        } else {
          this.gesture = { type: 'press-anchor', key: anchor, x: e.clientX, y: e.clientY }
        }
        canvas.setPointerCapture(e.pointerId)
        return
      }
      if (part) {
        this.controls.enabled = false
        this.gesture = { type: 'press-part', key: part, x: e.clientX, y: e.clientY, dragging: false, lift: null, pulling: false }
        canvas.setPointerCapture(e.pointerId)
        return
      }
      this.gesture = { type: 'press-orbit', key: null, x: e.clientX, y: e.clientY }
    }

    const onMove = (e: PointerEvent) => {
      const g = this.gesture
      if (g.type === 'ring') {
        const at = this.local(e.clientX, e.clientY)
        let raw: number
        if (g.edge) raw = ((at.x - g.start.x) / 120) * g.sign
        else {
          const a0 = Math.atan2(-(g.start.y - g.center.y), g.start.x - g.center.x)
          const a1 = Math.atan2(-(at.y - g.center.y), at.x - g.center.x)
          let d = a1 - a0
          while (d > Math.PI) d -= 2 * Math.PI
          while (d < -Math.PI) d += 2 * Math.PI
          raw = d * g.sign
        }
        const applied = snapAngle(raw, TURN_STEP, e.shiftKey)
        if (applied !== g.applied) {
          if (!e.shiftKey) this.sounds.play('tick')
          g.applied = applied
          this.turnHeld(g, applied)
        }
        return
      }
      if (g.type === 'lift') {
        const held = this.held
        const piece = held ? this.pieces.get(held.key) : null
        if (!held || !piece) return
        const extra = Math.min(MAX_LIFT, Math.max(0, g.extra0 + (g.y - e.clientY) * this.worldPerPixel()))
        piece.group.position.y += extra - held.extra
        held.extra = extra
        this.storePose(held.key, piece.group.position, piece.group.quaternion)
        return
      }
      if (g.type === 'press-part') {
        if (!g.dragging && Math.hypot(e.clientX - g.x, e.clientY - g.y) > DRAG_THRESHOLD) {
          g.dragging = true
          const fixed = this.isFixed(g.key)
          this.candidates = fixed ? new Map() : new Map(callbacks.targetsForPart(g.key).map((t) => [t.key, t.free]))
          g.lift = this.lift(g.key, g.x, g.y)
          callbacks.onHover(null, null)
        }
        if (g.dragging) {
          this.carry(g.key, g.lift, e)
          const placed = !!g.lift?.parent
          const pulling = placed && !this.pull && Math.hypot(e.clientX - g.x, e.clientY - g.y) >= SNAP_PX
          if (pulling !== g.pulling) {
            g.pulling = pulling
            callbacks.onPulling?.(pulling ? g.key : null)
          }
          this.paint()
        }
        return
      }
      if (g.type === 'press-anchor' && this.state.linkable.includes(g.key)) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > DRAG_THRESHOLD) {
          this.startLink(g.key, false)
        }
        return
      }
      if (g.type === 'link') {
        const from = this.anchorWorld(g.from)
        const target = this.nearestCandidate(e.clientX, e.clientY)
        this.highlighted = target
        callbacks.onAim?.(g.from, target)
        const end = target ? this.anchorWorld(target) : this.pointerOnPlane(e, from?.y ?? 0)
        if (from && end) this.setLoose(from, end)
        this.paint()
        return
      }
      if (g.type === 'none') {
        const handle = this.held?.free ? this.pickHandle(e.clientX, e.clientY) : null
        const { anchor, part } = handle ? { anchor: null, part: null } : this.pick(e.clientX, e.clientY)
        const key = anchor ?? part
        canvas.style.cursor = handle ? 'grab' : key ? 'pointer' : ''
        if (key !== this.hovered) {
          this.hovered = key
          callbacks.onHover(key, key ? this.local(e.clientX, e.clientY) : null)
        }
      }
    }

    const onUp = (e: PointerEvent) => {
      const g = this.gesture
      this.controls.enabled = true
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      if (g.type === 'ring' || g.type === 'lift') {
        this.gesture = { type: 'none' }
        return
      }
      if (g.type === 'hold') {
        callbacks.onHoldProgress(null, 0, null)
        this.gesture = { type: 'none' }
        return
      }
      if (g.type === 'press-part') {
        this.gesture = { type: 'none' }
        if (g.dragging) this.letGo(g.key, g.lift, e)
        else if (!this.doubleClicked(g.key)) {
          if (this.held?.key === g.key) return
          this.hold(g.key)
        }
        return
      }
      if (g.type === 'press-anchor') {
        this.gesture = { type: 'none' }
        if (this.state.linkable.includes(g.key)) this.startLink(g.key, true)
        else callbacks.onAnchorClick(g.key, this.local(e.clientX, e.clientY))
        return
      }
      if (g.type === 'link' && !g.clicked) {
        const target = this.nearestCandidate(e.clientX, e.clientY)
        const from = g.from
        this.cancelGesture()
        if (target) callbacks.onLink(from, target)
        return
      }
      if (g.type === 'press-orbit') {
        this.gesture = { type: 'none' }
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) <= DRAG_THRESHOLD) this.putDownHeld()
      }
    }

    const onLeave = () => {
      if (this.hovered) {
        this.hovered = null
        callbacks.onHover(null, null)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      const g = this.gesture
      if (e.key !== 'Escape') return
      if (g.type === 'link' || g.type === 'hold' || (g.type === 'press-part' && g.dragging)) {
        this.controls.enabled = true
        this.cancelGesture()
      } else if (g.type === 'none' && this.held) this.putDownHeld()
    }

    this.container.addEventListener('pointerdown', onDown, { capture: true })
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('keydown', onKey)
    this.cleanups.push(() => {
      this.container.removeEventListener('pointerdown', onDown, { capture: true })
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('keydown', onKey)
    })

    const resize = () => {
      const { width, height } = this.container.getBoundingClientRect()
      if (width === 0 || height === 0) return
      this.renderer.setSize(width, height, false)
      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(this.container)
    resize()
    this.cleanups.push(() => resizeObserver.disconnect())

    const retheme = () => {
      this.palette = readPalette()
      this.scene = makeScene(this.palette)
      this.build()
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

  private lift(key: string, clientX: number, clientY: number): Lift | null {
    const piece = this.pieces.get(key)
    if (!piece) return null
    this.animations.delete(key)
    const wasHeld = this.held?.key === key && this.held.free
    if (this.held && this.held.key !== key) this.putDownHeld()
    const parent = piece.group.parent === this.scene ? null : piece.group.parent
    const from = piece.group.getWorldPosition(new THREE.Vector3())
    const fromQ = piece.group.getWorldQuaternion(new THREE.Quaternion())
    this.scene.attach(piece.group)
    for (const candidate of [...this.candidates.keys()]) {
      const owner = this.pieces.get(splitAnchor(candidate).part)?.group ?? null
      if (owner && this.within(owner, piece.group)) this.candidates.delete(candidate)
    }
    const hit = this.pointerOnPlane({ clientX, clientY }, from.y)
    const offset = hit ? from.clone().sub(hit) : new THREE.Vector3()
    const extra = wasHeld ? 0 : LIFT
    if (!wasHeld && this.held?.key === key) this.release()
    return { from, fromQ, offset, planeY: from.y, extra, parent, raw: from.clone(), rawQ: fromQ.clone(), poses: new Map() }
  }

  /** Moves the carried part with the pointer; near a spot it fits and faces, the spot pulls it in. */
  private carry(key: string, lift: Lift | null, e: { clientX: number; clientY: number }) {
    const piece = this.pieces.get(key)
    if (!piece || !lift) return
    const hit = this.pointerOnPlane(e, lift.planeY)
    if (!hit) return
    lift.raw.copy(this.clampToMat(hit.add(lift.offset))).setY(lift.planeY + lift.extra)
    const pull = this.findPull(piece, lift)
    const changed = (pull?.key ?? null) !== (this.pull?.key ?? null)
    this.pull = pull
    this.highlighted = pull?.key ?? null
    if (changed) {
      this.options.callbacks.onAim?.(key, pull?.key ?? null)
      if (pull) this.sounds.play('tick')
    }
    if (pull) {
      piece.group.position.copy(lift.raw).lerp(pull.pose.p, pull.k)
      piece.group.quaternion.copy(lift.rawQ).slerp(pull.pose.q, pull.k)
    } else {
      piece.group.position.copy(lift.raw)
      piece.group.quaternion.copy(lift.rawQ)
    }
    if (this.held?.key === key) this.storePose(key, piece.group.position, piece.group.quaternion)
  }

  private findPull(piece: Piece, lift: Lift): Pull {
    const at = this.project(lift.raw)
    let best: Pull = null
    let bestDist = PULL_PX
    let misaligned = false
    for (const key of this.candidates.keys()) {
      const pose = this.targetPose(piece, key, lift.poses)
      if (!pose) continue
      const p = this.project(pose.p)
      const d = Math.hypot(p.x - at.x, p.y - at.y)
      if (d >= bestDist) continue
      if (lift.rawQ.angleTo(pose.q) > ALIGN) {
        misaligned = true
        continue
      }
      bestDist = d
      best = { key, pose, k: 0.3 + 0.5 * (1 - d / PULL_PX) }
    }
    this.options.callbacks.onAlign?.(!best && misaligned)
    return best
  }

  /** Letting go of a carried part: it joins the spot pulling it, or it is put down. */
  private letGo(key: string, lift: Lift | null, e: { clientX: number; clientY: number }) {
    const { callbacks } = this.options
    const pull = this.pull
    this.pull = null
    callbacks.onAim?.(null, null)
    callbacks.onPulling?.(null)
    callbacks.onAlign?.(false)
    this.candidates.clear()
    this.highlighted = null
    const piece = this.pieces.get(key)
    if (!piece || !lift) return
    if (pull) {
      this.released = { key, lift }
      this.pendingJoin = { key, anchor: pull.key, pose: { p: piece.group.position.clone(), q: piece.group.quaternion.clone() } }
      const result = callbacks.onPartDrop(key, pull.key)
      if (result === 'refused') this.refuse()
      else if (result !== 'applied') this.putBack()
      return
    }
    const overTray = this.overTray(e.clientX, e.clientY)
    const fixed = this.isFixed(key)
    if (overTray && !fixed) {
      this.released = { key, lift }
      const result = callbacks.onPutDown?.(key, true)
      if (result !== 'applied') this.putBack()
      return
    }
    if (lift.parent && !fixed) {
      this.restOn(piece)
      this.sounds.play('tock')
      this.storePose(key, piece.group.position, piece.group.quaternion)
      this.released = { key, lift }
      const result = callbacks.onPutDown?.(key, false)
      if (result !== 'applied') this.putBack()
      return
    }
    this.storePose(key, piece.group.position, piece.group.quaternion)
    if (this.held?.key === key) return
    this.held = { key, free: true, extra: lift.extra }
    this.highlighted = key
    this.makeHandles(piece)
    this.heldAt = null
  }

  private settle(key: string, lift: Lift | null) {
    const piece = this.pieces.get(key)
    if (!piece || !lift) return
    const atP = piece.group.position.clone()
    const atQ = piece.group.quaternion.clone()
    if (lift.parent) {
      lift.parent.attach(piece.group)
      const toP = lift.parent.worldToLocal(lift.from.clone())
      const parentQ = lift.parent.getWorldQuaternion(new THREE.Quaternion())
      const toQ = parentQ.clone().invert().multiply(lift.fromQ)
      const fromP = lift.parent.worldToLocal(atP)
      const fromQ = parentQ.invert().multiply(atQ)
      piece.group.position.copy(toP)
      piece.group.quaternion.copy(toQ)
      this.animate(key, fromP, toP, fromQ, toQ, ANIMATE_MS, easeOutCubic, () => this.sounds.play('tock'))
      return
    }
    piece.group.position.copy(lift.from)
    piece.group.quaternion.copy(lift.fromQ)
    this.storePose(key, lift.from, lift.fromQ)
    this.animate(key, atP, lift.from, atQ, lift.fromQ, ANIMATE_MS, easeOutCubic)
  }

  private doubleClicked(key: string, focus = true) {
    const now = performance.now()
    const last = this.lastClick
    if (last && last.key === key && now - last.time < DOUBLE_CLICK_MS) {
      this.lastClick = null
      if (focus) {
        this.release()
        this.focusOn(key)
      }
      return true
    }
    this.lastClick = { key, time: now }
    return false
  }

  private startLink(from: string, clicked: boolean) {
    this.gesture = { type: 'link', from, clicked }
    this.candidates = new Map(this.options.callbacks.targetsForLink(from).map((t) => [t.key, t.free]))
    this.options.callbacks.onLinking(from)
    this.options.callbacks.onHover(null, null)
    this.paint()
  }

  private pointerOnPlane(e: { clientX: number; clientY: number }, y: number): THREE.Vector3 | null {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(this.pointer, this.camera)
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3())
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop)
    if (document.hidden) return
    for (const [key, anim] of [...this.animations]) {
      const piece = this.pieces.get(key)
      const k = Math.min(1, (now - anim.start) / anim.ms)
      const e = anim.ease(k)
      if (piece) {
        piece.group.position.lerpVectors(anim.fromP, anim.toP, e)
        piece.group.quaternion.slerpQuaternions(anim.fromQ, anim.toQ, Math.min(1, e))
      }
      if (k >= 1 || !piece) {
        if (this.animations.get(key) === anim) this.animations.delete(key)
        anim.done?.()
      }
    }
    const g = this.gesture
    const carrying =
      g.type === 'press-part' && g.dragging
        ? (this.pieces.get(g.key) ?? null)
        : (g.type === 'ring' || g.type === 'lift') && this.held
          ? (this.pieces.get(this.held.key) ?? null)
          : null
    this.updateRopes(carrying, now)
    if (this.held) {
      this.placeHandles()
      const at = this.screenOf(this.held.key)
      if (at && (!this.heldAt || Math.hypot(at.x - this.heldAt.x, at.y - this.heldAt.y) > 1)) {
        this.heldAt = at
        this.options.callbacks.onHeld?.(this.held.key, at)
      }
    }
    if (g.type === 'hold') {
      const progress = Math.min(1, (now - g.start) / HOLD_MS)
      const quarter = Math.floor(progress * 4)
      if (quarter > (g.ticks ?? 0)) {
        g.ticks = quarter
        this.sounds.play('ratchet')
      }
      this.options.callbacks.onHoldProgress(g.key, progress, this.screenOf(g.key))
      if (progress >= 1) {
        this.gesture = { type: 'none' }
        this.controls.enabled = true
        this.options.callbacks.onHoldProgress(null, 0, null)
        this.options.callbacks.onHold(g.key)
      }
    }
    if (this.flashing && now > this.flashing.until) this.flashing = null
    if (this.celebrating && now > this.celebrating.until) this.celebrating = null
    this.paint(now)
    if (this.fly) this.stepFly(now)
    else {
      this.controls.update()
      this.keepInReach()
    }
    if (this.mat) this.mat.visible = this.camera.position.y > this.matTop
    if (this.focused) {
      const angle = angleOf(this.controls.getAzimuthalAngle(), this.controls.getPolarAngle())
      if (angle !== this.angle) {
        this.angle = angle
        this.options.callbacks.onAngle?.(angle)
      }
    }
    this.renderer.render(this.scene, this.camera)
  }
}

export type { AnchorKind }
