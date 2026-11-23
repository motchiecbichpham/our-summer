// // #38 OLED 0.96 inch (SSD1306, I2C): blue board, black glass with glowing text, orange flex at the back, 4 pins. Scale 5 units per mm.
// import { sensorModule } from './_module.mjs'
// const m = sensorModule({ s: 5, W: 135, D: 135, color: 'blue', pins: ['GND', 'VCC', 'SCL', 'SDA'], code: 'SSD1306', note: '128X64 OLED', holes: [[-58, -58], [58, -58], [-58, 58], [58, 58]] })
// const { box, rect, label, top } = m
// const glass = box('glass', 0, top - 3, -4, 130, 6, 90, 'tread')
// rect(glass, 'top', 6, 10, 118, 64, 'ink', 1.5)
// label(glass, 'top', 6, 14, 118, 14, 'OUR SUMMER', 8, 'glow')
// label(glass, 'top', 6, 32, 118, 12, 'T 28.4C', 7, 'glass')
// label(glass, 'top', 6, 46, 118, 12, 'RH 71%', 7, 'glass')
// rect(glass, 'top', 16, 62, 70, 4, 'glow', 1.6, false)
// box('flex', 0, top - 1, -51, 40, 2, 10, 'amber')
// export default { name: 'OLED 0.96"', parts: m.parts }
