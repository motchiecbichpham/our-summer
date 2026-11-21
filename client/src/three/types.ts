import type * as THREE from 'three'
import { type ModelBuilder } from './parts'

/** A named camera framing, e.g. the whole kit or just the robot. */
export type KitView = {
  id: string
  target: [number, number, number]
  dist: number
  yaw: number
  pitch: number
}

/** Everything the viewer needs to show one kit. */
export type KitDefinition = {
  slug: string
  /** The first view is the default */
  views: KitView[]
  /** Builds the models for a view, in the current palette */
  build: (viewId: string, builder: ModelBuilder) => THREE.Group
}
