import type * as THREE from 'three'
import { type AnchorKind } from './kitSlugs'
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
  /** Where parts, plugs, cables and tools meet this device in the simulation (in the model's space) */
  anchors?: KitAnchor[]
  /** How it is drawn as a loose part on the simulation board, when that differs from `build` */
  piece?: (builder: ModelBuilder) => THREE.Group
}

/** A named spot on a device model: a port, pin, slot, mount point, screw, latch, button or plug. */
export type KitAnchor = {
  id: string
  kind: AnchorKind
  /** In the device model's space (y up) */
  position: [number, number, number]
  /** Which way a plug or part comes in. Without it, a part sits exactly at the anchor, in the device's orientation */
  normal?: [number, number, number]
}

/** A part of the kit on the mat that is not a device of the case, like the module panel. */
export type KitScenery = {
  build: (builder: ModelBuilder) => THREE.Group
  anchors: KitAnchor[]
  position: [number, number, number]
  rotation: [number, number, number]
}

/** The simulation board: the mat, the base device in the middle and the scenery parts. */
export type KitBoard = {
  mat: (builder: ModelBuilder) => THREE.Group
  base: string
  basePosition: [number, number, number]
  scenery: Record<string, KitScenery>
  /** Camera target and distance for the whole board */
  view: { target: [number, number, number]; dist: number; yaw: number; pitch: number }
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
  /** The simulation board, for kits with simulations */
  board?: KitBoard
}
