export const KIT_SLUGS_WITH_MODELS = ['butter-bot', 'arduino-starter-kit'] as const

export const KIT_DEVICE_SLUGS: Record<string, readonly string[]> = {
  'butter-bot': [
    'gas-sensor',
    'temp-humidity-sensor',
    'motion-sensor',
    'led-module',
    'ir-module',
    'robot-controller',
    'speaker',
  ],
  'arduino-starter-kit': ['light-sensor', 'potentiometer', 'push-button', 'arduino-uno', 'led-white', 'resistor-220', 'resistor-10k'],
}

/**
 * Kits built from Device Hub models: each device (and scenery piece) of the kit and the hub model it uses.
 * Their 3D shapes and pin positions come from the hub at runtime; the anchor ids below are fixed here so
 * the page and the tests can check facts without loading three.js.
 */
export const KIT_HUB_MODELS: Record<string, Record<string, string>> = {
  'arduino-starter-kit': {
    'light-sensor': 'phototransistor',
    potentiometer: 'potentiometer',
    'push-button': 'push-button',
    'arduino-uno': 'arduino-uno',
    'led-white': 'led',
    'resistor-220': 'resistor-220',
    'resistor-10k': 'resistor-10k',
    breadboard: 'breadboard',
  },
}

/** Breadboard holes used as anchors. Parts go in rows A and C (or J and H), wires in row D (or G). */
export const BREADBOARD = {
  columns: 30,
  slotRows: { A: 0, C: 2, J: 0, H: 2 } as Record<string, number>,
  wireRows: { D: 3, G: 3 } as Record<string, number>,
  rails: ['RAIL_TOP_PLUS', 'RAIL_TOP_MINUS', 'RAIL_BOT_PLUS', 'RAIL_BOT_MINUS'],
  railHoles: 5,
}
/** Anchor ids are slugs: breadboard holes `c3-a`, rail holes `rail-top-plus-1`, Uno pins `5v`, `gnd-2`, `a0`. */
export const holeId = (column: number, row: string) => `c${column}-${row.toLowerCase()}`
export const railId = (rail: string, hole: number) => `${rail.toLowerCase().replace(/_/g, '-')}-${hole}`
export const pinId = (pin: string) => pin.toLowerCase().replace(/_/g, '-')

const breadboardAnchors = (): AnchorInfo[] => {
  const anchors: AnchorInfo[] = []
  for (let c = 1; c <= BREADBOARD.columns; c++) {
    for (const row of Object.keys(BREADBOARD.slotRows)) anchors.push({ id: holeId(c, row), kind: 'slot' })
    for (const row of Object.keys(BREADBOARD.wireRows)) anchors.push({ id: holeId(c, row), kind: 'pin' })
  }
  for (const rail of BREADBOARD.rails) for (let i = 1; i <= BREADBOARD.railHoles; i++) anchors.push({ id: railId(rail, i), kind: 'pin' })
  return anchors
}

/** The Arduino Uno's header pins, as in docs/3d-objects/arduino-uno.sim.json. */
export const UNO_PINS = [
  'SCL', 'SDA', 'AREF', 'GND', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0',
  'NC', 'IOREF', 'RESET', '3V3', '5V', 'GND_2', 'GND_3', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5',
] as const

export type AnchorKind = 'port' | 'pin' | 'slot' | 'mount' | 'spot' | 'screw' | 'latch' | 'button' | 'plug' | 'connector'
export type AnchorInfo = { id: string; kind: AnchorKind }

const MODULE_ANCHORS: readonly AnchorInfo[] = [
  { id: 'port', kind: 'port' },
  { id: 'pin-a', kind: 'pin' },
  { id: 'pin-b', kind: 'pin' },
  { id: 'screw', kind: 'screw' },
]

export const KIT_ANCHORS: Record<string, Record<string, readonly AnchorInfo[]>> = {
  'butter-bot': {
    'robot-controller': [
      { id: 'slot-1', kind: 'slot' },
      { id: 'spot-left', kind: 'spot' },
      { id: 'spot-right', kind: 'spot' },
      { id: 'spot-top', kind: 'spot' },
      { id: 'mount-back', kind: 'mount' },
      { id: 'connector-front', kind: 'connector' },
      { id: 'port-1', kind: 'port' },
      { id: 'port-2', kind: 'port' },
      { id: 'pin-1', kind: 'pin' },
      { id: 'pin-2', kind: 'pin' },
      { id: 'power', kind: 'button' },
    ],
    'gas-sensor': MODULE_ANCHORS,
    'temp-humidity-sensor': MODULE_ANCHORS,
    'motion-sensor': MODULE_ANCHORS,
    'led-module': MODULE_ANCHORS,
    'ir-module': MODULE_ANCHORS,
    speaker: [
      { id: 'screw-1', kind: 'screw' },
      { id: 'latch', kind: 'latch' },
      { id: 'plug', kind: 'plug' },
    ],
    'module-panel': ['led', 'temp', 'gas', 'pir', 'ir', 'perf'].map((m) => ({ id: `slot-${m}`, kind: 'slot' as const })),
  },
  'arduino-starter-kit': {
    'arduino-uno': UNO_PINS.map((pin) => ({ id: pinId(pin), kind: 'pin' as const })),
    breadboard: breadboardAnchors(),
    'wooden-base': [{ id: 'mount-uno', kind: 'mount' }],
  },
}

export const KIT_BASE: Record<string, string> = { 'butter-bot': 'robot-controller' }

export const KIT_SCENERY: Record<string, readonly string[]> = {
  'butter-bot': ['module-panel'],
  'arduino-starter-kit': ['wooden-base', 'breadboard'],
}

export const anchorsOf = (kitSlug: string | null | undefined, part: string): readonly AnchorInfo[] =>
  (kitSlug && KIT_ANCHORS[kitSlug]?.[part]) || []

export const SIDES = ['front', 'right', 'back', 'left', 'top', 'bottom'] as const
export type Side = (typeof SIDES)[number]

export const ANGLES = [
  'front',
  'frontRight',
  'right',
  'backRight',
  'back',
  'backLeft',
  'left',
  'frontLeft',
  'top',
  'bottom',
] as const
export type Angle = (typeof ANGLES)[number]

export function hasKitModels(slug: string | null | undefined): boolean {
  return !!slug && (KIT_SLUGS_WITH_MODELS as readonly string[]).includes(slug)
}

export function hasDeviceModel(kitSlug: string | null | undefined, deviceSlug: string): boolean {
  return !!kitSlug && (KIT_DEVICE_SLUGS[kitSlug] ?? []).includes(deviceSlug)
}
