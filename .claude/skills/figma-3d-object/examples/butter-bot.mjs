// Butter Bot robot from client/src/three/kits/butterBot.ts (buildRobot), as a spec.
// Each b.part / b.rect / b.disc / b.label call maps 1:1 to a box part or a decal.
const parts = []
const box = (id, cx, cy, cz, w, h, d, color) => {
  const p = { id, box: [cx, cy, cz, w, h, d], color, decals: [] }
  parts.push(p)
  return p
}
const rect = (p, face, x, y, w, h, color, depth = 1.5, line = true) => p.decals.push({ face, rect: [x, y, w, h], color, depth, line })
const disc = (p, face, x, y, dia, color, depth = 1.5, line = true) => p.decals.push({ face, disc: [x, y, dia], color, depth, line })
const label = (p, face, x, y, w, h, text, size, color = 'ink', weight = 700) => p.decals.push({ face, label: [x, y, w, h], text, size, color, weight })
const screws = (p, face, W, H, inset = 6, d = 6) => {
  for (const [x, y] of [[inset, inset], [W - inset - d, inset], [inset, H - inset - d], [W - inset - d, H - inset - d]]) disc(p, face, x, y, d, 'line-strong', 1)
}

for (const s of [-1, 1]) {
  const t = box(s < 0 ? 'tread-left' : 'tread-right', s * 100, 229, 0, 46, 62, 124, 'tread')
  for (const face of ['front', 'back']) for (let i = 0; i < 4; i++) rect(t, face, 0, 8 + i * 14, 46, 3, 'muted', 1, false)
  for (const face of ['top', 'bottom']) for (let i = 0; i < 10; i++) rect(t, face, 0, 6 + i * 12, 46, 3, 'muted', 1, false)
  const outer = s < 0 ? 'left' : 'right'
  const inner = s < 0 ? 'right' : 'left'
  for (let i = 0; i < 7; i++) rect(t, outer, 10 + i * 17, 0, 3, 62, 'muted', 1, false)
  disc(t, outer, 44, 13, 36, 'line-strong', 3)
  disc(t, outer, 56, 25, 12, 'ink-2', 5)
  disc(t, inner, 50, 19, 24, 'line-strong', 2)
}
const base = box('base', 0, 228, 0, 154, 48, 100, 'raised')
rect(base, 'front', 64, 26, 26, 8, 'ink-2', 1)
rect(base, 'front', 0, 14, 154, 1.5, 'line-strong', 0.6, false)
rect(base, 'back', 18, 19, 24, 13, 'raised', 2)
rect(base, 'back', 21, 21, 9, 9, 'ink-2', 4, false)
label(base, 'back', 14, 3, 32, 12, 'PWR', 6, 'muted')
disc(base, 'back', 52, 21, 9, 'green-3', 2)
label(base, 'back', 42, 3, 30, 12, 'CHG', 6, 'muted')
for (let i = 0; i < 4; i++) rect(base, 'back', 96, 12 + i * 7, 44, 3, 'ink-2', 0.8, false)
rect(base, 'bottom', 30, 18, 94, 64, 'sand', 2)
label(base, 'bottom', 30, 40, 94, 20, 'LI-ION 3.7V', 7, 'ink-2')
screws(base, 'bottom', 154, 100)
for (const face of ['left', 'right']) for (let i = 0; i < 3; i++) rect(base, face, 30, 14 + i * 8, 40, 3, 'ink-2', 0.8, false)

const neck = box('neck', 0, 128, 0, 36, 152, 32, 'blue')
rect(neck, 'back', 14, 10, 8, 132, 'ink-2', 1, false)
disc(neck, 'front', 15, 138, 6, 'line-strong', 1)

const head = box('head', 0, -25, 0, 150, 150, 140, 'raised')
disc(head, 'front', 23, 23, 104, 'muted', 3)
disc(head, 'front', 35, 35, 80, 'lens', 10)
disc(head, 'front', 55, 55, 40, 'glass', 14)
disc(head, 'front', 62, 60, 10, 'raised', 15, false)
disc(head, 'front', 10, 98, 6, 'ink', 1, false)
disc(head, 'front', 134, 98, 6, 'ink', 1, false)
rect(head, 'back', 20, 18, 110, 78, 'sand', 1.5)
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) disc(head, 'back', 34 + c * 13, 30 + r * 13, 5, 'ink-2', 2, false)
label(head, 'back', 0, 100, 150, 16, 'BB-01', 10)
label(head, 'back', 0, 116, 150, 14, 'HELLO, HUMAN', 7, 'muted')
screws(head, 'back', 150, 150)
for (const face of ['left', 'right']) {
  for (let i = 0; i < 4; i++) rect(head, face, 40, 40 + i * 7, 60, 3, 'ink-2', 0.8, false)
  disc(head, face, 64, 100, 8, 'ink', 1, false)
  screws(head, face, 140, 150)
}
rect(head, 'bottom', 50, 46, 50, 48, 'sand', 1.5)
screws(head, 'bottom', 150, 140)

for (const s of [-1, 1]) {
  box('shoulder', s * 86, -15, 0, 22, 26, 44, 'sand')
  box('arm', s * 104, 70, 0, 18, 170, 26, 'blue')
  box('forearm', s * 84, 160, 0, 58, 12, 26, 'raised')
  box('claw', s * 60, 147, 0, 10, 26, 26, 'raised')
}
box('antenna-base', -10, -107, 0, 56, 14, 28, 'raised')
box('antenna-1', -22, -130, 0, 8, 32, 8, 'amber')
box('antenna-2', 2, -130, 0, 8, 32, 8, 'rust')
box('antenna-tip', 52, -105, 30, 10, 10, 10, 'red-ink')

export default { name: 'Butter Bot', parts }
