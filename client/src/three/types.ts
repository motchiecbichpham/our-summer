import type * as THREE from 'three'
import { type AnchorKind } from './kitSlugs'
import { type ModelBuilder } from './parts'

export type KitView = {
  id: string
  target: [number, number, number]
  dist: number
  yaw: number
  pitch: number
}

export type KitDevice = {
  build: (builder: ModelBuilder) => THREE.Group
  yaw?: number
  pitch?: number
  anchors?: KitAnchor[]
  piece?: (builder: ModelBuilder) => THREE.Group
  /**
   * The point of the part that goes into an anchor (for example the tip of its first leg), in model space,
   * and the turn (around the vertical axis) it must have to fit. Without it, a part is placed by its bounding box.
   */
  seat?: { at: [number, number, number]; yaw?: number }
}

export type KitAnchor = {
  id: string
  kind: AnchorKind
  position: [number, number, number]
  normal?: [number, number, number]
  /** For a plug or port with a cable: the cable's length, in model units. */
  cableLength?: number
  /** Radius of the anchor's dot on the board (default 6, or 9 for places a part goes). */
  size?: number
}

export type KitScenery = {
  build: (builder: ModelBuilder) => THREE.Group
  anchors: KitAnchor[]
  position: [number, number, number]
  rotation: [number, number, number]
}

export type KitBoard = {
  mat: (builder: ModelBuilder) => THREE.Group
  /** The device that starts on the mat (the Butter Bot robot), or none when every device starts in the tray. */
  base?: string
  basePosition: [number, number, number]
  scenery: Record<string, KitScenery>
  view: { target: [number, number, number]; dist: number; yaw: number; pitch: number }
}

export type KitDefinition = {
  slug: string
  devices: Record<string, KitDevice>
  views: KitView[]
  build: (viewId: string, builder: ModelBuilder) => THREE.Group
  board?: KitBoard
}
