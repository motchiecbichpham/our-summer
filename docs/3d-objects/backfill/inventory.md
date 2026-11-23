# Device Hub simulation backfill: inventory

Generated 2026-11-23 from the database (`hub_device` on the iot shelf) and the archived specs.

- **Specs:** every iot device's archived spec (now in `archive/`, unchanged) was evaluated and its parts deep-compared with `model->'parts'`, with object keys compared order-insensitively and numbers exactly. All 51 matched, so there is no group C.
- **A:** pins and interactive parts are usable as they are. Markers and sim only; parts unchanged (the seed SQL checks this).
- **B:** geometry fixed: pins off the Hub `PITCH` (10 units), or an interactive part drawn as a decal or sharing an id. The `--with-parts` seed replaces `model.parts`.
- **Skipped:** no real pinout to model.

| slug | category | group | issues |
| --- | --- | --- | --- |
| arduino-uno | brain | B | pin pitch 7.62 ≠ PITCH; header sockets had no markers; 3 board LEDs shared one id; reset cap was a decal |
| esp32 | brain | B | pin pitch 7.62 ≠ PITCH; EN/BOOT caps were decals; both buttons shared one id |
| esp8266-nodemcu | brain | B | pin pitch 7.62 ≠ PITCH; RST/FLASH caps were decals; red "power" LED does not exist on the NodeMCU V2 (now the blue GPIO16 LED) |
| raspberry-pi-pico | brain | B | pin pitch 7.62 ≠ PITCH; BOOTSEL cap was a decal |
| raspberry-pi | brain | B | pin pitch 7.62 ≠ PITCH; PoE header kept as decoration (not a sim pin) |
| dht22 | senses | B | pin pitch 12.7 ≠ PITCH |
| ds18b20 | senses | A | wire-lead or pad pins, markers at the tips; no row |
| bmp280 | senses | B | pin pitch 15.24 ≠ PITCH |
| ldr | senses | B | pin pitch 27 ≠ PITCH; legs not on the grid |
| bh1750 | senses | B | pin pitch 15.24 ≠ PITCH |
| pir | senses | B | pin pitch 10.16 ≠ PITCH; TIME/SENS trimmers shared one id |
| hc-sr04 | senses | B | pin pitch 10.16 ≠ PITCH; both transducer cans shared one id |
| mq-2 | senses | B | pin pitch 10.16 ≠ PITCH; two LEDs shared one id |
| mq-135 | senses | B | pin pitch 10.16 ≠ PITCH; two LEDs shared one id |
| pms5003 | senses | B | pin pitch 8 (adapter holes) ≠ PITCH |
| soil-moisture | senses | B | pin pitch 8 ≠ PITCH |
| rain-sensor | senses | B | pin pitch 7.62 ≠ PITCH |
| water-level | senses | B | pin pitch 7.62 ≠ PITCH |
| flame-sensor | senses | B | pin pitch 10.16 ≠ PITCH; two LEDs shared one id |
| sound-sensor | senses | B | pin pitch 10.16 ≠ PITCH; two LEDs shared one id |
| reed-switch | senses | A | wire-lead or pad pins, markers at the tips; no row |
| mpu6050 | senses | B | pin pitch 15.24 ≠ PITCH |
| rfid-rc522 | senses | B | pin pitch 7.62 ≠ PITCH |
| dht11 | senses | B | pin pitch 12.7 ≠ PITCH; spec was active (not archived) and had no markers |
| push-button | input | B | pin pitch 30 x 60 legs ≠ PITCH; legs not on the grid |
| potentiometer | input | B | pin pitch 20 ≠ PITCH; legs not on the grid |
| keypad-4x4 | input | B | pin pitch 7.6 (connector) ≠ PITCH; ribbon left from the top edge (real keypad: bottom edge); 16 keys shared one id |
| led | actuators | B | pin pitch 20.4 ≠ PITCH; legs not on the grid |
| rgb-led | actuators | B | pin pitch 20 to 20.4 ≠ PITCH; legs not on the grid |
| buzzer | actuators | B | pin pitch 46 ≠ PITCH; legs not on the grid |
| speaker | actuators | A | wire-lead or pad pins, markers at the tips; no row |
| relay | actuators | B | pin pitch 10.16 ≠ PITCH; two LEDs shared one id; screw terminal had no markers |
| dc-motor | actuators | A | wire-lead or pad pins, markers at the tips; no row; shaft-flat is a separate id and stays still while "shaft" spins (cosmetic) |
| servo | actuators | B | pin pitch 8 (plug holes) ≠ PITCH; horn cross arm had its own id (would not turn with the horn) |
| water-pump | actuators | A | wire-lead or pad pins, markers at the tips; no row |
| mini-fan | actuators | A | wire-lead or pad pins, markers at the tips; no row; blades share the id "blade"; simulator spins them about the hub |
| solenoid-lock | actuators | A | wire-lead or pad pins, markers at the tips; no row |
| lcd-1602 | displays | B | header already at PITCH; contrast knob was a decal (no rescale) |
| oled | displays | B | pin pitch 12.7 ≠ PITCH |
| seven-segment | displays | B | pin pitch 20 ≠ PITCH; socket labels on the wrong rows (G F COM A B row is the back row); segments were decals |
| ir-transmitter | comms | B | pin pitch 10.16 ≠ PITCH |
| hc-05 | comms | B | pin pitch 10.16 ≠ PITCH; button cap was a decal |
| lora | comms | B | pin pitch 15.24 ≠ PITCH |
| sim800l | comms | B | pin pitch 12.7 ≠ PITCH |
| aa-battery-holder | power | A | wire-lead or pad pins, markers at the tips; no row |
| battery-18650 | power | A | wire-lead or pad pins, markers at the tips; no row |
| solar-panel | power | A | wire-lead or pad pins, markers at the tips; no row |
| step-down | power | B | pads are solder pads (no pitch issue); trimmer screw was a decal (no rescale) |
| breadboard | wiring | B | pin pitch 6.35 (holes) ≠ PITCH |
| l298n | wiring | B | pin pitch 10.16 (control header) ≠ PITCH |
| chassis-kit | wiring | skipped | a frame with wheels, motors and an enclosure: no wires, terminals or pads are modelled, so there is no real pinout to attach (the TT motor is its own device, dc-motor) |

Totals: 10 A, 40 B, 1 skipped (51 iot devices).

## Lab shelf (not in scope)

baking-soda, vinegar, lemon-juice, citric-acid, chalk, table-salt, sugar, epsom-salt, cornstarch, water, carbonated-water, dish-soap, whole-milk, vegetable-oil, honey, food-colouring, red-cabbage-juice, turmeric, dry-yeast, raw-egg
