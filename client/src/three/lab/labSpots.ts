// The lab's table spots, outside the three.js chunk, so the page and tests can check them without loading three.
// Every lab item is drawn with its Device Hub object (`material.lab.hub_device`, see `lab/items.ts`).
import { type LabSpot } from '../../api/types'

/** Where each spot is on the table top, in model units (x right, z towards the viewer). */
export const LAB_SPOT_AT: Record<LabSpot, [x: number, z: number]> = {
  'table-left': [-300, 70],
  'table-centre': [0, 70],
  'table-right': [300, 70],
  'table-back-left': [-170, -150],
  'table-back-right': [170, -150],
}
