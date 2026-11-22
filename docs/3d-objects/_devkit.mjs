// // A Wi-Fi dev board standing on two rows of male pins (ESP32 DevKit, NodeMCU). Scale 3 units per mm.
// import { boardKit } from './_board.mjs'
//
// export function devkit(o) {
//   const k = boardKit(3)
//   const { parts, box, rect, disc, label, pcb, maleDown, chip, smd, usbMicro, solderRow, P } = k
//   const { W, D, n, color } = o
//   const bottom = -25, top = -30
//   const board = pcb('board', 0, top, 0, W, D, color)
//   const x0 = (-n * P) / 2
//   const zb = -D / 2 + 1, zf = D / 2 - 1 - P
//   maleDown('pins-back', x0, zb, n, bottom)
//   maleDown('pins-front', x0, zf, n, bottom)
//   const padX = x0 + W / 2 + P / 2 - 2.25
//   solderRow(board, 'top', padX, zb + D / 2 + P / 2 - 2.25, n)
//   solderRow(board, 'top', padX, zf + D / 2 + P / 2 - 2.25, n)
//   solderRow(board, 'bottom', padX, 1 + P / 2 - 2.25, n)
//   solderRow(board, 'bottom', padX, D - 1 - P / 2 - 2.25, n)
//   for (const [x, y] of [[3, 3], [W - 9, 3], [3, D - 9], [W - 9, D - 9]]) disc(board, 'top', x, y, 6, 'gold', 1)
//
//   const m = o.module
//   const mx = W / 2 - m.w / 2 + m.over
//   const mod = pcb('module', mx, top - 3, 0, m.w, m.d, 'ink-2', 3)
//   const ax = m.canW + 8
//   for (let i = 0; i < 6; i++) rect(mod, 'top', ax + i * ((m.w - ax - 6) / 6), 6 + (i % 2) * 6, 3, m.d - 18, 'gold', 1, false)
//   for (let i = 0; i < 6; i++) rect(mod, 'top', ax + i * ((m.w - ax - 6) / 6), i % 2 ? 6 : m.d - 12, (m.w - ax - 6) / 6 + 3, 3, 'gold', 1, false)
//   const can = box('can', mx - m.w / 2 + m.canW / 2 + 3, top - 3 - 4.5, 0, m.canW, 9, m.canD, 'raised')
//   rect(can, 'top', 3, 3, m.canW - 6, m.canD - 6, 'line-strong', 0.8)
//   label(can, 'top', 0, m.canD / 2 - 14, m.canW, 14, m.text, 8)
//   label(can, 'top', 0, m.canD / 2, m.canW, 10, m.sub, 6, 'ink-2')
//   label(can, 'top', 0, m.canD / 2 + 10, m.canW, 10, 'WIFI', 6, 'muted')
//   for (const face of ['front', 'back', 'left', 'right']) rect(can, face, 0, 6, face === 'front' || face === 'back' ? m.canW : m.canD, 1.5, 'line-strong', 0.8, false)
//
//   usbMicro('usb', -W / 2 + 6, top, 0)
//   for (const [z, name] of [[-24, o.buttons[0]], [24, o.buttons[1]]]) {
//     const b = box('button', -W / 2 + 22, top - 3, z, 14, 6, 12, 'raised')
//     disc(b, 'top', 3, 2, 8, 'ink', 3)
//     label(board, 'top', W / 2 - W / 2 + 34, z + D / 2 - 5, 30, 10, name, 6, 'ink-2')
//   }
//   chip('uart', -35, top, 0, 20, 20, { h: 4, legs: 'quad' })
//   label(board, 'top', W / 2 - 46, D / 2 + 12, 22, 8, o.uart, 5, 'ink-2')
//   chip('regulator', -10, top, -18, 18, 12, { h: 6, legs: 'none' })
//   box('led-power', -20, top - 2, 22, 6, 4, 5, 'red-ink')
//   box('led-blue', -8, top - 2, 22, 6, 4, 5, 'glass')
//   for (const [x, z] of [[-20, 8], [-6, 6], [4, -14], [4, 14]]) smd(x, top, z)
//
//   rect(board, 'bottom', 24, 16, W - 48, D - 32, 'raised', 1.5)
//   label(board, 'bottom', 24, D / 2 - 14, W - 48, 14, o.name, 8)
//   label(board, 'bottom', 24, D / 2, W - 48, 12, o.note, 6, 'ink-2')
//   return parts
// }
