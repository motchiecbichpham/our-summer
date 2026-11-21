// Entry of the lazily loaded 3D chunk. Import it with `await import('../three')`.
import { butterBot } from './kits/butterBot'
import { KitViewer, type KitViewerOptions } from './KitViewer'
import { type KitDefinition } from './types'

const kits: Record<string, KitDefinition> = { [butterBot.slug]: butterBot }

/** Creates a viewer for a kit, or throws if the kit has no models or WebGL is unavailable. */
export function createKitViewer(container: HTMLElement, kitSlug: string, options: KitViewerOptions) {
  const kit = kits[kitSlug]
  if (!kit) throw new Error(`No 3D models for kit "${kitSlug}"`)
  return new KitViewer(container, kit, options)
}

export type { KitViewer }
