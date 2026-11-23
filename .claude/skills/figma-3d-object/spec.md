# 3D object spec

A spec is an ES module (`.mjs`) whose default export is `{ name, parts, markers?, views?, markerViews?, shadow? }`. Use plain loops and small helpers (copy them from `examples/butter-bot.mjs`) instead of repeating parts. It is the same model the app builds with `ModelBuilder` in `client/src/three/parts.ts`, so every call maps 1:1 to `b.part`, `b.rect`, `b.disc` and `b.label`.

## Coordinates

- Units are about 1 mm. Typical object: 150 to 500 units tall.
- `x` right, **`y` down** (a negative `cy` is higher up), `z` toward the viewer. The **front** face is `+z`.
- The floor shadow goes under the lowest point automatically.

## Parts

```js
{ id: 'head', box: [cx, cy, cz, w, h, d], color: 'raised', decals: [...], rotate: [rx, ry, rz], line: true }
{ id: 'wheel', cyl: { at: [cx, cy, cz], dia, len, axis: 'x' | 'y' | 'z', seg: 36 }, color: 'tread' }
```

- `rotate` is in degrees around the part's own centre (X, then Y, then Z). A positive `rz` lifts the part's right end; a positive `rx` tips its top toward the front; a positive `ry` turns its front toward the right.
- `line: false` drops the ink outline.
- Cylinders take no decals. To put detail on one, add a thin box or a smaller cylinder on it.
- Give an `id` to every part a marker points at (see Markers).

## Decals (box parts only)

```js
{ face: 'front', rect: [x, y, w, h], color: 'ink-2', depth: 1.5, line: true }
{ face: 'front', disc: [x, y, dia],  color: 'glass', depth: 14 }
{ face: 'back',  label: [x, y, w, h], text: 'BB-01', size: 10, color: 'ink', weight: 700 }
```

The face-local origin is the face's **top-left as you look straight at that face**: `x` goes right and `y` goes down. A face's size:

| face | width | height |
| --- | --- | --- |
| front, back | w | h |
| left, right | d | h |
| top | w | d (y=0 at the back edge) |
| bottom | w | d (y=0 at the front edge) |

- `depth < 3`: printed flat on the face (panels, vents, seams, screws).
- `depth >= 3`: extruded into a real box or cylinder that sticks out of the face (lens stack, buttons, door frame). Deeper decals draw over shallower ones.
- A label always draws on top of the shapes on its face. Labels are monospace and uppercase, size 6 to 14.
- Default colour `ink`, default depth `1.5`.
- A decal is part of its box. If the simulator has to light, press or turn something (an LED lens, a button cap, a knob), make it a **separate part with an `id`**, not a decal.

## Colours: palette keys only

Use only these keys (from `PALETTE_TOKENS` in `parts.ts`). The renderer rejects anything else, including hex values.

| role | keys |
| --- | --- |
| light body shells | `raised`, `sand`, `amber`, `blue`, `green`, `mint`, `violet` |
| strong accents | `rust`, `red-ink`, `green-3`, `green-2`, `gold`, `glass` |
| dark parts | `ink`, `ink-2`, `lens`, `tread`, `muted`, `line-strong` |
| 3D specials | `pcb` (circuit boards), `mat` (grass, play mat), `glow` (lights on), `error` (fault), `coach`/`coach-2` (Pin only) |

## Style (the Butter Bot look)

- **Chunky toy.** Big readable masses, built only from boxes and cylinders. Build curves and organic shapes (a horse, a tree) as stacked or rotated blocks, like a wooden toy or voxel figure. Don't try for realism.
- **Two or three body colours** plus one or two accents. Most area is a light shell (`raised`, `sand` or a pastel); dark keys go on small parts (wheels, lenses, slots).
- **Detail every side, for 360° viewing.** Students rotate objects, so the back, the sides and the **bottom** each need something: screws (4 small `line-strong` discs), vent slots (3 to 4 thin `ink-2` rects), seams, a label plate, a battery hatch, panel lines.
- **Parts touch.** Nothing floats, and nothing pokes through a surface it should sit under. Joints overlap by a few units, never leave a gap.
- **One label or name plate** on the back or bottom (model code, name). Keep text short.

## Markers (simulation points)

Markers tell the simulator where a wire plugs in and which part lights, moves or senses. They are in the same coordinates as the parts (`y` down). Compute them from the same constants as the geometry, never as hand-typed numbers.

```js
markers: [
  { name: 'PIN_VCC',     at: [x, y, z], dir: '+y', row: 'J1' },             // tip of a pin, or the mouth of a socket
  { name: 'EMIT_PWR',    at: [x, y, z], dir: '+z', part: 'led-pwr' },       // the mesh that glows
  { name: 'PRESS_BTN',   at: [x, y, z], dir: '-y', part: 'btn-cap', travel: 3 },
  { name: 'PIVOT_SHAFT', at: [x, y, z], dir: '-y', part: 'horn', range: [0, 180] },
  { name: 'KNOB',        at: [x, y, z], dir: '-y', part: 'knob', range: [0, 270] },
  { name: 'SENSE_LIGHT', at: [x, y, z], dir: '+z' },                        // the sensing face and where it looks
  { name: 'SCREEN',      at: [x, y, z], dir: '+z', part: 'oled', size: [w, h] },
  { name: 'OPENING',     at: [x, y, z], dir: '-y' },                        // lab: jar mouth, bottle neck
]
```

- **`name`** is `<KIND>` or `<KIND>_<id>`. Kinds: `PIN`, `EMIT`, `PRESS`, `PIVOT`, `KNOB`, `SENSE`, `SCREEN`, and for lab objects `OPENING`, `POUR`, `LID`. Every `PIN_<name>` matches a pin `name` in the sim file. On boards with several functions, prefix the subpart: `LED1/EMIT`, `BTN1/PRESS`, `LED1/PIN_SIG`.
- **`dir`** is the way a wire plugs in, the light shines, the button is pressed or the sensor looks: `'+x' | '-x' | '+y' | '-y' | '+z' | '-z'`, or a vector `[x, y, z]`. Remember `y` is down: a pin pointing up is `'-y'`.
- **`part`** names the part `id` the simulator animates. It is required for `EMIT`, `PRESS`, `PIVOT`, `KNOB`, `SCREEN` and `LID`. `PRESS` also needs `travel` (units). `PIVOT` and `KNOB` need `range` ([min, max] degrees). `SCREEN` needs `size` ([w, h] units).
- **`row`** groups pins in one header (`J1`, `J2`...). The checker verifies that pins in a row are evenly spaced at `PITCH` and in the same order as in the sim file.

**Pitch.** Real headers are 2.54 mm apart, but these objects are toy-scale. Every header in the Hub uses the same pitch, **`PITCH = 10` units**, so that any part plugs into any breadboard in the simulator. Pin parts are about 2.4 units thick.

Helper for a row of pins (copy into your spec):

```js
const PITCH = 10
const DIRS = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] }
// A header row. start = where the first pin leaves the board; pins step along `along`, stick out toward `dir`.
function headerRow({ row, names, start, along = '+x', dir = '+y', len = 14, color = 'muted', prefix = '' }) {
  const step = DIRS[along], out = DIRS[dir]
  const parts = [], markers = []
  names.forEach((name, i) => {
    const base = start.map((c, k) => c + step[k] * i * PITCH)
    parts.push({ id: `pin-${row}-${i}`.toLowerCase(), box: [...base.map((c, k) => c + (out[k] * len) / 2), ...out.map((c) => (c ? len : 2.4))], color })
    markers.push({ name: `${prefix}PIN_${name}`, at: base.map((c, k) => c + out[k] * len), dir, row })
  })
  return { parts, markers }
}
// const j1 = headerRow({ row: 'J1', names: ['VCC', 'GND', 'AO'], start: [-10, 4, 0] })
// export default { name, parts: [...body, ...j1.parts], markers: [...j1.markers, { name: 'SENSE_LIGHT', ... }] }
```

For a female socket, put the marker at the socket mouth with `dir` pointing out of it. For a screw terminal, put it at the wire hole.

`render.mjs` draws the markers in three extra views (`Markers front`, `Markers back`, `Markers bottom`) into `markers.html`. Each marker is drawn as a dot, an arrow along `dir` and its name. Markers facing away from the camera are faded. To change these views, pass `markerViews: [{ label, yaw, pitch }]`.

## Simulation file (`<slug>.sim.json`)

This file sits next to the spec (`docs/3d-objects/<slug>.sim.json`). It holds the electrical facts, taken from the real part. It is required for the `iot` shelf and optional for `lab`.

```json
{
  "slug": "ldr-module",
  "archetype": "analog_sensor",
  "source": "https://.../datasheet.pdf",
  "real_size_mm": [32, 14, 8],
  "pins": [
    { "name": "VCC", "type": "power_in", "voltage": [3.3, 5], "connector": "male_header", "pitch_mm": 2.54 },
    { "name": "GND", "type": "ground", "connector": "male_header", "pitch_mm": 2.54 },
    { "name": "AO", "label": "A0", "type": "analog_out", "connector": "male_header", "pitch_mm": 2.54 }
  ],
  "buses": [],
  "behaviour": [{ "marker": "SENSE_LIGHT", "senses": "light" }],
  "failure": { "overvoltage": 6, "reverse_polarity": "no_output" },
  "subparts": []
}
```

- **`archetype`**: `power`, `passive`, `emitter`, `input`, `analog_sensor`, `digital_sensor`, `actuator`, `mcu`, `comms`, `display`, `breadboard`, `substance`, `container`.
- **Pins**:
  - List them in the order printed on the board.
  - `name` is unique. Where the board repeats a label (two `GND` pins), use `GND`, `GND_2`, and set `label` to the printed text.
  - **`type`**: `power_in`, `power_out`, `ground`, `digital_in`, `digital_out`, `digital_io`, `analog_in`, `analog_out`, `pwm`, `i2c_sda`, `i2c_scl`, `spi_mosi`, `spi_miso`, `spi_sck`, `spi_cs`, `uart_tx`, `uart_rx`, `other`.
  - **`connector`**: `male_header`, `female_header`, `grove`, `jst_ph`, `jst_xh`, `screw_terminal`, `usb_c`, `micro_usb`, `wire_lead`, `solder_pad`, `pogo`, `breadboard_hole`.
- **`buses`**: `{ "type": "i2c" | "spi" | "uart" | "onewire", "address"?: "0x3C", "pins": [...] }`.
- **`behaviour`**: one entry per non-pin marker. `marker` is the marker name, and the other keys say what it does (`senses`, `emits`, `moves`).
- **`subparts`**: for a board with several functions, `{ "id": "LED1", "archetype": "emitter", "pins": [...], "behaviour": [...] }`. Inside a subpart, write marker names without the prefix. The checker adds `LED1/`.
- **Unverified facts**: put `"unverified": true` on any pin or entry you could not confirm from a source. It is reported, never hidden.

`render.mjs` and `hub-seed.mjs` both check the markers against this file:

- Every pin has exactly one marker, and every marker has a pin or a behaviour entry.
- Rows are spaced at `PITCH` and follow the pin order.
- `part` ids exist.
- No marker floats away from the object.

`render.mjs` prints the problems. `hub-seed.mjs` refuses to write the seed while there are errors.

## Views

The default is 6 views: Front-right, Back-right, Back-left and Front-left (pitch 22°), Top (pitch 70°) and Bottom (pitch −55°). To override, pass `views: [{ label, yaw, pitch }]` (yaw 0 = straight at the front, positive yaw orbits toward the right side). Drop `Bottom` when the object sits on a base plate, because the view only shows the plate.
