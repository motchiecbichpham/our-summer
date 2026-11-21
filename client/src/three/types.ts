import type * as THREE from 'three'
import { type ModelBuilder } from './parts'

/** A named camera framing of a whole scene, e.g. the whole kit or just the robot (used by tools). */
export type KitView = {
  id: string
  target: [number, number, number]
  dist: number
  yaw: number
  pitch: number
}

/** How one catalogue device (by `device.slug`) is drawn with this kit. */
export type KitDevice = {
  build: (builder: ModelBuilder) => THREE.Group
  /** Starting camera angle in radians (yaw 0 = front). Defaults: yaw 0.6, pitch 0.32 */
  yaw?: number
  pitch?: number
}

/** Everything the viewer needs to show one kit. */
export type KitDefinition = {
  slug: string
  /** Catalogue device slug → model. Devices missing here show "no 3D model yet". */
  devices: Record<string, KitDevice>
  /** Whole-scene framings, used by tools such as the cover renderer */
  views: KitView[]
  /** Builds the models for a view, in the current palette */
  build: (viewId: string, builder: ModelBuilder) => THREE.Group
}
