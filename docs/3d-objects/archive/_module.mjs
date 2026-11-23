// // A small breakout board on one row of male pins at its front edge (GY-BMP280, GY-302, MQ-2, relay...).
// // s = units per mm (default 6). Returns the kit, the board part, the board top y and helpers for common parts.
// import { boardKit } from './_board.mjs'
//
// export function sensorModule(o) {
//   const s = o.s ?? 6
//   const k = boardKit(s)
//   const { parts, box, cyl, rect, disc, label, pcb, maleDown, chip, smd, solderRow, P, f } = k
//   const { W, D, color, pins } = o
//   const n = pins.length
//   const t = 1.6 * s
//   const bottom = -(26 * f - 1), top = bottom - t
//   const board = pcb('board', 0, top, 0, W, D, color, t)
//   const x0 = (-n * P) / 2
//   const z0 = D / 2 - 1 - P
//   maleDown('pins', x0, z0, n, bottom)
//   const px = x0 + W / 2 + P / 2
//   const py = z0 + D / 2 + P / 2
//   const pd = 4.5 * f
//   solderRow(board, 'top', px - pd / 2, py - pd / 2, n)
//   solderRow(board, 'bottom', px - pd / 2, D / 2 - (z0 + P / 2) - pd / 2, n)
//   pins.forEach((txt, i) => label(board, 'top', px - P / 2 + i * P, py - pd / 2 - 3 * f - 10, P, 10, txt, 5, 'ink-2'))
//   for (const face of ['left', 'right', 'back']) rect(board, face, 6, t / 2 - 2, (face === 'back' ? W : D) - 12, 4, 'gold', 0.6, false)
//   const hole = (x, z, d = 3 * s) => {
//     disc(board, 'top', x + W / 2 - d / 2, z + D / 2 - d / 2, d, 'gold', 1)
//     disc(board, 'top', x + W / 2 - d / 4, z + D / 2 - d / 4, d / 2, 'ink', 1.2, false)
//   }
//   if (o.holes) for (const [x, z] of o.holes) hole(x, z)
//   for (const [x, z] of o.smd ?? []) smd(x, top, z, 1.5 * s, s, 'sand')
//   const led = (x, z, c = 'red-ink') => box('led', x, top - 0.4 * s, z, 1.6 * s, 0.8 * s, 0.9 * s, c)
//   const pot = (x, z, size = 6.5 * s) => {
//     const p = box('trimmer', x, top - (size * 0.75) / 2, z, size, size * 0.75, size, 'blue')
//     disc(p, 'top', size * 0.15, size * 0.15, size * 0.7, 'raised', 3)
//     rect(p, 'top', size * 0.48, size * 0.2, size * 0.06 + 1, size * 0.6, 'muted', 4, false)
//     return p
//   }
//   const terminal = (x, z, ways = 2, alongX = true, c = 'blue') => {
//     const pitch = 5 * s
//     const [w, d] = alongX ? [ways * pitch, 7.5 * s] : [7.5 * s, ways * pitch]
//     const p = box('terminal', x, top - 5 * s, z, w, 10 * s, d, c)
//     for (let i = 0; i < ways; i++) {
//       const [tx, ty] = alongX ? [i * pitch + pitch / 2 - 1.5 * s, d / 2 - 1.5 * s] : [w / 2 - 1.5 * s, i * pitch + pitch / 2 - 1.5 * s]
//       disc(p, 'top', tx, ty, 3 * s, 'raised', 1.5)
//       rect(p, 'top', tx + 1.35 * s, ty + 0.3 * s, 0.4 * s, 2.4 * s, 'line-strong', 1.6, false)
//     }
//     return p
//   }
//   rect(board, 'bottom', 8, P + 8, W - 16, Math.max(24, D - P - 14), 'raised', 1.5)
//   label(board, 'bottom', 8, P + 10, W - 16, 14, o.code, 7)
//   if (o.note) label(board, 'bottom', 8, P + 24, W - 16, 10, o.note, 5, 'ink-2')
//   return { k, board, top, s, P, f, hole, led, pot, terminal, parts, box, cyl, rect, disc, label, chip }
// }
