# Case 2: A light for Grandma's stairs

> **2026-11-24:** this case was removed from the database and the seeds while the IoT lab is rebuilt. Its devices will be Device Hub objects. The story below is kept for the rebuild.

Status: **draft 2026-11-23**, waiting for review. Seeded in English only (`server/db/seeds/016_hue-night-stairs.sql`), published so it shows in the list; FR and VI fall back to English until the translations are approved. Its mission (22 build steps on the Arduino Starter Kit board) is playable; see "Simulation".

Kit: **Arduino Starter Kit** (the official kit from Arduino, code K000007, with an Arduino Uno and a 170-page projects book of 15 projects). The story only uses what the kit really has. It is the second mission and the first one built with wires on a breadboard, so it also tests the hands-on board (see [the hands-on spec](../specs/practice-hands-on.md)) on parts the Butter Bot kit doesn't have: a board screwed to a base, parts pushed into a breadboard, jumper wires pin to pin, and a USB cable.

## What the kit has

From the kit's parts list ([Adafruit's listing of the kit from Arduino.cc](https://www.adafruit.com/product/1078); the official store page couldn't be read when this was written):

| Part | Used in this case? |
| ---- | ------------------ |
| Arduino Uno, USB cable | **Yes** |
| Breadboard (400 points), easy-to-assemble wooden base | **Yes**, as the work surface (scenery) |
| 70 solid core jumper wires | **Yes** |
| 6 phototransistors | **Yes, 1** |
| 3 potentiometers 10 kΩ | **Yes, 1** |
| 10 pushbuttons | **Yes, 1** |
| 1 LED (bright white) | **Yes** |
| Resistors: 220 Ω ×20, 10 kΩ ×20 (and other values) | **Yes**: one 220 Ω for the LED, one 10 kΩ for the light sensor, one 10 kΩ for the button |
| Temperature sensor [TMP36], tilt sensor, 16×2 LCD, RGB LED, coloured LEDs, DC motor, servo, piezo, H-bridge, optocoupler, MOSFETs, capacitors, diodes, gels, pin strip, 9V battery snap, stranded wires | No, kept for later cases |

**To check before seeding:**
- **The light sensor.** The official list says *phototransistors*; some retailers list *photoresistors (LDR)* for older kits. The story says "light sensor" so it stays true either way, but the 3D model and its pins differ. The Device Hub has an LDR (`ldr`) but no phototransistor yet, so one would need to be designed (with the 3d-object agent).
- **Screws for the Uno on the wooden base.** The list doesn't name them. If the real kit has none, the Uno is placed on the base without `tighten`.
- **Resistors as devices.** A device's `kind` is `sensor`, `actuator`, `controller` or `connectivity`; a resistor is none of these. See "Open questions".

## The case

| Field | Value | Limit |
| ----- | ----- | ----- |
| `slug` | `hue-night-stairs` | |
| `name` | A light for Grandma's stairs | 28 / 80 |
| `short_description` | Grandma Hoa lives in a narrow tube house in Huế. At night she climbs steep stairs in the dark to reach the toilet downstairs. Build a light that helps her find each step. | 170 / 240 |
| `mission` | Make a light that switches on when Grandma presses a button in the dark, stays on long enough for the stairs, then switches off by itself. A knob sets how dark is "dark". | 170 / 300 |
| `location_name` / `country_code` | Huế, Vietnam / `VN` | |
| `domain` | `health` | |
| `age_group` / `difficulty` | `secondary` / 2 | |
| `estimated_minutes` | 60 | |
| cover image | rendered from our own 3D model of the finished build, like Hanoi | |
| `cover_image_alt` | The finished build: an Arduino Uno and a breadboard on a wooden base, with a white LED, a button, a knob and a light sensor wired together | |

### `story_setting` (497 / 1000)

> Huế is a quiet city on the Perfume River. Many families there live in tube houses: narrow and deep, a few metres wide, with rooms stacked on top of each other and steep stairs in between.
>
> Grandma Hoa is 78. She lives with her son's family in one of these houses. Her bedroom is on the first floor, and the only toilet is on the ground floor, at the back.
>
> An, her granddaughter, is 13. She sleeps in the room next to Grandma's, and she has just been given an Arduino starter kit for her birthday.

### Characters

| `position` | `name` | `role` | `description` |
| ---------- | ------ | ------ | ------------- |
| 1 | Bà Hoa (Grandma Hoa) | An's grandmother, 78 | Proud and independent. She doesn't want to wake anyone up at night, so she never asks for help. |
| 2 | An | Student, 13 | Curious and patient. She has opened the kit's projects book, but hasn't built anything useful yet. |
| 3 | Mr. Tuấn | An's father | Worried about his mother, but he works early and sleeps deeply. |

### `story_problem` (412 / 1000)

> Grandma Hoa gets up once or twice every night. The light switch for the stairs is at the bottom, so she walks down in the dark, one hand on the wall, feeling for each step with her foot.
>
> She won't leave a light on all night: it shines into An's room, and she says it wastes electricity. Last week she missed the last step and caught herself on the door frame. She laughed about it at breakfast. Nobody else did.

### `story_stakes` (229 / 500)

> Falls are dangerous for older people, and a fall at night, when everyone is asleep, can go unnoticed for hours. If nothing changes, Grandma will keep walking down steep stairs in the dark, and one night she may not catch herself.

### `real_world_note` (271 / 500)

> According to the World Health Organization, falls are the second leading cause of death from unintentional injuries worldwide, and adults over 60 are among those most at risk. Good lighting on stairs, especially at night, is one of the simplest ways to make a home safer.

**Facts to check before publishing:** the WHO fall facts come from its fact sheet "Falls" (falls as the second leading cause of unintentional injury deaths; older adults at highest risk of death or serious injury). The lighting advice is common in fall-prevention guidance, but it is general advice, not a WHO figure, which is why it is written separately. Tube houses (*nhà ống*) with steep stairs are common in Vietnamese cities. I can add sources.

### Devices (`case_study.devices`)

| `position` | Device (`slug`) | `kind` | `quantity` | `purpose` (≤160) |
| ---------- | --------------- | ------ | ---------- | ---------------- |
| 1 | Light sensor (`light-sensor`) | sensor | 1 | Tells the board whether the stairs are dark. |
| 2 | Knob (`potentiometer`) | sensor | 1 | Lets An set how dark it must be before the light comes on. |
| 3 | Push button (`push-button`) | sensor | 1 | Grandma presses it beside her bed to ask for the light. |
| 4 | Microcontroller (`arduino-uno`) | controller | 1 | The brain: reads the button, the knob and the light sensor, and decides. |
| 5 | White LED (`led-white`) | actuator | 1 | Lights the stairs, softly enough not to wake An. |
| 6 | Resistor 220 Ω, 10 kΩ | ? | 3 | See "Open questions" |

Catalogue descriptions (`device.short_description`, ≤160), for the new devices:

| Device | `short_description` |
| ------ | ------------------- |
| `light-sensor` | Senses how much light falls on it, so a board can tell day from night. |
| `potentiometer` | A knob that turns: the board reads how far it is turned. |
| `push-button` | A small button that closes a circuit while it is pressed. |
| `arduino-uno` | A small computer board that reads sensors and controls lights and motors. |
| `led-white` | A small, bright light that uses very little power. |

The rules students will build, in later lessons:
1. **Dark + button:** if it is darker than the knob's setting and Grandma presses the button, the LED comes on.
2. **Off by itself:** after 2 minutes the LED fades out.
3. **Daytime:** if it is light, the button does nothing.

## Simulation

Built 2026-11-23. Seeded by `server/db/seeds/017_hue-night-stairs-simulation.sql`. The kit board is `client/src/three/kits/arduinoStarter.ts`: the parts' shapes and pin positions come from their Device Hub models at runtime (`arduino-uno`, `breadboard`, `phototransistor`, `potentiometer`, `push-button`, `led` recoloured white, `resistor-220`, `resistor-10k`). The anchor ids are in `client/src/three/kitSlugs.ts`.

- **Scenery:** the wooden base (with the `mount-uno` spot) and the breadboard. The breadboard's three demo jumpers are left out.
- **Breadboard anchors:** parts go into holes in rows A and C (or J and H on the other side); wires go into row D (or G); each power rail has 5 wire holes (`rail-top-plus-1` to `-5`, and so on). Labels read "Hole 3A" or "+ rail (top) 1".
- **Parts go in by their legs:** a part is placed so that its first leg (the one nearest the back, then the left) sits in the chosen hole, and every other leg lands in a hole too (checked by `kitSlugs.test.ts`). The push button has to be turned a quarter turn to fit, so its connected legs sit in one column.
- **Wires** count whichever end they are started from.

**Start:** everything in the tray.

**Goal (22 facts):**

| # | Step | From | To |
| - | ---- | ---- | -- |
| 1 | `mount` | Arduino Uno | wooden base · `mount-uno` |
| 2–3 | `connect_wire` | Uno `5v`, `gnd` | top + rail, top − rail |
| 4 | `insert` | light sensor | hole `c3-a` (legs in 3A, 4A) |
| 5 | `insert` | resistor 10 kΩ (1) | hole `c4-c` (to 8C) |
| 6–8 | `connect_wire` | holes 3D, 8D; Uno `a0` | top + rail, top − rail; hole 4D |
| 9 | `insert` | knob | hole `c11-a` (legs in 11A, 13A, 15A) |
| 10–12 | `connect_wire` | holes 11D, 15D; Uno `a1` | top + rail, top − rail; hole 13D |
| 13 | `insert` | push button | hole `c18-a` (turned: legs in 18A, 18E, 20A, 20E) |
| 14 | `insert` | resistor 10 kΩ (2) | hole `c20-c` (to 24C) |
| 15–17 | `connect_wire` | holes 18D, 24D; Uno `d2` | top + rail, top − rail; hole 20D |
| 18 | `insert` | white LED | hole `c5-j` (anode 5J, cathode 6J) |
| 19 | `insert` | resistor 220 Ω | hole `c6-h` (to 10H) |
| 20–22 | `connect_wire` | Uno `gnd-2`; hole 10G; Uno `d9` | bottom − rail (twice); hole 5G |

The phototransistor's leg order (which leg is the collector) is not confirmed: see `docs/3d-objects/phototransistor.sim.json`.

## Decisions (2026-11-23)

- **Resistors** are devices of the case, with a new kind `component` (migration `016_device_component.sql`).
- **Light sensor:** a phototransistor, as in the official parts list. It was designed for the Device Hub (`docs/3d-objects/phototransistor.mjs`).
- **Screws for the Uno:** not in the parts list, so there is no tightening step.

## Open questions

1. **Story:** is Huế, Grandma Hoa and a night-time stair light right? Or would you prefer another place or problem for the same kit?
2. **Difficulty and time:** 2 and 60 minutes, for 22 steps with wiring (Hanoi has 9).
3. **Translations:** FR and VI, once the story is approved.
