// A three.js viewer for one kit: orbit camera, slow spin, named views, side jumps,
// theme-aware colours, and no work while off screen. Ported from the "Butter Bot 3D" artifact.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { type Angle, type Side } from './kitSlugs'
import { ModelBuilder, disposeTree, readPalette } from './parts'
import { type KitDefinition, type KitView } from './types'

export type KitViewerOptions = {
  reducedMotion: boolean
  /** Called when the camera angle's name changes (for the HUD) */
  onAngle?: (angle: Angle) => void
}

const SIDE_ANGLES: Record<Side, [yaw: number, pitch: number]> = {
  front: [0, 0.12],
  right: [Math.PI / 2, 0.12],
  back: [Math.PI, 0.12],
  left: [-Math.PI / 2, 0.12],
  top: [0.0001, Math.PI / 2 - 0.001],
  bottom: [0.0001, -Math.PI / 2 + 0.001],
}

const AROUND: Angle[] = ['front', 'frontRight', 'right', 'backRight', 'back', 'backLeft', 'left', 'frontLeft']

type Tween = {
  from: { theta: number; phi: number; radius: number }
  to: { theta: number; phi: number; radius: number }
  start: number
  duration: number
}

const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)

export class KitViewer {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(28, 1.6, 10, 20000)
  private readonly controls: OrbitControls
  private root: THREE.Group | null = null
  private view: KitView
  private tween: Tween | null = null
  private frame = 0
  private visible = true
  private angle: Angle | null = null
  private readonly cleanups: (() => void)[] = []
  private readonly container: HTMLElement
  private readonly kit: KitDefinition
  private readonly options: KitViewerOptions

  constructor(container: HTMLElement, kit: KitDefinition, options: KitViewerOptions) {
    this.container = container
    this.kit = kit
    this.options = options
    // Throws when WebGL is unavailable; the caller shows the fallback.
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const canvas = this.renderer.domElement
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'kit-stage__canvas'
    container.prepend(canvas)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minDistance = 400
    this.controls.maxDistance = 5000
    this.controls.autoRotate = !options.reducedMotion
    this.controls.autoRotateSpeed = 1.6
    this.controls.enableZoom = false

    // Lights. Intensities are multiplied by π to match the artifact (three r128 lighting).
    const palette = readPalette()
    this.scene.add(new THREE.HemisphereLight('white', new THREE.Color(palette.muted), 0.78 * Math.PI))
    const sun = new THREE.DirectionalLight('white', 0.5 * Math.PI)
    sun.position.set(300, 800, 600)
    this.scene.add(sun)
    const rim = new THREE.DirectionalLight('white', 0.18 * Math.PI)
    rim.position.set(-500, -200, -600)
    this.scene.add(rim)

    this.view = kit.views[0]
    this.build()
    this.resetCamera()
    this.listen()
    this.start()
  }

  get spinning() {
    return this.controls.autoRotate
  }

  setSpin(on: boolean) {
    this.controls.autoRotate = on
  }

  /** Switches to another named view, e.g. 'robot'. */
  show(viewId: string) {
    const view = this.kit.views.find((v) => v.id === viewId)
    if (!view || view === this.view) return
    this.view = view
    this.tween = null
    this.build()
    this.resetCamera()
  }

  /** Turns the camera to look at one side of the model. */
  jumpTo(side: Side) {
    this.setSpin(false)
    const [yaw, pitch] = SIDE_ANGLES[side]
    const offset = this.camera.position.clone().sub(this.controls.target)
    const sph = new THREE.Spherical().setFromVector3(offset)
    let theta = yaw
    while (theta - sph.theta > Math.PI) theta -= 2 * Math.PI
    while (theta - sph.theta < -Math.PI) theta += 2 * Math.PI
    this.tween = {
      from: { theta: sph.theta, phi: sph.phi, radius: sph.radius },
      to: { theta, phi: Math.PI / 2 - pitch, radius: this.view.dist },
      start: performance.now(),
      duration: this.options.reducedMotion ? 1 : 700,
    }
  }

  resetCamera() {
    this.tween = null
    const { target, dist, yaw, pitch } = this.view
    const [x, y, z] = target
    this.camera.position.set(
      x + dist * Math.sin(yaw) * Math.cos(pitch),
      y + dist * Math.sin(pitch),
      z + dist * Math.cos(yaw) * Math.cos(pitch),
    )
    this.controls.target.set(x, y, z)
    this.controls.update()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.cleanups.forEach((fn) => fn())
    this.controls.dispose()
    if (this.root) disposeTree(this.root)
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  /** (Re)builds the models in the current theme colours. */
  private build() {
    if (this.root) {
      this.scene.remove(this.root)
      disposeTree(this.root)
    }
    this.root = this.kit.build(this.view.id, new ModelBuilder(readPalette()))
    this.scene.add(this.root)
  }

  private listen() {
    const canvas = this.renderer.domElement

    // Plain scrolling scrolls the page; Ctrl/⌘ + scroll (and trackpad pinch) zooms.
    const onWheel = (e: WheelEvent) => {
      this.controls.enableZoom = e.ctrlKey || e.metaKey
    }
    // Two-finger pinch on touch screens zooms.
    const onPointerDown = (e: PointerEvent) => {
      this.tween = null
      if (e.pointerType === 'touch') this.controls.enableZoom = true
    }
    this.container.addEventListener('wheel', onWheel, { capture: true, passive: true })
    canvas.addEventListener('pointerdown', onPointerDown)
    this.cleanups.push(() => {
      this.container.removeEventListener('wheel', onWheel, { capture: true })
      canvas.removeEventListener('pointerdown', onPointerDown)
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

    // Don't render while off screen or in a hidden tab.
    const intersection = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      this.start()
    })
    intersection.observe(this.container)
    const onVisibility = () => this.start()
    document.addEventListener('visibilitychange', onVisibility)
    this.cleanups.push(() => {
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    })

    // Rebuild in the new colours when the theme changes, keeping the camera.
    const rebuild = () => {
      const position = this.camera.position.clone()
      this.build()
      this.camera.position.copy(position)
      this.controls.update()
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', rebuild)
    const themeObserver = new MutationObserver(rebuild)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    this.cleanups.push(() => {
      media.removeEventListener('change', rebuild)
      themeObserver.disconnect()
    })
  }

  private start() {
    cancelAnimationFrame(this.frame)
    if (this.visible && !document.hidden) this.frame = requestAnimationFrame(this.loop)
  }

  private loop = (now: number) => {
    if (this.tween) {
      const { from, to, start, duration } = this.tween
      const k = Math.min(1, (now - start) / duration)
      const e = easeInOut(k)
      const phi = Math.min(Math.max(from.phi + (to.phi - from.phi) * e, 0.0005), Math.PI - 0.0005)
      const sph = new THREE.Spherical(from.radius + (to.radius - from.radius) * e, phi, from.theta + (to.theta - from.theta) * e)
      this.camera.position.copy(new THREE.Vector3().setFromSpherical(sph).add(this.controls.target))
      if (k >= 1) this.tween = null
    }
    this.controls.update()
    this.reportAngle()
    this.renderer.render(this.scene, this.camera)
    this.frame = requestAnimationFrame(this.loop)
  }

  private reportAngle() {
    const yaw = ((this.controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360
    const pitch = 90 - (this.controls.getPolarAngle() * 180) / Math.PI
    const angle: Angle = pitch > 60 ? 'top' : pitch < -60 ? 'bottom' : AROUND[Math.round(yaw / 45) % 8]
    if (angle !== this.angle) {
      this.angle = angle
      this.options.onAngle?.(angle)
    }
  }
}
