// Toy 5 of 8 (level 5 badge): Tin Robot. An original boxy tin robot with a dial on its chest and two spring antennas.
// Eyes glow (it is awake), one arm waves. A cousin of Pin, but green torso, amber head, two square eyes, springs, no neck pivot.
// Front is +z. Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label, screws } = builder()

// Feet and legs: chunky tin blocks.
for (const s of [-1, 1]) {
  const foot = box('foot', s * 15, -5, 6, 24, 10, 36, 'rust')
  rect(foot, 'bottom', 4, 6, 16, 22, 'ink-2', 1)
  rect(foot, 'bottom', 4, 14, 16, 2, 'line-strong', 0.8, false)
  box('leg', s * 15, -21, 0, 14, 22, 18, 'line-strong')
  for (const y of [8, 14]) box('leg-ring', s * 15, -21 + y - 11, 0, 17, 2.5, 21, 'gold', { decals: [] })
}

// Torso: a tin box with seam, rivets, a chest dial and three buttons.
const torso = box('torso', 0, -58, 0, 56, 46, 38, 'green')
box('belt', 0, -37, 0, 58, 5, 40, 'rust')
box('shoulders', 0, -80, 0, 60, 4, 40, 'raised')
// Dial: gold bezel, white face, a needle and tick marks (front face 56 x 46).
disc(torso, 'front', 15, 5, 26, 'gold', 4)
disc(torso, 'front', 18, 8, 20, 'raised', 5)
rect(torso, 'front', 27, 10, 2.4, 9, 'red-ink', 6, false)
disc(torso, 'front', 26, 17, 4, 'ink', 7, false)
for (const x of [20, 28, 36]) rect(torso, 'front', x - 0.5, 8, 1.5, 2.5, 'ink', 5.2, false)
for (const [x, c] of [[14, 'rust'], [28, 'gold'], [42, 'raised']]) disc(torso, 'front', x - 3, 33, 6, c, 3)
rect(torso, 'front', 4, 3, 48, 1.5, 'line-strong', 0.8, false)
for (const f of ['left', 'right']) {
  rect(torso, f, 0, 22, 38, 2, 'line-strong', 0.8, false)
  rect(torso, f, 6, 4, 14, 8, 'sand', 0.8, false)
  for (const x of [5, 30]) for (const y of [6, 36]) disc(torso, f, x, y, 3.5, 'line-strong', 1)
}
// Back: battery hatch, wind slot, name plate, screws.
rect(torso, 'back', 8, 6, 40, 20, 'ink-2', 1)
rect(torso, 'back', 10, 8, 36, 16, 'sand', 1.5)
label(torso, 'back', 10, 10, 36, 12, 'TIN-05', 9)
for (const [x, y] of [[11, 9], [41, 9], [11, 19], [41, 19]]) disc(torso, 'back', x, y, 3, 'line-strong', 2, false)
for (const x of [10, 18, 26, 34]) rect(torso, 'back', x, 32, 8, 2.5, 'ink-2', 0.8, false)
rect(torso, 'back', 24, 38, 8, 4, 'gold', 1)
rect(torso, 'top', 4, 4, 48, 1.5, 'line-strong', 0.8, false)
rect(torso, 'bottom', 4, 4, 48, 30, 'ink-2', 1)
label(torso, 'bottom', 8, 12, 40, 12, 'TIN ROBOT', 8, 'raised')

// Neck.
cyl('neck', 0, -85, 0, 14, 8, 'line-strong', 'y')

// Head: amber tin, two square glowing eyes, mouth grille, ear bolts.
const head = box('head', 0, -102, 2, 46, 30, 34, 'amber')
box('head-cap', 0, -118, 2, 50, 4, 38, 'rust')
for (const x of [7, 26]) {
  rect(head, 'front', x, 6, 13, 13, 'ink-2', 2)
  rect(head, 'front', x + 2, 8, 9, 9, 'glow', 3.5, false)
  rect(head, 'front', x + 6, 9, 3, 3, 'raised', 4, false)
}
rect(head, 'front', 11, 22, 24, 5, 'ink-2', 1.5)
for (const x of [14, 19, 24, 29]) rect(head, 'front', x, 22, 1.5, 5, 'sand', 2, false)
for (const s of [-1, 1]) {
  cyl('ear', s * 26, -102, 2, 10, 7, 'gold', 'x')
  cyl('ear-bolt', s * 30, -102, 2, 4, 3, 'line-strong', 'x')
}
for (const f of ['left', 'right']) {
  rect(head, f, 4, 6, 26, 2, 'line-strong', 0.8, false)
  rect(head, f, 6, 20, 12, 7, 'sand', 0.8, false)
}
rect(head, 'back', 6, 6, 34, 18, 'sand', 1)
for (const y of [9, 14, 19]) rect(head, 'back', 10, y, 26, 2, 'ink-2', 0.8, false)
rect(head, 'top', 6, 6, 34, 1.5, 'line-strong', 0.8, false)
rect(head, 'bottom', 6, 6, 34, 22, 'ink-2', 1)
screws(head, 'bottom', 46, 34, 4, 4)

// Spring antennas: stacked coils (alternating offsets), a ball on top; the right one leans.
for (const s of [-1, 1]) {
  const lean = s * 0.5
  cyl('ant-base', s * 12, -121, 2, 8, 3, 'line-strong', 'y')
  for (let i = 0; i < 6; i++) {
    const x = s * 12 + lean * i + (i % 2 ? 2.2 : -2.2)
    box('coil', x, -125 - i * 4.5, 2, 8, 2.6, 8, i % 2 ? 'gold' : 'line-strong', { rotate: [0, 0, (i % 2 ? 1 : -1) * 6], decals: [] })
  }
  cyl('ant-ball', s * 12 + lean * 6, -154, 2, 9, 9, s < 0 ? 'rust' : 'red-ink', 'y')
}

// Arms: left hangs, right waves (raised, bent at the elbow). Claw hands.
box('arm-l', -39, -62, 0, 9, 32, 11, 'sand')
box('shoulder-l', -37, -77, 0, 14, 8, 14, 'rust')
box('claw-l-a', -40, -42, 4, 4, 11, 4, 'rust', { decals: [] })
box('claw-l-b', -40, -42, -4, 4, 11, 4, 'rust', { decals: [] })
box('shoulder-r', 37, -77, 0, 14, 8, 14, 'rust')
box('arm-r-up', 43, -86, 0, 9, 24, 11, 'sand', { rotate: [0, 0, -18] })
box('forearm-r', 49, -100, 0, 9, 24, 11, 'sand', { rotate: [0, 0, 22] })
box('claw-r-a', 54, -115, 4, 4, 11, 4, 'rust', { rotate: [0, 0, 22], decals: [] })
box('claw-r-b', 54, -115, -4, 4, 11, 4, 'rust', { rotate: [0, 0, 22], decals: [] })
cyl('elbow-r', 46, -93, 0, 12, 13, 'gold', 'z')
cyl('elbow-l', -39, -75, 0, 5, 14, 'gold', 'z', { line: false })

export default { name: 'Tin Robot', parts, markers: [] }
