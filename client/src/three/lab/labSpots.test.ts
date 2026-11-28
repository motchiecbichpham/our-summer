import { describe, expect, it } from 'vitest'
import { openingHeight } from './items'
import { LAB_SPOT_AT } from './labSpots'
import { LAB_SPOTS, type HubModel, type LabRole } from '../../api/types'

// The seeds are the content: every lab item they name must be drawable from a Device Hub object.
const seeds = import.meta.glob<string>('../../../../server/db/seeds/*.sql', { query: '?raw', import: 'default', eager: true })
const sql = Object.values(seeds)

/** Hub models by slug: each seed row names the slug, then holds the model as `$json${"parts":…}$json$`. */
const hubModels = new Map(
  sql.flatMap((s) =>
    [...s.matchAll(/'([a-z0-9-]+)'[^$]*?\$json\$(\{"parts".*?)\$json\$/gs)].map(
      (m) => [m[1] as string, JSON.parse(m[2] as string) as HubModel] as const,
    ),
  ),
)

/** Every `material.lab` in the seeds. */
const labs = sql.flatMap((s) =>
  [...s.matchAll(/\$json\$(\{\s*"roles".*?)\$json\$/gs)].map(
    (m) => JSON.parse(m[1] as string) as { roles: LabRole[]; hub_device: string },
  ),
)

describe('lab 3D items', () => {
  it('finds the lab items and the hub models in the seeds', () => {
    expect(labs.length).toBeGreaterThan(10)
    expect(hubModels.size).toBeGreaterThanOrEqual(81)
  })

  it('draws every lab item with a Device Hub object', () => {
    for (const lab of labs) expect(hubModels.has(lab.hub_device), lab.hub_device).toBe(true)
  })

  it('knows where the mouth of every container and the top of every surface is (OPENING marker)', () => {
    for (const lab of labs.filter((l) => l.roles.includes('container') || l.roles.includes('surface'))) {
      expect(openingHeight(hubModels.get(lab.hub_device)!), lab.hub_device).toBeGreaterThan(0)
    }
  })

  it('places every table spot', () => {
    expect(Object.keys(LAB_SPOT_AT).sort()).toEqual([...LAB_SPOTS].sort())
  })
})
