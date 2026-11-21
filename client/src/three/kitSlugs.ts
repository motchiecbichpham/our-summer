// Which kits have 3D models. Kept outside the three.js chunk so pages can check
// without downloading it.
export const KIT_SLUGS_WITH_MODELS = ['butter-bot'] as const

/** Catalogue devices drawn by each kit. Must match `devices` in kits/*.ts (checked by a test). */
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
}

/** Where a part, plug, cable or tool meets a device. See docs/specs/practice-simulation.md, "Kit file changes". */
export type AnchorKind = 'port' | 'pin' | 'slot' | 'mount' | 'spot' | 'screw' | 'latch' | 'button' | 'plug' | 'connector'
export type AnchorInfo = { id: string; kind: AnchorKind }

const MODULE_ANCHORS: readonly AnchorInfo[] = [
  { id: 'port', kind: 'port' },
  { id: 'pin-a', kind: 'pin' },
  { id: 'pin-b', kind: 'pin' },
  { id: 'screw', kind: 'screw' },
]

/**
 * The anchors of each device and scenery part, per kit. Must match the `anchors` in kits/*.ts
 * (checked by a test), so pages and tests can check facts without loading three.js.
 */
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
}

/** The device that sits in the middle of the mat from the start (it never goes to the tray). */
export const KIT_BASE: Record<string, string> = { 'butter-bot': 'robot-controller' }

/** Parts of the kit that are on the mat but aren't devices of the case, like the module panel. */
export const KIT_SCENERY: Record<string, readonly string[]> = { 'butter-bot': ['module-panel'] }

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
