# 3D object spec

A spec is an ES module (`.mjs`) whose default export is `{ name, parts, views?, shadow? }`. Use plain loops and small helpers (copy them from `examples/butter-bot.mjs`) instead of repeating parts. It is the same model the app builds with `ModelBuilder` in `client/src/three/parts.ts`, so every call maps 1:1 to `b.part`, `b.rect`, `b.disc` and `b.label`.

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

## Views

The default is 6 views: Front-right, Back-right, Back-left and Front-left (pitch 22°), Top (pitch 70°) and Bottom (pitch −55°). To override, pass `views: [{ label, yaw, pitch }]` (yaw 0 = straight at the front, positive yaw orbits toward the right side). Drop `Bottom` when the object sits on a base plate, because the view only shows the plate.
