---
name: figma-3d-object
description: Use when the user asks for a 3D object, device, character, prop or scene piece (a house, a horse, a robot, a sensor, a tree...) designed in the Our Summer / Butter Bot 3D style, including the simulation markers (pins, lights, buttons, sensors) for devices. Stops at the local design (spec, sim file, 6-view preview, marker views, SVGs); pushes to Figma only when the user explicitly asks.
---

# Figma 3D object

Turn a short request ("a horse", "a greenhouse with a fan") into a token-coloured, outlined, toy-like 3D object in the Butter Bot style. Render it from 6 angles and deliver the local design: the spec, a preview and one SVG per view. **Don't push to Figma** unless the user explicitly asks for it in this request.

The object is a **spec** (boxes, cylinders, face details) in the same model as `ModelBuilder` in `client/src/three/parts.ts`. `scripts/render.mjs` projects it, shades faces with the KitViewer light rig, and writes the Figma code.

## Steps

1. **Design.** Read [spec.md](spec.md) in full. A one-word request needs no questions: pick a toy-like take that fits Our Summer (IoT, farms, homes, science) and note your assumptions for the final message. Ask only when the request contradicts itself.
2. **Sim file first (devices).** For anything a student wires or plugs in (a sensor, board, actuator, module, battery holder, breadboard), write `docs/3d-objects/<slug>.sim.json` before the spec (spec.md "Simulation file"). Pins come from the real part's datasheet or silkscreen, in printed order, with the source cited. Never guess a pin; mark anything unconfirmed `"unverified": true`. Props, buildings and characters need no sim file. For lab ingredients it is optional.
3. **Write the spec** to `docs/3d-objects/<slug>.mjs`. Start from the helpers in [examples/butter-bot.mjs](examples/butter-bot.mjs) (devices) or [examples/house.mjs](examples/house.mjs) (buildings, rotated roof, tree). Sketch the main masses first, then add detail to every face.
   - For devices, build the pins with the `headerRow` helper (spec.md "Markers") so parts and `PIN_*` markers come from one loop at the Hub `PITCH`.
   - Add a marker for every `behaviour` entry in the sim file.
   - Anything that lights, moves or is pressed is a separate part with an `id`, not a decal.
4. **Render** into the scratchpad:
   ```bash
   node .claude/skills/figma-3d-object/scripts/render.mjs docs/3d-objects/<slug>.mjs <scratchpad>/<slug>
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
     --window-size=1300,1100 --screenshot=<scratchpad>/<slug>/preview.png file://<scratchpad>/<slug>/preview.html
   # devices with markers:
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
     --force-device-scale-factor=2 --window-size=1300,600 --screenshot=<scratchpad>/<slug>/markers.png file://<scratchpad>/<slug>/markers.html
   ```
   - Read `preview.png`. If a view is cut off, raise the window height.
   - The render output ends with a `simulation` block (`errors`, `warnings`, `unverified`). Fix every error. Fix every warning unless you can say why it is right.
   - Read `markers.png` and compare it with the real board: each pin name sits on the right physical pin, and every arrow points the way a wire plugs in.
5. **Review and fix** against the checklist below, then re-render. Stop once all 6 views read cleanly, the marker views match the real part, and the simulation block has no errors. This usually takes 1 to 3 rounds.
6. **Stop here.** Don't load Figma tools or call `use_figma`.
7. **Report:**
   - The spec path, and the sim file path if there is one.
   - The `preview.png` and `markers.png` paths.
   - The SVG paths (each can be dragged straight into Figma).
   - The design assumptions you made.
   - Every `unverified` pin fact and every remaining warning.

## Review checklist

| Look for | Fix |
| --- | --- |
| A part pokes through a roof, shell or slope | Shrink or step it so it stays under the surface (see the gable blocks in `house.mjs`) |
| A gap at a joint or ridge | Overlap parts by a few units, or add a cap part (see `ridge` in `house.mjs`) |
| A floating part | Make it touch its parent; remember `y` is down |
| A plain back, side or bottom | Add screws, vents, seams, a label plate, a hatch |
| A label hidden or mirrored | Check its face; labels read correctly from outside that face |
| A part on the wrong side | Front is `+z`, right is `+x`; for rotation signs, see spec.md |
| Muddy or too many colours | Use one light shell, one or two accents, and dark keys for small parts only |
| A pin label on the wrong physical pin, or a row in the wrong order | Fix the `names` order in `headerRow` to match the silkscreen; the checker compares it with the sim file |
| A marker arrow points into the body | Flip `dir`; remember `y` is down, so "up" is `'-y'` |
| An LED, button cap, knob or servo horn drawn as a decal | Make it its own part with an `id` and point the marker's `part` at it |
| Pin spacing warning | Use `PITCH` from spec.md, never a hand-typed gap |
| A marker floats | Put it at the pin tip, socket mouth or sensing face, touching the part |

## Send to Figma (only if explicitly asked)

Skip this section unless the user asks to send the design to Figma.

1. Load the tools with ToolSearch, query `figma`. They are named `mcp__claude_ai_Figma__*` (`use_figma`, `get_screenshot`, and a session tool).
   **If no Figma tools exist,** stop here. Tell the user the Figma connector isn't connected in this session; the SVG paths from step 3 remain the deliverable.
2. Use the file the user names. Otherwise use the file in the `figma-3d-devices-file` memory (key `YvarBrSulIRqafckNEV3nQ`). If the tools ask for a session, open one first, as their own instructions say.
3. Read `<scratchpad>/<slug>/figma.js` and pass its **entire content, unchanged**, as the `use_figma` code. It carries the renderer and the spec (about 25 to 30 KB), builds all 6 views inside Figma on the page **3D Objects**, and binds each fill to the matching variable in the `Theme / Light` collection. Darker faces get a black overlay and lit faces a white one, so the base colour stays a token. Running it again replaces existing views of the same name.
4. Check the returned JSON:
   - `taggedLayers: 0` means the SVG import dropped the layer names, so fills are plain hex, not tokens. Tell the user.
   - A non-empty `unboundColours` lists palette keys with no matching Figma variable. Name them for the user.
   - Specs with markers also get `View=Markers front/back/bottom` variants, so reviewers can check the pinout in Figma. Their dots, arrows and labels keep plain hex colours on purpose; they are review aids, not part of the design.
5. Call `get_screenshot` on the `componentSet` id and compare it with `preview.png`. The in-plugin `node.screenshot()` is not a reliable check.
6. The Starter plan caps Figma calls. Budget one `use_figma` and one `get_screenshot` per object. Do all iteration on the local preview, never in Figma.

Link format: `https://www.figma.com/design/<fileKey>?node-id=<id with ":" replaced by "-">`.

## Bringing it into the app (only if asked)

Spec calls map 1:1 to `ModelBuilder` (`box` → `b.part`, decals → `b.rect` / `b.disc` / `b.label`, a z-axis `cyl` → `b.cylZ(g, x, y, z - len / 2, dia, len, color)`). Kit files live in `client/src/three/kits/`; follow `butterBot.ts`. Remember that `b.part` takes `cy` with y down, as specs do.

For the Device Hub, `scripts/hub-seed.mjs` stores the object as `model = { parts, markers?, sim? }`.
- Markers use the same y-down coordinates as the parts. `marker.part` names the part `id` the simulator animates.
- `sim` is the sim file unchanged.
- The seed refuses to write while the simulation check has errors.
- On the `iot` shelf the sim file is required.

## Backfilling existing devices

`hub-seed.mjs` refuses slugs that are already seeded. To add markers and a sim file to a device that is already in `hub_device` (iot shelf), use `scripts/hub-sim-backfill.mjs`:

```bash
node .claude/skills/figma-3d-object/scripts/hub-sim-backfill.mjs docs/3d-objects/<slug>.mjs <slug> [--with-parts] [out.sql]
```

- It reads `<slug>.sim.json` next to the spec, runs the simulation check with the sim file required, and refuses to write on errors.
- It writes `server/db/seeds/015_hub-sim-<slug>.sql` (generated, don't edit), an idempotent `update` that merges `markers` and `sim` into `model`. It never inserts a row.
- **Default (geometry unchanged):** the SQL raises if `model->'parts'` in the database differs from the spec's parts, so markers can never attach to changed geometry. Use it when the spec is the archived spec (`docs/3d-objects/archive/<slug>.mjs`) uncommented, plus markers.
- **`--with-parts` (geometry fixed):** the SQL also replaces `model.parts`. Use it when the pins had to move to `PITCH` or an interactive part had to become its own part. That changes the design, so push it to Figma first.
- Dry-run into the scratchpad (pass an `out.sql` there) before writing into `server/db/seeds/`.
