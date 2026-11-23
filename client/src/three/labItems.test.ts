import { describe, expect, it } from 'vitest'
import { BUILT_IN_CODE } from './lab/items'
import { LAB_MODELS, LAB_SPOT_AT, hubModelsFor } from './labItems'
import { LAB_SPOTS } from '../api/types'

// The seeds are the content: every lab model they name must be one the client can draw.
const seeds = import.meta.glob<string>('../../../server/db/seeds/*.sql', { query: '?raw', import: 'default', eager: true })
const hubSpecs = import.meta.glob('../../../docs/3d-objects/*.mjs')

const seededModels = () =>
  [...new Set(Object.values(seeds).flatMap((sql) => [...sql.matchAll(/"model":\s*"([a-z0-9-]+)"/g)].map((m) => m[1] as string)))]

describe('lab 3D models', () => {
  it('has a model for every lab item in the seeds', () => {
    const models = seededModels()
    expect(models.length).toBeGreaterThan(0)
    for (const model of models) expect(Object.keys(LAB_MODELS), model).toContain(model)
  })

  it('builds in code exactly the models that have no hub device', () => {
    const inCode = Object.entries(LAB_MODELS).filter(([, info]) => info.hub === null).map(([key]) => key)
    expect(inCode.sort()).toEqual([...BUILT_IN_CODE].sort())
  })

  it('names only hub devices that exist', () => {
    for (const hub of hubModelsFor(Object.keys(LAB_MODELS))) {
      expect(Object.keys(hubSpecs), hub).toContain(`../../../docs/3d-objects/${hub}.mjs`)
    }
  })

  it('places every table spot', () => {
    expect(Object.keys(LAB_SPOT_AT).sort()).toEqual([...LAB_SPOTS].sort())
  })
})
