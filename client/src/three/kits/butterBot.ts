// CircuitMess Butter Bot, built from simple shapes. Ported from the "Butter Bot 3D" design artifact,
// without its module tray and plug-in animation (those belong to the practice).
// Labels are neutral: no quotes from the show the kit is themed on.
import * as THREE from 'three'
import { type ModelBuilder, type PaletteKey } from '../parts'
import { type KitAnchor, type KitDefinition } from '../types'

const MODULES: { name: string; tone: PaletteKey; id: 'led' | 'temp' | 'gas' | 'pir' | 'ir' | 'perf' }[] = [
  { id: 'led', name: 'LED', tone: 'green' },
  { id: 'temp', name: 'Temp · Humidity', tone: 'blue' },
  { id: 'gas', name: 'Gas · CO₂', tone: 'sand' },
  { id: 'pir', name: 'Motion · PIR', tone: 'violet' },
  { id: 'ir', name: 'IR remote', tone: 'amber' },
  { id: 'perf', name: 'Perf board', tone: 'mint' },
]

function buildRobot(b: ModelBuilder, withShadow = true) {
  const g = new THREE.Group()
  for (const s of [-1, 1]) {
    const t = b.part(g, s * 100, 229, 0, 46, 62, 124, 'tread')
    for (const face of ['front', 'back'] as const) for (let i = 0; i < 4; i++) b.rect(t, face, 0, 8 + i * 14, 46, 3, 'muted', 1, false)
    for (const face of ['top', 'bottom'] as const) for (let i = 0; i < 10; i++) b.rect(t, face, 0, 6 + i * 12, 46, 3, 'muted', 1, false)
    const outer = s < 0 ? 'left' : 'right'
    const inner = s < 0 ? 'right' : 'left'
    for (let i = 0; i < 7; i++) b.rect(t, outer, 10 + i * 17, 0, 3, 62, 'muted', 1, false)
    b.disc(t, outer, 44, 13, 36, 'line-strong', 3)
    b.disc(t, outer, 56, 25, 12, 'ink-2', 5)
    b.disc(t, inner, 50, 19, 24, 'line-strong', 2)
  }
  const base = b.part(g, 0, 228, 0, 154, 48, 100, 'raised')
  b.rect(base, 'front', 64, 26, 26, 8, 'ink-2', 1)
  b.rect(base, 'front', 0, 14, 154, 1.5, 'line-strong', 0.6, false)
  b.rect(base, 'back', 18, 19, 24, 13, 'raised', 2)
  b.rect(base, 'back', 21, 21, 9, 9, 'ink-2', 4, false)
  b.label(base, 'back', 14, 3, 32, 12, 'PWR', 6, 'muted')
  b.disc(base, 'back', 52, 21, 9, 'green-3', 2)
  b.label(base, 'back', 42, 3, 30, 12, 'CHG', 6, 'muted')
  for (let i = 0; i < 4; i++) b.rect(base, 'back', 96, 12 + i * 7, 44, 3, 'ink-2', 0.8, false)
  b.rect(base, 'bottom', 30, 18, 94, 64, 'sand', 2)
  b.label(base, 'bottom', 30, 40, 94, 20, 'LI-ION 3.7V', 7, 'ink-2')
  b.screws(base, 'bottom', 154, 100)
  b.disc(base, 'bottom', 71, 4, 12, 'ink-2', 6)
  for (const face of ['left', 'right'] as const) for (let i = 0; i < 3; i++) b.rect(base, face, 30, 14 + i * 8, 40, 3, 'ink-2', 0.8, false)

  const neck = b.part(g, 0, 128, 0, 36, 152, 32, 'blue')
  b.rect(neck, 'back', 14, 10, 8, 132, 'ink-2', 1, false)
  b.disc(neck, 'front', 15, 138, 6, 'line-strong', 1)

  const head = b.part(g, 0, -25, 0, 150, 150, 140, 'raised')
  b.disc(head, 'front', 23, 23, 104, 'muted', 3)
  b.disc(head, 'front', 35, 35, 80, 'lens', 10)
  b.disc(head, 'front', 55, 55, 40, 'glass', 14)
  b.disc(head, 'front', 62, 60, 10, 'raised', 15, false)
  b.disc(head, 'front', 10, 98, 6, 'ink', 1, false)
  b.disc(head, 'front', 134, 98, 6, 'ink', 1, false)
  // Speaker grille on the back of the head
  b.rect(head, 'back', 20, 18, 110, 78, 'sand', 1.5)
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) b.disc(head, 'back', 34 + c * 13, 30 + r * 13, 5, 'ink-2', 2, false)
  b.label(head, 'back', 0, 100, 150, 16, 'BB-01', 10)
  b.label(head, 'back', 0, 116, 150, 14, 'HELLO, HUMAN', 7, 'muted')
  b.screws(head, 'back', 150, 150)
  for (const face of ['left', 'right'] as const) {
    for (let i = 0; i < 4; i++) b.rect(head, face, 40, 40 + i * 7, 60, 3, 'ink-2', 0.8, false)
    b.disc(head, face, 64, 100, 8, 'ink', 1, false)
    b.screws(head, face, 140, 150)
  }
  b.rect(head, 'bottom', 50, 46, 50, 48, 'sand', 1.5)
  b.screws(head, 'bottom', 150, 140)

  // Module port: edge-connector slot under the head, opening downward
  const port = b.part(g, 0, 57, 50, 56, 12, 20, 'ink-2')
  b.rect(port, 'bottom', 6, 7, 44, 6, 'lens', 1, false)
  for (let i = 0; i < 6; i++) b.rect(port, 'bottom', 9 + i * 7, 8, 3, 4, 'gold', 1.2, false)
  b.disc(port, 'front', 44, 3, 6, 'muted', 1.2, false)

  for (const s of [-1, 1]) {
    b.part(g, s * 86, -15, 0, 22, 26, 44, 'sand')
    b.part(g, s * 104, 70, 0, 18, 170, 26, 'blue')
    b.part(g, s * 84, 160, 0, 58, 12, 26, 'raised')
    b.part(g, s * 60, 147, 0, 10, 26, 26, 'raised')
  }
  b.part(g, -10, -107, 0, 56, 14, 28, 'raised')
  b.part(g, -22, -130, 0, 8, 32, 8, 'amber')
  b.part(g, 2, -130, 0, 8, 32, 8, 'rust')
  b.part(g, 52, -105, 30, 10, 10, 10, 'red-ink')
  if (withShadow) b.floorShadow(g, -262, 230, 160)
  return g
}

function buildController(b: ModelBuilder, withShadow = true) {
  const g = new THREE.Group()
  const p = b.part(g, 0, 0, 0, 230, 420, 22, 'pcb')
  b.rect(p, 'front', 40, 16, 74, 46, 'line-strong', 4)
  b.disc(p, 'front', 150, 22, 26, 'green-3', 4)
  b.rect(p, 'front', 46, 80, 138, 118, 'ink', 2)
  // Screen: live camera view
  b.paint(p, 'front', 55, 89, 120, 100, (ctx, w, h) => {
    ctx.fillStyle = b.palette.lens
    ctx.fillRect(0, 0, w, h)
    b.text(ctx, 'CAMERA', 8, 9, 7, 'green-3', 700, 'left')
    ctx.strokeStyle = b.palette['green-3']
    ctx.lineWidth = 1.5
    ctx.strokeRect(w / 2 - 22, 26, 44, 34)
    ctx.beginPath()
    ctx.arc(w / 2, 43, 9, 0, Math.PI * 2)
    ctx.stroke()
    b.text(ctx, 'HELLO', w / 2, 82, 7, 'green-3')
  })
  b.label(p, 'front', 55, 236, 30, 16, 'ON', 10)
  b.label(p, 'front', 138, 236, 34, 16, 'OFF', 10)
  b.rect(p, 'front', 95, 232, 40, 24, 'raised', 3)
  b.rect(p, 'front', 110, 236, 10, 16, 'muted', 8)
  b.label(p, 'front', 2, 262, 60, 14, 'MODE', 7)
  b.label(p, 'front', 160, 262, 60, 14, 'MUTE', 7)
  b.disc(p, 'front', 20, 282, 42, 'rust', 8)
  b.disc(p, 'front', 168, 282, 42, 'rust', 8)
  b.disc(p, 'front', 20, 342, 42, 'ink-2', 8)
  b.disc(p, 'front', 168, 342, 42, 'amber', 8)
  b.label(p, 'front', 12, 386, 60, 14, 'POKE', 7)
  b.label(p, 'front', 160, 386, 60, 14, 'SUMMON', 7)
  b.disc(p, 'front', 76, 300, 78, 'ink', 6)
  b.disc(p, 'front', 91, 315, 48, 'ink-2', 22)
  b.rect(p, 'front', 102, 404, 26, 8, 'ink-2', 1)
  for (const [x, y] of [
    [8, 8],
    [210, 8],
    [8, 400],
    [210, 400],
  ]) {
    b.disc(p, 'front', x, y, 12, 'raised', 0.8)
    b.disc(p, 'back', x, y, 12, 'raised', 0.8)
  }
  b.label(p, 'back', 0, 18, 230, 20, 'BUTTER BOT', 14, 'ink', 800)
  b.label(p, 'back', 0, 38, 230, 14, 'CONTROLLER · REV B', 8, 'ink-2')
  for (let i = 0; i < 5; i++) b.rect(p, 'back', 30 + i * 36, 72, 3, 100, 'green-2', 0.6, false)
  b.rect(p, 'back', 30, 170, 150, 3, 'green-2', 0.6, false)
  b.rect(p, 'back', 30, 190, 170, 170, 'ink-2', 6)
  for (let i = 0; i < 3; i++) {
    b.rect(p, 'back', 42 + i * 52, 202, 44, 146, 'amber', 14)
    b.label(p, 'back', 42 + i * 52, 210, 44, 18, i % 2 ? '−' : '+', 14)
    b.label(p, 'back', 42 + i * 52, 266, 44, 16, 'AA', 10, 'ink-2')
  }
  b.label(p, 'back', 0, 364, 230, 16, '3× AA · 4.5V', 9)
  b.rect(p, 'bottom', 102, 7, 26, 8, 'ink-2', 2)
  b.rect(p, 'top', 50, 6, 60, 10, 'line-strong', 4)
  b.disc(p, 'top', 150, 4, 13, 'green-3', 3)
  for (const face of ['left', 'right'] as const) b.rect(p, face, 9, 20, 4, 380, 'gold', 0.8, false)
  if (withShadow) b.floorShadow(g, -215, 200, 110)
  return g
}

function buildModule(b: ModelBuilder, m: (typeof MODULES)[number]) {
  const g = new THREE.Group()
  const board = b.part(g, 0, 0, 0, 96, 70, 4, 'pcb')
  const tab = b.part(g, 0, -43, 0, 40, 16, 4, 'pcb')
  for (const face of ['front', 'back'] as const) for (let i = 0; i < 6; i++) b.rect(tab, face, 3 + i * 6, 2, 4, 12, 'gold', 0.6, false)
  b.rect(board, 'front', 6, 55, 84, 11, m.tone, 0.8)
  b.label(board, 'front', 6, 55, 84, 11, m.name.toUpperCase(), 6.5, 'ink')
  b.disc(board, 'front', 4, 4, 7, 'raised', 0.6)
  b.disc(board, 'front', 85, 4, 7, 'raised', 0.6)
  b.label(board, 'back', 0, 8, 96, 14, m.name.toUpperCase(), 7, 'ink-2')
  b.rect(board, 'back', 34, 26, 28, 18, 'ink-2', 2)
  for (let i = 0; i < 4; i++) b.rect(board, 'back', 14 + i * 22, 48, 2.5, 14, 'green-2', 0.5, false)
  const Z = 2 // board front surface
  if (m.id === 'led') {
    for (let i = 0; i < 6; i++) b.part(g, -32 + (i % 3) * 32, -14 + Math.floor(i / 3) * 22, Z + 3, 16, 9, 6, 'raised')
    b.part(g, 38, 18, Z + 1, 8, 5, 2, 'ink-2')
  } else if (m.id === 'temp') {
    b.part(g, 0, -6, Z + 2, 18, 18, 4, 'ink-2')
    b.cylZ(g, 0, -6, Z + 4, 5, 0.8, 'line-strong')
    b.part(g, -28, -10, Z + 1, 10, 5, 2, 'ink-2')
    b.part(g, 28, -10, Z + 1, 10, 5, 2, 'ink-2')
    b.part(g, 28, 4, Z + 1, 8, 4, 2, 'sand')
  } else if (m.id === 'gas') {
    b.cylZ(g, 0, -4, Z, 46, 4, 'ink-2')
    b.cylZ(g, 0, -4, Z + 4, 42, 16, 'line-strong')
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(18, 40),
      new THREE.MeshBasicMaterial({
        map: b.canvasTexture(36, 36, (ctx) => {
          ctx.fillStyle = b.palette.muted
          ctx.beginPath()
          ctx.arc(18, 18, 18, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = b.palette['line-strong']
          ctx.lineWidth = 0.6
          for (let i = 2; i < 36; i += 2.4) {
            ctx.beginPath()
            ctx.moveTo(i, 0)
            ctx.lineTo(i, 36)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(0, i)
            ctx.lineTo(36, i)
            ctx.stroke()
          }
        }),
      }),
    )
    mesh.position.set(0, 4, Z + 20.3)
    g.add(mesh)
  } else if (m.id === 'pir') {
    b.cylZ(g, 0, -4, Z, 40, 5, 'ink')
    const dome = new THREE.Mesh(new THREE.SphereGeometry(17, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), b.mat('raised'))
    dome.rotation.x = Math.PI / 2
    dome.position.set(0, 4, Z + 5)
    b.outline(dome, 60)
    g.add(dome)
    b.part(g, 36, 16, Z + 1, 8, 5, 2, 'ink-2')
  } else if (m.id === 'ir') {
    b.part(g, -20, -6, Z + 4, 16, 18, 8, 'ink')
    const receiver = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), b.mat('ink'))
    receiver.rotation.x = Math.PI / 2
    receiver.position.set(-20, 6, Z + 8)
    g.add(receiver)
    b.cylZ(g, 20, -6, Z, 10, 12, 'blue')
    const tip = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), b.mat('blue'))
    tip.rotation.x = Math.PI / 2
    tip.position.set(20, 6, Z + 12)
    g.add(tip)
    b.part(g, 0, 16, Z + 1, 10, 5, 2, 'ink-2')
  } else {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) b.cylZ(g, -36 + c * 9, -26 + r * 8, Z, 4.5, 0.8, 'line-strong', false, 12)
    b.label(board, 'front', 6, 44, 84, 9, 'IO1 IO2 IO3 SDA SCL', 5.5, 'ink-2')
  }
  return g
}

function buildPanel(b: ModelBuilder, withShadow = true) {
  const g = new THREE.Group()
  const frame: [number, number, number, number][] = [
    [0, -170, 560, 20],
    [0, 170, 560, 20],
    [-270, 0, 20, 360],
    [270, 0, 20, 360],
    [-85, 0, 10, 320],
    [85, 0, 10, 320],
  ]
  for (const [x, y, w, h] of frame) {
    const p = b.part(g, x, y, 0, w, h, 4, 'pcb')
    if (y === -170) {
      b.label(p, 'front', 150, 3, 260, 14, 'EXPANSION MODULES · SNAP OUT', 8, 'ink-2')
      b.label(p, 'back', 150, 3, 260, 14, 'BREAK OUT ALL', 8, 'ink-2')
    }
  }
  MODULES.forEach((m, i) => {
    const col = i % 3
    const row = Math.floor(i / 3)
    const mg = buildModule(b, m)
    mg.position.set(-170 + col * 170, -(-68 + row * 160), 0)
    g.add(mg)
    // snap-off bridges
    b.part(g, -170 + col * 170 - 64, -68 + row * 160, 0, 32, 4, 4, 'pcb')
    b.part(g, -170 + col * 170 + 64, -68 + row * 160, 0, 32, 4, 4, 'pcb')
  })
  if (withShadow) b.floorShadow(g, -230, 330, 140)
  return g
}

function buildMat(b: ModelBuilder) {
  const g = new THREE.Group()
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1700, 12, 1100), b.mat('mat'))
  slab.position.y = -6
  b.outline(slab)
  g.add(slab)
  const top = { group: g, cx: 0, cy: 6, cz: 0, w: 1700, h: 12, d: 1100 }
  for (let i = 0; i < 6; i++) b.rect(top, 'top', 60 + i * 120, 40, 100, 70, 'green-2', 1, false)
  for (let i = 0; i < 12; i++) b.rect(top, 'top', 60 + i * 60, 140, 40, 24, 'green-2', 1, false)
  b.label(top, 'top', 1250, 40, 400, 30, 'BUTTER BOT · WORK MAT', 16, 'ink-2', 800)
  return g
}

function buildWholeKit(b: ModelBuilder) {
  const root = new THREE.Group()
  root.add(buildMat(b))
  const robot = buildRobot(b, false)
  robot.position.set(-480, 262, -180)
  robot.rotation.y = 0.35
  root.add(robot)
  const controller = buildController(b, false)
  controller.rotation.x = -Math.PI / 2
  controller.rotation.z = 0.25
  controller.position.set(-20, 12, 260)
  root.add(controller)
  const panel = buildPanel(b, false)
  panel.rotation.x = -Math.PI / 2
  panel.rotation.z = -0.12
  panel.position.set(470, 3, 40)
  root.add(panel)

  // Bluetooth link between controller and robot
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-20, 30, 120),
    new THREE.Vector3(-260, 520, 0),
    new THREE.Vector3(-440, 300, -150),
  )
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
    new THREE.LineDashedMaterial({ color: b.color('rust'), dashSize: 14, gapSize: 10 }),
  )
  line.computeLineDistances()
  root.add(line)
  const tag = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: b.canvasTexture(
        150,
        30,
        (ctx, w, h) => {
          ctx.fillStyle = b.palette.raised
          ctx.strokeStyle = b.palette['ink-2']
          ctx.lineWidth = 1.3
          ctx.beginPath()
          ctx.rect(1, 1, w - 2, h - 2)
          ctx.fill()
          ctx.stroke()
          b.text(ctx, 'BLUETOOTH LINK', w / 2, h / 2, 10, 'ink')
        },
        4,
      ),
      depthTest: false,
    }),
  )
  tag.scale.set(170, 34, 1)
  tag.position.copy(curve.getPoint(0.45)).add(new THREE.Vector3(60, 90, 80))
  root.add(tag)
  return root
}

// ---------- The simulation (docs/specs/practice-simulation.md) ----------
// Anchors are provisional, like the Hanoi goal facts: check them against the photo of the finished build.

const MODULE_ANCHORS: KitAnchor[] = [
  { id: 'port', kind: 'port', position: [34, -17, 3], normal: [0, 0, 1] },
  { id: 'pin-a', kind: 'pin', position: [-40, -17, 3], normal: [0, 0, 1] },
  { id: 'pin-b', kind: 'pin', position: [-32, -17, 3], normal: [0, 0, 1] },
  { id: 'screw', kind: 'screw', position: [40, 28, 3], normal: [0, 0, 1] },
]

const ROBOT_ANCHORS: KitAnchor[] = [
  // The module port under the head opens downward.
  { id: 'slot-1', kind: 'slot', position: [0, -63, 50], normal: [0, -1, 0] },
  { id: 'spot-left', kind: 'spot', position: [-75, 64, 0], normal: [-1, 0, 0] },
  { id: 'spot-right', kind: 'spot', position: [75, 64, 0], normal: [1, 0, 0] },
  { id: 'spot-top', kind: 'spot', position: [0, 100, -45], normal: [0, 1, 0] },
  { id: 'mount-back', kind: 'mount', position: [0, 25, -70], normal: [0, 0, -1] },
  { id: 'connector-front', kind: 'connector', position: [0, -228, 50], normal: [0, 0, 1] },
  { id: 'port-1', kind: 'port', position: [-20, -222, -51], normal: [0, 0, -1] },
  { id: 'port-2', kind: 'port', position: [-45, -222, -51], normal: [0, 0, -1] },
  { id: 'pin-1', kind: 'pin', position: [45, -204, 30], normal: [0, 1, 0] },
  { id: 'pin-2', kind: 'pin', position: [60, -204, 30], normal: [0, 1, 0] },
  { id: 'power', kind: 'button', position: [47, -235, -51], normal: [0, 0, -1] },
]

const SPEAKER_ANCHORS: KitAnchor[] = [
  { id: 'screw-1', kind: 'screw', position: [45, 30, 7], normal: [0, 0, 1] },
  { id: 'latch', kind: 'latch', position: [-45, 30, 7], normal: [0, 0, 1] },
  { id: 'plug', kind: 'plug', position: [0, -39, 0], normal: [0, -1, 0] },
]

/** The speaker as a loose part: the grille plate that sits on the back of the head. */
function buildSpeakerPiece(b: ModelBuilder) {
  const g = new THREE.Group()
  const plate = b.part(g, 0, 0, 0, 110, 78, 12, 'sand')
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) b.disc(plate, 'front', 14 + c * 13, 12 + r * 13, 5, 'ink-2', 2, false)
  b.disc(plate, 'front', 96, 3, 7, 'line-strong', 1)
  b.rect(plate, 'front', 6, 3, 14, 6, 'muted', 1.5)
  b.part(g, 0, 42, 0, 10, 8, 8, 'ink-2')
  return g
}

/** The module panel as scenery: the frame with its six slots (the modules are parts of their own). */
function buildPanelFrame(b: ModelBuilder) {
  const g = new THREE.Group()
  for (const [x, y, w, h] of [
    [0, -170, 560, 20],
    [0, 170, 560, 20],
    [-270, 0, 20, 360],
    [270, 0, 20, 360],
    [-85, 0, 10, 320],
    [85, 0, 10, 320],
  ] as const) {
    const p = b.part(g, x, y, 0, w, h, 4, 'pcb')
    if (y === -170) b.label(p, 'front', 150, 3, 260, 14, 'EXPANSION MODULES · SNAP OUT', 8, 'ink-2')
  }
  return g
}

const PANEL_SLOTS: KitAnchor[] = MODULES.map((m, i) => ({
  id: `slot-${m.id}`,
  kind: 'slot',
  position: [-170 + (i % 3) * 170, 68 - Math.floor(i / 3) * 160, 0],
}))

const moduleOf = (id: (typeof MODULES)[number]['id']) => (b: ModelBuilder) => {
  const m = MODULES.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown module ${id}`)
  return buildModule(b, m)
}

export const butterBot: KitDefinition = {
  slug: 'butter-bot',
  // Catalogue devices (device.slug) used by cases with this kit.
  // The robot controller and the speaker are inside the robot: the speaker opens on the back.
  devices: {
    'gas-sensor': { build: moduleOf('gas'), anchors: MODULE_ANCHORS },
    'temp-humidity-sensor': { build: moduleOf('temp'), anchors: MODULE_ANCHORS },
    'motion-sensor': { build: moduleOf('pir'), anchors: MODULE_ANCHORS },
    'led-module': { build: moduleOf('led'), anchors: MODULE_ANCHORS },
    'ir-module': { build: moduleOf('ir'), anchors: MODULE_ANCHORS },
    'robot-controller': { build: (b) => buildRobot(b, false), anchors: ROBOT_ANCHORS },
    speaker: {
      build: (b) => buildRobot(b, false),
      yaw: Math.PI + 0.6,
      pitch: 0.2,
      anchors: SPEAKER_ANCHORS,
      piece: buildSpeakerPiece,
    },
  },
  board: {
    mat: buildMat,
    base: 'robot-controller',
    basePosition: [-150, 262, -120],
    scenery: {
      'module-panel': {
        build: buildPanelFrame,
        anchors: PANEL_SLOTS,
        position: [430, 3, 160],
        rotation: [-Math.PI / 2, 0, -0.12],
      },
    },
    view: { target: [100, 120, 0], dist: 2100, yaw: 0.55, pitch: 0.5 },
  },
  views: [
    { id: 'kit', target: [-60, 90, 0], dist: 2350, yaw: 0.3, pitch: 0.42 },
    { id: 'robot', target: [0, -68, 0], dist: 1500, yaw: 0.55, pitch: 0.22 },
    { id: 'controller', target: [0, 0, 0], dist: 1500, yaw: 0.55, pitch: 0.22 },
    { id: 'panel', target: [0, 0, 0], dist: 1500, yaw: 0.4, pitch: 0.3 },
  ],
  build(viewId, b) {
    if (viewId === 'robot') return buildRobot(b)
    if (viewId === 'controller') return buildController(b)
    if (viewId === 'panel') return buildPanel(b)
    return buildWholeKit(b)
  },
}
