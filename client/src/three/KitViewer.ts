// A three.js viewer for the devices of one kit: one device at a time, auto-framed, with orbit camera,
// slow spin, side jumps and still snapshots for thumbnails. Colours follow the theme tokens, and
// nothing renders while off screen. Ported from the "Our Summer device library" design artifact.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { type Angle, type Side } from './kitSlugs'
import { ModelBuilder, disposeTree, readPalette } from './parts'
import { type KitDefinition } from './types'

export type KitViewerOptions = {
  reducedMotion: boolean
  /** Called when the camera angle's name changes (for the view label) */
  onAngle?: (angle: Angle) => void
  /** Called after the theme changed and the scene was redrawn, so snapshots can be retaken */
  onThemeChange?: () => void
}

export const SIDE_ANGLES: Record<Side, [yaw: number, pitch: number]> = {
  front: [0, 0.08],
  right: [Math.PI / 2, 0.08],
  back: [Math.PI, 0.08],
  left: [-Math.PI / 2, 0.08],
  top: [0.0001, Math.PI / 2 - 0.002],
  bottom: [0.0001, -Math.PI / 2 + 0.002],
}

const DEFAULT_YAW = 0.6
const DEFAULT_PITCH = 0.32
export const FOV = 28
const AROUND: Angle[] = ['front', 'frontRight', 'right', 'backRight', 'back', 'backLeft', 'left', 'frontLeft']

export type Framing = { center: THREE.Vector3; dist: number }

type Tween = {
  from: { theta: number; phi: number; radius: number }
  to: { theta: number; phi: number; radius: number }
  start: number
  duration: number
}

const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)

export function makeScene(palette: ReturnType<typeof readPalette>) {
  // Intensities are multiplied by π to match the artifact (three r128 lighting).
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight('white', new THREE.Color(palette.muted), 0.8 * Math.PI))
  const sun = new THREE.DirectionalLight('white', 0.5 * Math.PI)
  sun.position.set(300, 800, 600)
  scene.add(sun)
  const rim = new THREE.DirectionalLight('white', 0.2 * Math.PI)
  rim.position.set(-500, -200, -600)
  scene.add(rim)
  return scene
}

/** Camera distance that fits the whole object, whatever its size. */
export function frameOf(object: THREE.Object3D): Framing {
  const box = new THREE.Box3().setFromObject(object)
  const radius = box.getSize(new THREE.Vector3()).length() / 2
  return {
    center: box.getCenter(new THREE.Vector3()),
    dist: (radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.02,
  }
}

export function aim(camera: THREE.PerspectiveCamera, framing: Framing, yaw: number, pitch: number) {
  const { center, dist } = framing
  camera.position.set(
    center.x + dist * Math.sin(yaw) * Math.cos(pitch),
    center.y + dist * Math.sin(pitch),
    center.z + dist * Math.cos(yaw) * Math.cos(pitch),
  )
  camera.lookAt(center)
}

export class KitViewer {
  private readonly renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private readonly camera = new THREE.PerspectiveCamera(FOV, 4 / 3, 1, 20000)
  private readonly controls: OrbitControls
  private current: { slug: string; group: THREE.Group; framing: Framing } | null = null
  private snapper: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera } | null = null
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
    canvas.className = 'device-view__canvas'
    container.prepend(canvas)

    this.scene = makeScene(readPalette())
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.autoRotate = !options.reducedMotion
    this.controls.autoRotateSpeed = 2
    this.controls.enableZoom = false

    this.listen()
    this.start()
  }

  get spinning() {
    return this.controls.autoRotate
  }

  hasModel(slug: string) {
    return slug in this.kit.devices
  }

  setSpin(on: boolean) {
    this.controls.autoRotate = on
  }

  /** Shows one device. Returns false when it has no model (the view stays empty). */
  showDevice(slug: string): boolean {
    this.clearCurrent()
    const device = this.kit.devices[slug]
    if (!device) return false
    const group = device.build(new ModelBuilder(readPalette()))
    this.scene.add(group)
    this.current = { slug, group, framing: frameOf(group) }
    this.resetCamera()
    return true
  }

  resetCamera() {
    if (!this.current) return
    this.tween = null
    const device = this.kit.devices[this.current.slug]
    const { framing } = this.current
    aim(this.camera, framing, device?.yaw ?? DEFAULT_YAW, device?.pitch ?? DEFAULT_PITCH)
    this.controls.target.copy(framing.center)
    this.controls.minDistance = framing.dist * 0.35
    this.controls.maxDistance = framing.dist * 3
    this.controls.update()
  }

  /** Turns the camera to look at one side of the device. */
  jumpTo(side: Side) {
    if (!this.current) return
    this.setSpin(false)
    const [yaw, pitch] = SIDE_ANGLES[side]
    const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target))
    let theta = yaw
    while (theta - sph.theta > Math.PI) theta -= 2 * Math.PI
    while (theta - sph.theta < -Math.PI) theta += 2 * Math.PI
    this.tween = {
      from: { theta: sph.theta, phi: sph.phi, radius: sph.radius },
      to: { theta, phi: Math.PI / 2 - pitch, radius: this.current.framing.dist },
      start: performance.now(),
      duration: this.options.reducedMotion ? 1 : 700,
    }
  }

  /**
   * A still PNG of a device from an angle, for thumbnails and the six-sides strip.
   * Uses the device's own starting angle when yaw/pitch are omitted. Null when it has no model.
   */
  snapshot(slug: string, width: number, height: number, yaw?: number, pitch?: number): string | null {
    const device = this.kit.devices[slug]
    if (!device) return null
    if (!this.snapper) {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      renderer.setPixelRatio(1)
      this.snapper = { renderer, scene: makeScene(readPalette()), camera: new THREE.PerspectiveCamera(FOV, 1, 1, 20000) }
    }
    const { renderer, scene, camera } = this.snapper
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const group = device.build(new ModelBuilder(readPalette()))
    scene.add(group)
    aim(camera, frameOf(group), yaw ?? device.yaw ?? DEFAULT_YAW, pitch ?? device.pitch ?? DEFAULT_PITCH)
    renderer.render(scene, camera)
    scene.remove(group)
    disposeTree(group)
    return renderer.domElement.toDataURL('image/png')
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.cleanups.forEach((fn) => fn())
    this.controls.dispose()
    this.clearCurrent()
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.snapper?.renderer.dispose()
  }

  private clearCurrent() {
    if (!this.current) return
    this.scene.remove(this.current.group)
    disposeTree(this.current.group)
    this.current = null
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

    // Redraw in the new colours when the theme changes, keeping the camera.
    const retheme = () => {
      const palette = readPalette()
      const slug = this.current?.slug
      const position = this.camera.position.clone()
      const target = this.controls.target.clone()
      this.clearCurrent()
      this.scene = makeScene(palette)
      if (this.snapper) this.snapper.scene = makeScene(palette)
      if (slug) {
        this.showDevice(slug)
        this.camera.position.copy(position)
        this.controls.target.copy(target)
        this.controls.update()
      }
      this.options.onThemeChange?.()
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
