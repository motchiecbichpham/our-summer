// // #4 Raspberry Pi Pico: green board on 2 x 20 pins with castellated edges, RP2040 chip, BOOTSEL button.
// import { boardKit } from './_board.mjs'
// const k = boardKit(3)
// const { parts, box, rect, disc, label, pcb, maleDown, chip, smd, usbMicro, solderRow, P } = k
//
// const W = 153, D = 63, n = 20, bottom = -25, top = -30
// const board = pcb('board', 0, top, 0, W, D, 'green')
// const x0 = (-n * P) / 2
// maleDown('pins-back', x0, -D / 2, n, bottom)
// maleDown('pins-front', x0, D / 2 - P, n, bottom)
// const padX = x0 + W / 2 + P / 2 - 2.25
// for (const face of ['top', 'bottom']) {
//   solderRow(board, face, padX, P / 2 - 2.25, n)
//   solderRow(board, face, padX, D - P / 2 - 2.25, n)
// }
// for (const face of ['front', 'back']) for (let i = 0; i < n; i++) rect(board, face, padX + i * P, 0, 4.5, 5, 'gold', 1, false)
// for (const face of ['left', 'right']) rect(board, face, 12, 0, D - 24, 5, 'gold', 0.6, false)
//
// usbMicro('usb', -70, top, 0)
// const boot = box('bootsel', -40, top - 4, -6, 14, 8, 14, 'raised')
// disc(boot, 'top', 3, 3, 8, 'line-strong', 3)
// label(board, 'top', 18, 46, 38, 8, 'BOOTSEL', 5, 'ink-2')
// chip('rp2040', 5, top, 0, 21, 21, { h: 3, legs: 'quad', text: 'RP2', size: 7 })
// chip('flash', -16, top, 2, 14, 12, { h: 3 })
// const xtal = box('crystal', 26, top - 1.5, 12, 9, 3, 9, 'raised')
// rect(xtal, 'top', 2, 2, 5, 5, 'line-strong', 1, false)
// box('led', -46, top - 2, 14, 6, 4, 5, 'green-3')
// chip('regulator', 40, top, -8, 12, 10, { h: 3, legs: 'none' })
// for (const [x, z] of [[-24, -14], [24, -12], [40, 10], [-2, 16]]) smd(x, top, z, 5, 3)
// for (let i = 0; i < 3; i++) disc(board, 'top', 140, 20 + i * 8, 6, 'gold', 1)
// label(board, 'top', 110, 46, 40, 8, 'DEBUG', 5, 'ink-2')
// label(board, 'top', 104, 12, 32, 12, 'PICO', 8)
// disc(board, 'top', 92, 14, 8, 'red-ink', 1)
//
// rect(board, 'bottom', 22, 14, W - 44, D - 28, 'raised', 1.5)
// label(board, 'bottom', 22, 18, W - 44, 14, 'RASPBERRY PI PICO', 7)
// label(board, 'bottom', 22, 32, W - 44, 10, 'RP2040 2020', 6, 'ink-2')
// for (let i = 0; i < 6; i++) disc(board, 'bottom', 40 + i * 13, 42, 5, 'gold', 1, false)
//
// export default { name: 'Raspberry Pi Pico', parts }
