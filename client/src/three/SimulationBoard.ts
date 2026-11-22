import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { FOV, SIDE_ANGLES, aim, angleOf, easeInOut, frameOf, makeScene } from './KitViewer'
import { type Angle, type AnchorKind, type Side } from './kitSlugs'
import { ModelBuilder, disposeTree, readPalette, type Palette } from './parts'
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

export type BoardCallbacks = {
  onPartClick: (partKey: string, at: ScreenPoint) => void
  onAnchorClick: (anchorKey: string, at: ScreenPoint) => void
  onPartDrop: (partKey: string, anchorKey: string) => void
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
  onPartPull?: (partKey: string) => void
  onPulling?: (partKey: string | null) => void
}

export type SimulationBoardOptions = {
  kit: KitDefinition
  baseKey: string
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

type Lift = { from: THREE.Vector3; offset: THREE.Vector3; planeY: number; parent: THREE.Object3D | null }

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
  | { type: 'hold'; key: string; start: number }
  | { type: 'link'; from: string; clicked: boolean }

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
  private animations = new Map<string, { from: THREE.Vector3; to: THREE.Vector3; start: number }>()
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
      this.options.callbacks.onAim?.(null, null)
      this.options.callbacks.onPulling?.(null)
    }
    const placedAt = (p: BoardPart) => `${p.parent?.key ?? ''}@${p.parent?.anchor ?? ''}`
    const before = new Map(this.state.parts.map((p) => [p.key, placedAt(p)]))
    this.state = state
    this.build()
    this.animations.clear()
    if (this.focused && !this.pieces.has(this.focused.key)) this.exitFocus()
    if (!this.options.reducedMotion) {
      for (const part of state.parts) {
        const piece = this.pieces.get(part.key)
        if (!piece || before.get(part.key) === placedAt(part)) continue
        const to = piece.group.position.clone()
        this.animations.set(part.key, { from: to.clone().add(new THREE.Vector3(0, 160, 0)), to, start: performance.now() })
      }
    }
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

    const base = this.makePiece(this.options.baseKey, deviceOf(this.options.baseKey))
    if (base) {
      base.group.position.set(...board.basePosition)
      this.scene.add(base.group)
    }
    for (const key of this.options.sceneryKeys) {
      const scenery = board.scenery[deviceOf(key)]
      if (!scenery) continue
      const piece = this.makePiece(key, deviceOf(key), scenery.build, scenery.anchors)
      piece.group.position.set(...scenery.position)
      piece.group.rotation.set(...scenery.rotation)
      this.scene.add(piece.group)
    }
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
        else this.scene.add(piece.group)
      }
    }
    this.scene.updateMatrixWorld(true)
    this.links = new THREE.Group()
    for (const link of this.state.links) this.drawLink(link)
    this.scene.add(this.links)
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
        new THREE.SphereGeometry(info.kind === 'slot' || info.kind === 'spot' || info.kind === 'mount' ? 9 : 6, 16, 10),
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

  private attach(piece: Piece, parent: Piece, anchorId: string) {
    const anchor = parent.anchors.get(anchorId)?.info
    if (!anchor) return
    const { group } = piece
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

  private drawLink(link: BoardLink) {
    const from = this.anchorWorld(link.from)
    const to = this.anchorWorld(link.to)
    if (!from || !to) return
    const radius = link.kind === 'wire' ? 1.8 : 3.4
    const color = link.wrong ? this.palette.error : link.kind === 'wire' ? this.palette.rust : this.palette['ink-2']
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.curve(from, to), 40, radius, 8, false),
      new THREE.MeshLambertMaterial({ color: new THREE.Color(color) }),
    )
    tube.userData.linkKey = link.key
    this.links.add(tube)
    if (link.wrong) {
      const dashes = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(this.curve(from, to).getPoints(40)),
        new THREE.LineDashedMaterial({ color: this.palette.ink, dashSize: 8, gapSize: 6, depthTest: false }),
      )
      dashes.computeLineDistances()
      this.links.add(dashes)
    }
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
      if (e.button !== 0 || !e.isPrimary || e.shiftKey) return
      this.setSpin(false)
      const { anchor, part } = this.pick(e.clientX, e.clientY)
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
      if (part && !this.isFixed(part)) {
        this.controls.enabled = false
        this.gesture = { type: 'press-part', key: part, x: e.clientX, y: e.clientY, dragging: false, lift: null, pulling: false }
        canvas.setPointerCapture(e.pointerId)
        return
      }
      this.gesture = { type: 'press-orbit', key: part, x: e.clientX, y: e.clientY }
    }

    const onMove = (e: PointerEvent) => {
      const g = this.gesture
      if (g.type === 'press-part') {
        if (!g.dragging && Math.hypot(e.clientX - g.x, e.clientY - g.y) > DRAG_THRESHOLD) {
          g.dragging = true
          this.candidates = new Map(callbacks.targetsForPart(g.key).map((t) => [t.key, t.free]))
          g.lift = this.lift(g.key, g.x, g.y)
          callbacks.onHover(null, null)
        }
        if (g.dragging) {
          this.highlighted = this.nearestCandidate(e.clientX, e.clientY)
          callbacks.onAim?.(g.key, this.highlighted)
          this.carry(g.key, g.lift, e)
          const pulling = !this.highlighted && Math.hypot(e.clientX - g.x, e.clientY - g.y) >= SNAP_PX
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
        const { anchor, part } = this.pick(e.clientX, e.clientY)
        const key = anchor ?? part
        if (key !== this.hovered) {
          this.hovered = key
          callbacks.onHover(key, key ? this.local(e.clientX, e.clientY) : null)
          canvas.style.cursor = key ? 'pointer' : ''
        }
      }
    }

    const onUp = (e: PointerEvent) => {
      const g = this.gesture
      this.controls.enabled = true
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      if (g.type === 'hold') {
        callbacks.onHoldProgress(null, 0, null)
        this.gesture = { type: 'none' }
        return
      }
      if (g.type === 'press-part') {
        this.gesture = { type: 'none' }
        if (g.dragging) {
          callbacks.onAim?.(null, null)
          callbacks.onPulling?.(null)
          const target = this.nearestCandidate(e.clientX, e.clientY)
          const far = Math.hypot(e.clientX - g.x, e.clientY - g.y) >= SNAP_PX
          this.candidates.clear()
          this.highlighted = null
          this.settle(g.key, g.lift)
          if (target) callbacks.onPartDrop(g.key, target)
          else if (far) callbacks.onPartPull?.(g.key)
        } else if (!this.doubleClicked(g.key)) {
          callbacks.onPartClick(g.key, this.local(e.clientX, e.clientY))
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
        if (g.key && Math.hypot(e.clientX - g.x, e.clientY - g.y) <= DRAG_THRESHOLD && !this.doubleClicked(g.key)) {
          callbacks.onPartClick(g.key, this.local(e.clientX, e.clientY))
        }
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
      if (e.key === 'Escape' && (g.type === 'link' || g.type === 'hold' || (g.type === 'press-part' && g.dragging))) {
        this.controls.enabled = true
        this.cancelGesture()
      }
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
    const parent = piece.group.parent
    const from = piece.group.getWorldPosition(new THREE.Vector3())
    this.scene.attach(piece.group)
    for (const candidate of [...this.candidates.keys()]) {
      let node: THREE.Object3D | null = this.pieces.get(splitAnchor(candidate).part)?.group ?? null
      while (node && node !== piece.group) node = node.parent
      if (node) this.candidates.delete(candidate)
    }
    const hit = this.pointerOnPlane({ clientX, clientY }, from.y)
    const offset = hit ? from.clone().sub(hit) : new THREE.Vector3()
    return { from, offset, planeY: from.y, parent }
  }

  private carry(key: string, lift: Lift | null, e: { clientX: number; clientY: number }) {
    const piece = this.pieces.get(key)
    if (!piece || !lift) return
    const hit = this.pointerOnPlane(e, lift.planeY)
    if (!hit) return
    piece.group.position.copy(hit.add(lift.offset)).setY(lift.planeY + LIFT)
  }

  private settle(key: string, lift: Lift | null) {
    const piece = this.pieces.get(key)
    if (!piece || !lift) return
    const at = piece.group.position.clone()
    if (lift.parent) lift.parent.attach(piece.group)
    const to = lift.parent ? lift.parent.worldToLocal(lift.from.clone()) : lift.from.clone()
    piece.group.position.copy(to)
    if (this.options.reducedMotion) return
    const from = lift.parent ? lift.parent.worldToLocal(at) : at
    this.animations.set(key, { from, to, start: performance.now() })
  }

  private doubleClicked(key: string) {
    const now = performance.now()
    const last = this.lastClick
    if (last && last.key === key && now - last.time < DOUBLE_CLICK_MS) {
      this.lastClick = null
      this.focusOn(key)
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
    for (const [key, anim] of this.animations) {
      const piece = this.pieces.get(key)
      const k = Math.min(1, (now - anim.start) / ANIMATE_MS)
      if (piece) piece.group.position.lerpVectors(anim.from, anim.to, 1 - Math.pow(1 - k, 3))
      if (k >= 1 || !piece) this.animations.delete(key)
    }
    const g = this.gesture
    if (g.type === 'hold') {
      const progress = Math.min(1, (now - g.start) / HOLD_MS)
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
