// // #19 Flame sensor module: dark IR receiver LED standing at the back, LM393, trimmer, 4 pins. Scale 4 units per mm.
// import { sensorModule } from './_module.mjs'
// const m = sensorModule({ s: 4, W: 128, D: 64, color: 'blue', pins: ['AO', 'GND', 'VCC', 'DO'], code: 'FLAME', note: 'IR 760-1100 NM', holes: [[-52, -20]] })
// const { box, cyl, label, top, pot, led, chip, board } = m
// for (const x of [-5, 5]) box('leg', 40 + x, top - 8, -16, 3, 16, 3, 'gold')
// cyl('ir-flange', 40, top - 16 - 2, -16, 24, 4, 'tread')
// cyl('ir-body', 40, top - 20 - 12, -16, 20, 24, 'ink')
// cyl('ir-dome', 40, top - 44 - 3, -16, 14, 6, 'ink')
// pot(-20, -12)
// led(-48, 10, 'red-ink')
// led(-38, 10, 'green-3')
// chip('lm393', 6, top, 6, 22, 12, { h: 4 })
// label(board, 'top', 86, 30, 40, 8, 'FIRE', 5, 'ink-2')
// export default { name: 'Flame sensor', parts: m.parts }
