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
