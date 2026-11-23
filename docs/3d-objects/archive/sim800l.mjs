// // #43 SIM800L GSM module: pink board, shielded can, spring antenna, SIM card holder underneath, 6 pins. Scale 5 units per mm.
// import { sensorModule } from './_module.mjs'
// import { coil } from './_socket.mjs'
// const m = sensorModule({ s: 5, W: 125, D: 115, color: 'red', pins: ['NET', 'VCC', 'RST', 'RXD', 'TXD', 'GND'], code: 'SIM800L', note: 'GSM SMS 2G', holes: [[-52, -46]] })
// const { box, rect, label, top, led, k, board } = m
// const can = box('can', 4, top - 5, -10, 80, 10, 72, 'raised')
// rect(can, 'top', 4, 4, 72, 64, 'line-strong', 0.8)
// label(can, 'top', 0, 22, 80, 14, 'SIM800L', 8)
// label(can, 'top', 0, 38, 80, 10, 'QUAD BAND', 5, 'ink-2')
// coil(k, 52, top, -44, 8, 20)
// led(-50, 10, 'red-ink')
// const bottomY = top + 1.6 * 5
// const holder = box('sim-holder', 4, bottomY + 4, -16, 84, 8, 66, 'raised')
// rect(holder, 'bottom', 6, 6, 72, 54, 'gold', 1.5)
// label(holder, 'bottom', 6, 22, 72, 14, 'SIM', 9)
// export default { name: 'SIM800L (GSM)', parts: m.parts }
