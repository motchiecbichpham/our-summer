import * as THREE from 'three'

export const PALETTE_TOKENS = {
  raised: '--color-3d-raised',
  'line-strong': '--color-3d-line-strong',
  ink: '--color-3d-ink',
  'ink-2': '--color-3d-ink-2',
  muted: '--color-3d-muted',
  green: '--color-3d-green',
  'green-2': '--color-3d-green-2',
  'green-3': '--color-3d-green-3',
  violet: '--color-3d-violet',
  mint: '--color-3d-mint',
  sand: '--color-3d-sand',
  amber: '--color-3d-amber',
  blue: '--color-3d-blue',
  red: '--color-3d-red',
  'red-ink': '--color-3d-red-ink',
  rust: '--color-3d-rust',
  tread: '--color-3d-tread',
  lens: '--color-3d-lens',
  glass: '--color-3d-glass',
  pcb: '--color-3d-pcb',
  mat: '--color-3d-mat',
  gold: '--color-3d-gold',
  error: '--color-3d-error',
  glow: '--color-3d-glow',
  liquid: '--color-3d-liquid',
  foam: '--color-3d-foam',
  powder: '--color-3d-powder',
  lava: '--color-3d-lava',
  wood: '--color-3d-wood',
} as const

export type PaletteKey = keyof typeof PALETTE_TOKENS
export type Palette = Record<PaletteKey, string>

export function readPalette(root: HTMLElement = document.documentElement): Palette {
  const style = getComputedStyle(root)
  const palette = {} as Palette
  for (const key of Object.keys(PALETTE_TOKENS) as PaletteKey[]) {
    palette[key] = style.getPropertyValue(PALETTE_TOKENS[key]).trim()
  }
  return palette
}

export type Face = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom'

export type Part = {
  group: THREE.Group
  cx: number
  cy: number
  cz: number
  w: number
  h: number
  d: number
  mesh?: THREE.Mesh
}

type Frame = { o: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3; n: THREE.Vector3 }

const FONT = '"JetBrains Mono", ui-monospace, monospace'

export class ModelBuilder {
  private materials = new Map<string, THREE.Material>()
  readonly palette: Palette

  constructor(palette: Palette) {
    this.palette = palette
  }

  color(key: PaletteKey) {
    return new THREE.Color(this.palette[key])
  }

  mat(key: PaletteKey) {
    let m = this.materials.get(key)
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: this.color(key) })
      this.materials.set(key, m)
    }
    return m
  }

  ownMat(key: PaletteKey) {
    return new THREE.MeshLambertMaterial({ color: this.color(key) })
  }

  private edgeMat() {
    let m = this.materials.get('__edge')
    if (!m) {
      m = new THREE.LineBasicMaterial({ color: this.color('ink') })
      this.materials.set('__edge', m)
    }
    return m
  }

  outline(mesh: THREE.Mesh, angle = 30) {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, angle), this.edgeMat()))
  }

  part(group: THREE.Group, cx: number, cy: number, cz: number, w: number, h: number, d: number, color: PaletteKey, own = false): Part {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), own ? this.ownMat(color) : this.mat(color))
    mesh.position.set(cx, -cy, cz)
    this.outline(mesh)
    group.add(mesh)
    return { group, cx, cy, cz, w, h, d, mesh }
  }

  cylZ(group: THREE.Group, cx: number, cy: number, z0: number, dia: number, h: number, color: PaletteKey, own = false, seg = 40) {
    const geometry = new THREE.CylinderGeometry(dia / 2, dia / 2, h, seg)
    geometry.rotateX(Math.PI / 2)
    const mesh = new THREE.Mesh(geometry, own ? this.ownMat(color) : this.mat(color))
    mesh.position.set(cx, -cy, z0 + h / 2)
    this.outline(mesh, 40)
    group.add(mesh)
    return mesh
  }

  private faceFrame(p: Part, face: Face): Frame {
    const { cx, cy, cz, w, h, d } = p
    const frames: Record<Face, [number[], number[], number[], number[]]> = {
      front: [[cx - w / 2, cy - h / 2, cz + d / 2], [1, 0, 0], [0, 1, 0], [0, 0, 1]],
      back: [[cx + w / 2, cy - h / 2, cz - d / 2], [-1, 0, 0], [0, 1, 0], [0, 0, -1]],
      right: [[cx + w / 2, cy - h / 2, cz + d / 2], [0, 0, -1], [0, 1, 0], [1, 0, 0]],
      left: [[cx - w / 2, cy - h / 2, cz - d / 2], [0, 0, 1], [0, 1, 0], [-1, 0, 0]],
      top: [[cx - w / 2, cy - h / 2, cz - d / 2], [1, 0, 0], [0, 0, 1], [0, -1, 0]],
      bottom: [[cx - w / 2, cy + h / 2, cz + d / 2], [1, 0, 0], [0, 0, -1], [0, 1, 0]],
    }
    const [o, u, v, n] = frames[face]
    const toVec = (a: number[]) => new THREE.Vector3(a[0], -a[1], a[2])
    return { o: toVec(o), u: toVec(u), v: toVec(v), n: toVec(n) }
  }

  private place(p: Part, face: Face, x: number, y: number, w: number, h: number, depth: number, obj: THREE.Object3D) {
    const f = this.faceFrame(p, face)
    const pos = f.o
      .clone()
      .addScaledVector(f.u, x + w / 2)
      .addScaledVector(f.v, y + h / 2)
      .addScaledVector(f.n, depth / 2 + 0.3)
    obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.u, f.v.clone().negate(), f.n))
    obj.position.copy(pos)
    p.group.add(obj)
    return obj
  }

  rect(p: Part, face: Face, x: number, y: number, w: number, h: number, color: PaletteKey, depth = 1.5, line = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), this.mat(color))
    if (line) this.outline(mesh)
    return this.place(p, face, x, y, w, h, depth, mesh)
  }

  disc(p: Part, face: Face, x: number, y: number, dia: number, color: PaletteKey, depth = 1.5, line = true) {
    const geometry = new THREE.CylinderGeometry(dia / 2, dia / 2, depth, 36)
    geometry.rotateX(Math.PI / 2)
    const mesh = new THREE.Mesh(geometry, this.mat(color))
    if (line) this.outline(mesh, 40)
    return this.place(p, face, x, y, dia, dia, depth, mesh)
  }

  canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, scale = 6) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(w * scale)
    canvas.height = Math.ceil(h * scale)
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(scale, scale)
      draw(ctx, w, h)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }

  paint(p: Part, face: Face, x: number, y: number, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: this.canvasTexture(w, h, draw), transparent: true, depthWrite: false }),
    )
    return this.place(p, face, x, y, w, h, 0.4, mesh)
  }

  text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: PaletteKey, weight = 700, align: CanvasTextAlign = 'center') {
    ctx.font = `${weight} ${size}px ${FONT}`
    ctx.fillStyle = this.palette[color]
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillText(s, x, y)
  }

  label(p: Part, face: Face, x: number, y: number, w: number, h: number, s: string, size: number, color: PaletteKey = 'ink', weight = 700) {
    return this.paint(p, face, x, y, w, h, (ctx) => this.text(ctx, s, w / 2, h / 2, size, color, weight))
  }

  screws(p: Part, face: Face, W: number, H: number, inset = 6, d = 6) {
    for (const [x, y] of [
      [inset, inset],
      [W - inset - d, inset],
      [inset, H - inset - d],
      [W - inset - d, H - inset - d],
    ]) {
      this.disc(p, face, x, y, d, 'line-strong', 1)
    }
  }

  floorShadow(group: THREE.Group, y: number, rx: number, rz: number) {
    const ink = this.color('ink')
    const rgba = (a: number) => `rgba(${Math.round(ink.r * 255)}, ${Math.round(ink.g * 255)}, ${Math.round(ink.b * 255)}, ${a})`
    const texture = this.canvasTexture(
      64,
      64,
      (ctx) => {
        const gradient = ctx.createRadialGradient(32, 32, 3, 32, 32, 32)
        gradient.addColorStop(0, rgba(0.22))
        gradient.addColorStop(1, rgba(0))
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, 64, 64)
      },
      4,
    )
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(rx * 2, rz * 2),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    group.add(mesh)
  }
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    mesh.geometry?.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
    for (const material of materials) {
      const map = (material as THREE.MeshBasicMaterial).map
      map?.dispose()
      material.dispose()
    }
  })
}
