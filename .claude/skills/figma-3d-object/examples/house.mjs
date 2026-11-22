// A small cottage: walls, a two-slope roof (rotated boxes), chimney, door, windows,
// and a tree (y-axis cylinder trunk). Detailed on every side for 360° viewing.
const parts = []
const box = (id, cx, cy, cz, w, h, d, color, extra = {}) => {
  const p = { id, box: [cx, cy, cz, w, h, d], color, decals: [], ...extra }
  parts.push(p)
  return p
}
const rect = (p, face, x, y, w, h, color, depth = 1.5, line = true) => p.decals.push({ face, rect: [x, y, w, h], color, depth, line })
const disc = (p, face, x, y, dia, color, depth = 1.5, line = true) => p.decals.push({ face, disc: [x, y, dia], color, depth, line })
const label = (p, face, x, y, w, h, text, size, color = 'ink') => p.decals.push({ face, label: [x, y, w, h], text, size, color })
const windowAt = (p, face, x, y) => {
  rect(p, face, x - 4, y - 4, 48, 48, 'raised', 3)
  rect(p, face, x, y, 40, 40, 'glass', 4)
  rect(p, face, x + 19, y, 2, 40, 'raised', 5, false)
  rect(p, face, x, y + 19, 40, 2, 'raised', 5, false)
  rect(p, face, x - 6, y + 44, 52, 6, 'line-strong', 6)
}

box('ground', 0, 6, 10, 360, 12, 300, 'mat')
const walls = box('walls', 0, -80, 0, 240, 160, 180, 'sand')
rect(walls, 'front', 96, 64, 48, 96, 'rust', 3)
disc(walls, 'front', 132, 108, 6, 'gold', 5)
rect(walls, 'front', 90, 58, 60, 6, 'raised', 4)
windowAt(walls, 'front', 26, 50)
windowAt(walls, 'front', 174, 50)
label(walls, 'front', 70, 20, 100, 16, 'OUR SUMMER', 9, 'ink-2')
windowAt(walls, 'back', 40, 50)
windowAt(walls, 'back', 160, 50)
rect(walls, 'back', 100, 110, 40, 50, 'amber', 2)
label(walls, 'back', 100, 118, 40, 14, 'AC', 7, 'ink-2')
for (const face of ['left', 'right']) {
  windowAt(walls, face, 70, 46)
  for (let i = 0; i < 8; i++) rect(walls, face, 0, 12 + i * 18, 180, 1.2, 'line-strong', 0.6, false)
}
rect(walls, 'bottom', 20, 20, 200, 140, 'line-strong', 1)

// Roof: walls top at y=-160, eaves overhang to x=±130, pitch 36°.
// Rise = 130·tan36 ≈ 94, slope length = 130/cos36 ≈ 161. Each slope's centre sits half-way up.
for (const s of [-1, 1]) {
  const slope = box(s < 0 ? 'roof-left' : 'roof-right', s * 65, -213, 0, 168, 12, 210, 'red-ink', { rotate: [0, 0, s * -36] })
  for (let i = 0; i < 7; i++) rect(slope, 'top', 0, 8 + i * 28, 168, 3, 'rust', 1, false)
  for (const face of ['front', 'back']) rect(slope, face, 0, 0, 168, 12, 'rust', 1)
}
// Gable fill: stepped blocks that stay under the slope line (half-width = 130 - rise·1.376).
box('ridge', 0, -258, 0, 18, 10, 214, 'rust')
box('gable-1', 0, -180, 0, 150, 40, 176, 'sand')
box('gable-2', 0, -215, 0, 66, 30, 176, 'sand')
box('gable-3', 0, -237, 0, 26, 14, 176, 'sand')
const chimney = box('chimney', 64, -238, -50, 28, 76, 28, 'raised')
rect(chimney, 'top', 4, 4, 20, 20, 'ink-2', 1)

box('step', 0, 4, 102, 72, 8, 24, 'line-strong')
parts.push({ id: 'trunk', cyl: { at: [-150, -30, 110], dia: 14, len: 72, axis: 'y' }, color: 'tread' })
parts.push({ id: 'leaves', cyl: { at: [-150, -90, 110], dia: 60, len: 60, axis: 'y' }, color: 'green-3' })
parts.push({ id: 'leaves-top', cyl: { at: [-150, -128, 110], dia: 36, len: 22, axis: 'y' }, color: 'green-2' })

export default { name: 'Cottage', parts }
