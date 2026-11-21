// Which kits have 3D models. Kept outside the three.js chunk so pages can check
// without downloading it.
export const KIT_SLUGS_WITH_MODELS = ['butter-bot'] as const

export type KitViewId = 'kit' | 'robot' | 'controller' | 'panel'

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
