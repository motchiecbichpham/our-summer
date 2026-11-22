// The simulation board: the kit's work mat with the base device, scenery and every placed part,
// cables and wires between anchors, drag and drop, cable drawing, press-and-hold screws, glows,
// red highlights and flashes. It only shows the board and reports gestures: the rules live in
// components/simulation/simulation.ts. See docs/specs/practice-simulation.md.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { FOV, aim, frameOf, makeScene } from './KitViewer'
import { type AnchorKind } from './kitSlugs'
import { ModelBuilder, disposeTree, readPalette, type Palette } from './parts'
import { type KitAnchor, type KitDefinition } from './types'

/** One placed part: `parent` is the part it sits on (a part key), at `anchor`. */
export type BoardPart = { key: string; device: string; parent: { key: string; anchor: string } | null; wrong: boolean }
/** A cable, wire or plug between two anchors (anchor keys "device#instance@anchor"). */
export type BoardLink = { key: string; kind: 'cable' | 'wire' | 'plug'; from: string; to: string; wrong: boolean }

export type BoardState = {
  /** Parts on the board other than the base and scenery */
  parts: BoardPart[]
  links: BoardLink[]
  /** Anchor keys shown in red (a wrong screw, latch or button) */
  wrongAnchors: string[]
  /** Anchor keys that are on (tightened, secured, pushed) */
  onAnchors: string[]
  /** Free ports, pins and plugs: pressing them starts a cable */
  linkable: string[]
  /** Screws: press and hold to tighten or loosen */
  holdable: string[]
}

export type ScreenPoint = { x: number; y: number }

export type BoardCallbacks = {
  /** A click on a part (not a drag) */
  onPartClick: (partKey: string, at: ScreenPoint) => void
  /** A click on an anchor that is not linkable or holdable */
  onAnchorClick: (anchorKey: string, at: ScreenPoint) => void
  /** A part dragged on the board and dropped on a target anchor */
  onPartDrop: (partKey: string, anchorKey: string) => void
  /** A cable drawn from one anchor to another */
  onLink: (fromKey: string, toKey: string) => void
  /** A screw held for 1 s */
  onHold: (anchorKey: string) => void
  /** Hold progress from 0 to 1, or null when it stops */
  onHoldProgress: (anchorKey: string | null, progress: number, at: ScreenPoint | null) => void
  /** The part or anchor under the pointer, for tooltips */
  onHover: (key: string | null, at: ScreenPoint | null) => void
  /** Candidate drop or link targets: `free` ones glow */
  targetsForPart: (partKey: string) => { key: string; free: boolean }[]
  targetsForLink: (anchorKey: string) => { key: string; free: boolean }[]
  /** A cable is being drawn (or the drawing stopped), for the hint line */
  onLinking: (anchorKey: string | null) => void
  /**
   * While a part is dragged or a cable drawn: what is held (a part or anchor key) and the target
   * it would snap to now (or null). Called with (null, null) when the gesture ends. For the coach.
   */
  onAim?: (held: string | null, target: string | null) => void
}

export type SimulationBoardOptions = {
  kit: KitDefinition
  /** Base device and scenery keys, e.g. "robot-controller#1", "module-panel#1" */
  baseKey: string
  sceneryKeys: string[]
  reducedMotion: boolean
  callbacks: BoardCallbacks
}

const HOLD_MS = 1000
const DRAG_THRESHOLD = 6
const SNAP_PX = 44
const ANIMATE_MS = 320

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
  | { type: 'press-part'; key: string; x: number; y: number; dragging: boolean }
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
    this.controls.enableZoom = false
    this.controls.enablePan = false
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05
    this.build()
    this.view('reset')
    this.listen()
    this.frame = requestAnimationFrame(this.loop)
  }

  // ---------- Public API ----------

  /** Shows a new board state. Newly placed parts slide in (unless reduced motion). */
  setState(state: BoardState) {
    const before = new Set(this.state.parts.map((p) => p.key))
    this.state = state
    this.build()
    if (!this.options.reducedMotion) {
      for (const part of state.parts) {
        const piece = this.pieces.get(part.key)
        if (!piece || before.has(part.key)) continue
        const to = piece.group.position.clone()
        this.animations.set(part.key, { from: to.clone().add(new THREE.Vector3(0, 160, 0)), to, start: performance.now() })
      }
    }
  }

  /** Glowing target anchors for "pick a target" mode (free ones glow), or none. */
  setCandidates(targets: { key: string; free: boolean }[]) {
    this.candidates = new Map(targets.map((t) => [t.key, t.free]))
    this.paint()
  }

  /** Highlights one part or anchor, e.g. the one focused in the DOM mirror. */
  highlight(key: string | null) {
    this.highlighted = key
    this.paint()
  }

  /** Flashes parts or anchors in red for 1 s (steady red with reduced motion). */
  flash(keys: string[]) {
    this.flashing = { keys, until: performance.now() + 1000 }
  }

  /** The "it works" moment: parts glow green for a moment. */
  celebrate(keys: string[]) {
    if (this.options.reducedMotion) return
    this.celebrating = { keys, until: performance.now() + 2200 }
  }

  /** Cancels a cable being drawn or a hold. */
  cancelGesture() {
    if (this.gesture.type === 'link') {
      this.options.callbacks.onLinking(null)
      this.options.callbacks.onAim?.(null, null)
    }
    if (this.gesture.type === 'hold') this.options.callbacks.onHoldProgress(null, 0, null)
    this.gesture = { type: 'none' }
    this.setLoose(null)
    this.candidates.clear()
    this.paint()
  }

  view(which: 'front' | 'top' | 'reset') {
    const board = this.options.kit.board
    if (!board) return
    const { target, dist, yaw, pitch } = board.view
    const framing = { center: new THREE.Vector3(...target), dist }
    if (which === 'front') aim(this.camera, framing, 0, 0.18)
    else if (which === 'top') aim(this.camera, framing, 0.0001, Math.PI / 2 - 0.06)
    else aim(this.camera, framing, yaw, pitch)
    this.controls.target.copy(framing.center)
    this.controls.minDistance = dist * 0.3
    this.controls.maxDistance = dist * 1.8
    this.controls.update()
  }

  /** Where a part or anchor is on screen, relative to the container. */
  screenOf(key: string): ScreenPoint | null {
    const world = this.worldOf(key)
    return world ? this.project(world) : null
  }

  /** While a part is dragged from the tray: glows its targets and returns the one under the pointer. */
  dragHover(partKey: string, clientX: number, clientY: number): string | null {
    if (this.candidates.size === 0) this.candidates = new Map(this.options.callbacks.targetsForPart(partKey).map((t) => [t.key, t.free]))
    const key = this.nearestCandidate(clientX, clientY)
    this.highlighted = key
    this.options.callbacks.onAim?.(partKey, key)
    this.paint()
    return key
  }

  /** Ends a drag from the tray: the target under the pointer, if any. */
  dragEnd(clientX: number, clientY: number): string | null {
    const key = this.nearestCandidate(clientX, clientY)
    this.options.callbacks.onAim?.(null, null)
    this.candidates.clear()
    this.highlighted = null
    this.paint()
    return key
  }

  /** A still image of a device, for the tray tiles. Null when it has no model. */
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

  // ---------- Building the scene ----------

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
    this.scene.add(board.mat(b))

    // The base device on the mat.
    const base = this.makePiece(this.options.baseKey, deviceOf(this.options.baseKey))
    if (base) {
      base.group.position.set(...board.basePosition)
      this.scene.add(base.group)
    }
    // Scenery parts.
    for (const key of this.options.sceneryKeys) {
      const scenery = board.scenery[deviceOf(key)]
      if (!scenery) continue
      const piece = this.makePiece(key, deviceOf(key), scenery.build, scenery.anchors)
      piece.group.position.set(...scenery.position)
      piece.group.rotation.set(...scenery.rotation)
      this.scene.add(piece.group)
    }
    // Placed parts, parents first (a part may sit on a part).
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
    // A builder per piece, so each piece has its own materials and can turn red on its own.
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

  /** Puts a piece on a parent's anchor: turned to face along the anchor's normal and resting against it. */
  private attach(piece: Piece, parent: Piece, anchorId: string) {
    const anchor = parent.anchors.get(anchorId)?.info
    if (!anchor) return
    const { group } = piece
    const position = new THREE.Vector3(...anchor.position)
    if (anchor.normal) {
      const normal = new THREE.Vector3(...anchor.normal).normalize()
      // Slots keep the part upright (it slides in); other anchors turn the part's front to face out.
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
      // Dashed outline along the wrong cable, so red is not the only signal.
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

  /** Colours: red parts and anchors, glowing candidates, the highlight, flashes and the celebration. */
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
        // Only this piece's own meshes: parts sitting on it keep their own colour.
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
        // While picking, only possible targets show; otherwise every anchor is a small dot.
        marker.visible = this.candidates.size === 0 || candidate !== undefined || !!isRed
      }
    }
  }

  // ---------- Pointer and keyboard ----------

  private project(world: THREE.Vector3): ScreenPoint {
    const v = world.clone().project(this.camera)
    const { width, height } = this.container.getBoundingClientRect()
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height }
  }

  private local(clientX: number, clientY: number): ScreenPoint {
    const rect = this.container.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  /** The candidate anchor nearest the pointer on screen, within a forgiving radius. */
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

  /** The anchor or part under the pointer. Anchors win, since they are small. */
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
      if (e.button !== 0) return
      if (e.pointerType === 'touch') this.controls.enableZoom = true
      const { anchor, part } = this.pick(e.clientX, e.clientY)
      if (this.gesture.type === 'link') {
        // Second click of a cable: finish on a target, cancel elsewhere.
        this.controls.enabled = false
        const target = this.nearestCandidate(e.clientX, e.clientY)
        const from = this.gesture.from
        this.cancelGesture()
        if (target) callbacks.onLink(from, target)
        return
      }
      if (this.candidates.size > 0) {
        // "Pick a target" mode from the action menu: a click near a target picks it.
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
        this.gesture = { type: 'press-part', key: part, x: e.clientX, y: e.clientY, dragging: false }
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
          callbacks.onHover(null, null)
        }
        if (g.dragging) {
          this.highlighted = this.nearestCandidate(e.clientX, e.clientY)
          callbacks.onAim?.(g.key, this.highlighted)
          this.paint()
        }
        return
      }
      if (g.type === 'press-anchor' && this.state.linkable.includes(g.key)) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > DRAG_THRESHOLD) {
          // Dragging a loose end (a plug or a cable) straight to its port.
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
        // Letting go early does nothing.
        callbacks.onHoldProgress(null, 0, null)
        this.gesture = { type: 'none' }
        return
      }
      if (g.type === 'press-part') {
        this.gesture = { type: 'none' }
        if (g.dragging) {
          callbacks.onAim?.(null, null)
          const target = this.nearestCandidate(e.clientX, e.clientY)
          this.candidates.clear()
          this.highlighted = null
          this.paint()
          if (target) callbacks.onPartDrop(g.key, target)
        } else {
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
        // End of a drag: connect if over a target.
        const target = this.nearestCandidate(e.clientX, e.clientY)
        const from = g.from
        this.cancelGesture()
        if (target) callbacks.onLink(from, target)
        return
      }
      if (g.type === 'press-orbit') {
        this.gesture = { type: 'none' }
        // A click (not a rotation) on the base or scenery opens its menu.
        if (g.key && Math.hypot(e.clientX - g.x, e.clientY - g.y) <= DRAG_THRESHOLD) {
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
      if (e.key === 'Escape' && (this.gesture.type === 'link' || this.gesture.type === 'hold')) this.cancelGesture()
    }
    // Plain scrolling scrolls the page; Ctrl/⌘ + scroll (and trackpad pinch) zooms.
    const onWheel = (e: WheelEvent) => {
      this.controls.enableZoom = e.ctrlKey || e.metaKey
    }

    // Capture phase on the container, so a press on a part disables the orbit before OrbitControls sees it.
    this.container.addEventListener('pointerdown', onDown, { capture: true })
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointerleave', onLeave)
    this.container.addEventListener('wheel', onWheel, { capture: true, passive: true })
    window.addEventListener('keydown', onKey)
    this.cleanups.push(() => {
      this.container.removeEventListener('pointerdown', onDown, { capture: true })
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      this.container.removeEventListener('wheel', onWheel, { capture: true })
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

    // Redraw in the new colours when the theme changes.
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

  private startLink(from: string, clicked: boolean) {
    this.gesture = { type: 'link', from, clicked }
    this.candidates = new Map(this.options.callbacks.targetsForLink(from).map((t) => [t.key, t.free]))
    this.options.callbacks.onLinking(from)
    this.options.callbacks.onHover(null, null)
    this.paint()
  }

  private pointerOnPlane(e: PointerEvent, y: number): THREE.Vector3 | null {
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
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }
}

export type { AnchorKind }
