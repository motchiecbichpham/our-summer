// Draws the web's background scenes (client/src/assets/art/scene-*.svg) from the shapes of the Figma file, at the
// sizes the pages use. Run `node client/tools/make-scenes.mjs` after a change. Pin and the subject covers in the same
// folder are Figma exports, the same files as in mobile/assets/art/.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('../src/assets/art/', import.meta.url))

const attrs = (o) => Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join('')
const el = (tag, o) => `<${tag}${attrs(o)}/>`
const rect = (x, y, width, height, fill, o = {}) => el('rect', { x, y, width, height, fill, ...o })
const circle = (cx, cy, r, fill, o = {}) => el('circle', { cx, cy, r, fill, ...o })
const ellipse = (cx, cy, rx, ry, fill, o = {}) => el('ellipse', { cx, cy, rx, ry, fill, ...o })
const path = (d, o) => el('path', { d, ...o })

const scene = (name, width, height, [top, bottom], shapes) => {
  const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
${rect(0, 0, width, height, 'url(#g)')}
${shapes.flat(Infinity).join('\n')}
</svg>
`
  writeFileSync(`${OUT}scene-${name}.svg`, svg)
}

// --- Outdoors ---

const cloud = (x, y, s = 1) => [
  ellipse(x, y, 52 * s, 20 * s, '#fff', { opacity: 0.9 }),
  circle(x - 18 * s, y - 14 * s, 22 * s, '#fff', { opacity: 0.9 }),
  circle(x + 16 * s, y - 10 * s, 17 * s, '#fff', { opacity: 0.9 }),
]
const sun = (x, y, r) => [circle(x, y, r * 1.55, '#fff3b8', { opacity: 0.45 }), circle(x, y, r, '#ffd44f')]
const tree = (x, ground, s = 1) => [
  rect(x - 6 * s, ground - 46 * s, 12 * s, 50 * s, '#b87a4b', { rx: 5 * s }),
  circle(x - 18 * s, ground - 58 * s, 24 * s, '#2f9a50'),
  circle(x + 18 * s, ground - 58 * s, 24 * s, '#36a95a'),
  circle(x, ground - 80 * s, 29 * s, '#36a95a'),
  circle(x - 9 * s, ground - 90 * s, 9 * s, '#7fd877', { opacity: 0.8 }),
]
const flower = (x, y, color) => [
  ...[0, 1, 2, 3, 4].map((i) => {
    const a = (i * 72 * Math.PI) / 180
    return circle((x + 5 * Math.sin(a)).toFixed(1), (y - 5 * Math.cos(a)).toFixed(1), 3.6, color)
  }),
  circle(x, y, 3, '#ffd44f'),
]
const hills = (w, h, size) => [
  ellipse(w * 0.2, h + size * 0.25, w * 0.5, size * 1.15, '#8ccfe8', { opacity: 0.75 }),
  ellipse(w * 0.84, h + size * 0.35, w * 0.46, size * 1.1, '#a5e07a'),
  ellipse(w * 0.36, h + size * 0.55, w * 0.72, size * 1.05, '#7ccb4e'),
]

scene('welcome', 1440, 900, ['#55b8f5', '#d3f2ff'], [
  sun(1270, 130, 52), cloud(330, 130, 1.2), cloud(820, 110, 1.4), cloud(1080, 250, 0.9),
  hills(1440, 900, 400), tree(900, 640, 1.5), tree(1370, 620, 1.7), tree(60, 660, 1.3),
  flower(700, 690, '#fff'), flower(770, 660, '#ff9ec4'), flower(1290, 680, '#fff'), flower(1390, 700, '#ff9ec4'), flower(40, 690, '#fff'),
])
scene('home', 1128, 320, ['#55b8f5', '#d3f2ff'], [
  sun(1046, 62, 30), cloud(560, 62, 0.9), cloud(860, 88, 0.7), hills(1128, 320, 120),
  tree(1080, 246, 0.95), tree(780, 236, 0.75), tree(520, 232, 0.7),
  flower(600, 292, '#fff'), flower(735, 280, '#ff9ec4'), flower(1010, 296, '#fff'),
])
scene('sign-in', 720, 900, ['#8b8cf0', '#ffd9c7'], [
  sun(590, 230, 46), cloud(180, 330, 1.1), cloud(500, 380, 0.8), hills(720, 900, 330),
  tree(90, 690, 1.4), tree(650, 690, 1.5), flower(200, 800, '#fff'), flower(540, 810, '#ff9ec4'), flower(620, 770, '#fff'),
])
scene('toy-box', 360, 270, ['#ff9a76', '#ffe6c9'], [
  sun(300, 62, 26), cloud(84, 62, 0.7), hills(360, 270, 100), tree(36, 196, 0.8), tree(326, 198, 0.9),
  flower(92, 244, '#fff'), flower(268, 250, '#ff9ec4'),
])
scene('me', 360, 200, ['#55b8f5', '#d3f2ff'], [
  sun(304, 46, 22), cloud(90, 48, 0.7), hills(360, 200, 76), tree(36, 146, 0.7), tree(322, 148, 0.8), flower(90, 184, '#fff'),
])

// --- Life Science: leaves in the dark of a garden ---

const leaf = (x, y, s, turn, color) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${path('M0 0C26 -18 30 -62 0 -96C-30 -62 -26 -18 0 0Z', { fill: color })}${path('M0 -4V-80', { stroke: '#ffffff', 'stroke-opacity': 0.25, 'stroke-width': 3, 'stroke-linecap': 'round' })}</g>`
scene('life', 1128, 200, ['#14694a', '#3c9a5c'], [
  leaf(620, 214, 1.1, -24, '#2f9a50'), leaf(670, 216, 1.4, 6, '#1f7f4e'), leaf(730, 214, 1, 32, '#4fb56a'),
  leaf(1040, 214, 1.5, -18, '#2f9a50'), leaf(1095, 216, 1.2, 14, '#5cc277'), leaf(560, 216, 0.8, 18, '#4fb56a'),
  circle(600, 46, 4, '#fff3b8', { opacity: 0.8 }), circle(760, 70, 3, '#fff3b8', { opacity: 0.7 }), circle(1080, 40, 4, '#fff3b8', { opacity: 0.8 }),
])

// --- Chemistry Lab ---

const dots = (w, h) => {
  const out = []
  for (let y = 26; y < h; y += 52) for (let x = 26 + ((y / 26) % 4 === 1 ? 0 : 26); x < w; x += 52) out.push(circle(x, y, 3, '#fff', { opacity: 0.22 }))
  return out
}
const flask = (x, base, s, liquid) =>
  `<g transform="translate(${x} ${base}) scale(${s})">${path('M-9 -62V-38L-30 -6C-32 -2 -30 0 -26 0H26C30 0 32 -2 30 -6L9 -38V-62Z', { fill: '#ffffff', 'fill-opacity': 0.55 })}${path('M-20 -22L-30 -6C-32 -2 -30 0 -26 0H26C30 0 32 -2 30 -6L20 -22Z', { fill: liquid })}${rect(-13, -66, 26, 7, '#ffffff', { rx: 3.5 })}</g>`
const tube = (x, base, s, liquid) =>
  `<g transform="translate(${x} ${base}) scale(${s})">${rect(-8, -50, 16, 50, '#ffffff', { rx: 8, 'fill-opacity': 0.55 })}${rect(-8, -28, 16, 28, liquid, { rx: 8 })}</g>`
const shelf = (x, y, w, s, items) => [
  rect(x, y, w, 10 * s, '#b87a4b', { rx: 5 * s }),
  items.map(([kind, at, color]) => (kind === 'flask' ? flask : tube)(x + w * at, y, s, color)),
]
const pane = (x, y, w, h) => [
  rect(x, y, w, h, '#ffffff', { rx: 16 }), rect(x + 8, y + 8, w - 16, h - 16, '#bfe8ff', { rx: 10 }),
  rect(x + w / 2 - 3, y, 6, h, '#ffffff'), rect(x, y + h / 2 - 3, w, 6, '#ffffff'),
]
scene('lab', 1128, 200, ['#7b66e0', '#b3a3fa'], [
  dots(1128, 200), shelf(560, 110, 210, 0.9, [['flask', 0.18, '#ff7a59'], ['tube', 0.45, '#4fbf67'], ['flask', 0.76, '#ffc93c']]),
  shelf(800, 70, 110, 0.7, [['tube', 0.3, '#63c7f2'], ['tube', 0.66, '#ff9ec4']]),
])
scene('lab-room', 1016, 560, ['#7b66e0', '#b3a3fa'], [
  dots(1016, 560), pane(760, 60, 170, 150),
  shelf(80, 170, 240, 1, [['flask', 0.18, '#ff7a59'], ['tube', 0.45, '#4fbf67'], ['flask', 0.76, '#ffc93c']]),
  rect(0, 430, 1016, 130, '#e0a566'), rect(0, 430, 1016, 12, '#f0bd83'), rect(0, 536, 1016, 24, '#c4874a'),
])

// --- AI Basics: a circuit ---

const trace = (d) => path(d, { stroke: '#ffffff', 'stroke-opacity': 0.26, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
const node = (x, y) => circle(x, y, 8, '#ffc93c')
scene('ai', 1128, 280, ['#1b5fb0', '#3f8edb'], [
  trace('M520 60H640L690 110H820'), trace('M560 220H660L710 170H900L940 130H1128'), trace('M760 0V50L800 90'), trace('M1000 280V220L960 180'),
  trace('M0 250H160L200 210H360'), trace('M1040 0V40L1080 80H1128'),
  node(520, 60), node(820, 110), node(560, 220), node(940, 130), node(800, 90), node(960, 180), node(360, 210),
])

// --- A finished mission: rays ---

const rays = Array.from({ length: 12 }, (_, i) => {
  const at = (deg) => [720 + 1200 * Math.cos((deg * Math.PI) / 180), 380 + 1200 * Math.sin((deg * Math.PI) / 180)].map((n) => n.toFixed(0)).join(' ')
  return path(`M720 380L${at(i * 30)}L${at(i * 30 + 15)}Z`, { fill: '#ffffff', 'fill-opacity': 0.28 })
})
scene('done', 1440, 900, ['#ffd25a', '#ffd25a'], [rays])
