// // Shared helpers for the IoT component library (boards and sensor modules).
// // boardKit(s): s units per mm (3 for boards, 5 to 8 for small sensors). y is down; the floor is y = 0.
// import { builder } from './_helpers.mjs'
//
// export function boardKit(s = 3) {
//   const k = builder()
//   const P = 2.54 * s
//   const f = s / 3
//   const { box, cyl, disc } = k
//
//   const pcb = (id, cx, top, cz, w, d, color, t = 5) => box(id, cx, top + t / 2, cz, w, t, d, color)
//
//   const holesTop = (p, n, rows, alongX) => {
//     for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
//       const [x, y] = alongX ? [i * P + 1.8 * f, r * P + 1.8 * f] : [r * P + 1.8 * f, i * P + 1.8 * f]
//       disc(p, 'top', x, y, 4 * f, 'ink', 1, false)
//     }
//   }
//
//   const femaleHeader = (id, x0, z0, n, top, { rows = 1, alongX = true, h = 24 * f } = {}) => {
//     const [w, d] = alongX ? [n * P, rows * P] : [rows * P, n * P]
//     const p = box(id, x0 + w / 2, top - h / 2, z0 + d / 2, w, h, d, 'tread')
//     holesTop(p, n, rows, alongX)
//     return p
//   }
//
//   const pinsAt = (x0, z0, n, rows, alongX, fn) => {
//     for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
//       const [x, z] = alongX ? [x0 + i * P + P / 2, z0 + r * P + P / 2] : [x0 + r * P + P / 2, z0 + i * P + P / 2]
//       fn(x, z)
//     }
//   }
//
//   const maleUp = (id, x0, z0, n, top, { rows = 1, alongX = true, len = 18 * f } = {}) => {
//     const [w, d] = alongX ? [n * P, rows * P] : [rows * P, n * P]
//     const p = box(id, x0 + w / 2, top - 4 * f, z0 + d / 2, w, 8 * f, d, 'tread')
//     pinsAt(x0, z0, n, rows, alongX, (x, z) => box('pin', x, top - 8 * f - len / 2 + 1, z, 2.6 * f, len, 2.6 * f, 'gold'))
//     return p
//   }
//
//   const maleDown = (id, x0, z0, n, bottom, { rows = 1, alongX = true, len = 18 * f } = {}) => {
//     const [w, d] = alongX ? [n * P, rows * P] : [rows * P, n * P]
//     const p = box(id, x0 + w / 2, bottom + 4 * f, z0 + d / 2, w, 8 * f, d, 'tread')
//     pinsAt(x0, z0, n, rows, alongX, (x, z) => box('pin', x, bottom + 8 * f + len / 2 - 1, z, 2.6 * f, len, 2.6 * f, 'gold'))
//     return p
//   }
//
//   const chip = (id, cx, top, cz, w, d, { h = 6, color = 'ink-2', text, size = 6, legs = 'both' } = {}) => {
//     const p = box(id, cx, top - h / 2, cz, w, h, d, color)
//     const n = Math.max(2, Math.floor((w - 6) / 7))
//     const step = (w - 6) / n
//     if (legs !== 'none') for (const face of ['front', 'back']) for (let i = 0; i < n; i++) k.rect(p, face, 3 + i * step + step / 2 - 1.5, h - 3, 3, 3, 'gold', 1, false)
//     if (legs === 'quad') {
//       const m = Math.max(2, Math.floor((d - 6) / 7))
//       const s = (d - 6) / m
//       for (const face of ['left', 'right']) for (let i = 0; i < m; i++) k.rect(p, face, 3 + i * s + s / 2 - 1.5, h - 3, 3, 3, 'gold', 1, false)
//     }
//     disc(p, 'top', 3, 3, 4, 'muted', 1, false)
//     if (text) k.label(p, 'top', 0, 0, w, d, text, size, 'muted')
//     return p
//   }
//
//   const smd = (cx, top, cz, w = 6, d = 4, color = 'sand') => box('smd', cx, top - 1.5, cz, w, 3, d, color)
//
//   const usbMicro = (id, cx, top, cz, face = 'left') => {
//     const alongX = face === 'front' || face === 'back'
//     const [w, d] = alongX ? [24, 18] : [18, 24]
//     const p = box(id, cx, top - 5, cz, w, 10, d, 'raised')
//     k.rect(p, face, 4, 3, 16, 4, 'ink', 1, false)
//     k.rect(p, 'top', 2, 2, w - 4, 1.5, 'line-strong', 1, false)
//     return p
//   }
//
//   const holes = (p, face, W, H, inset = 4, d = 10) => {
//     for (const [x, y] of [[inset, inset], [W - inset - d, inset], [inset, H - inset - d], [W - inset - d, H - inset - d]]) {
//       disc(p, face, x, y, d, 'gold', 1)
//       disc(p, face, x + d / 2 - 2.5, y + d / 2 - 2.5, 5, 'ink', 1.2, false)
//     }
//   }
//
//   const solderRow = (p, face, x0, y0, n, alongX = true, color = 'gold') => {
//     for (let i = 0; i < n; i++) disc(p, face, alongX ? x0 + i * P : x0, alongX ? y0 : y0 + i * P, 4.5 * f, color, 1, false)
//   }
//
//   return { ...k, P, f, pcb, femaleHeader, maleUp, maleDown, chip, smd, usbMicro, holes, solderRow, cyl }
// }
