import { describe, expect, it } from 'vitest'
import { BUILT_IN_CODE } from './lab/items'
import { LAB_SPOT_AT, hubModelsFor, isBuiltInModel } from './labItems'
import { LAB_BUILT_IN_MODELS, LAB_SPOTS } from '../api/types'

// The seeds are the content: every lab model they name must be one the client can draw.
const seeds = import.meta.glob<string>('../../../server/db/seeds/*.sql', { query: '?raw', import: 'default', eager: true })
const hubSpecs = import.meta.glob('../../../docs/3d-objects/*.mjs')

const seededModels = () =>
  [...new Set(Object.values(seeds).flatMap((sql) => [...sql.matchAll(/"model":\s*"([a-z0-9-]+)"/g)].map((m) => m[1] as string)))]

describe('lab 3D models', () => {
  it('builds in code exactly the built-in models', () => {
    expect([...BUILT_IN_CODE].sort()).toEqual([...LAB_BUILT_IN_MODELS].sort())
  })

  it('has a model for every lab item in the seeds: built in code, or a Device Hub design', () => {
    const models = seededModels()
    expect(models.length).toBeGreaterThan(0)
    for (const hub of hubModelsFor(models)) {
      expect(Object.keys(hubSpecs), hub).toContain(`../../../docs/3d-objects/${hub}.mjs`)
    }
    expect(models.filter(isBuiltInModel).length).toBeGreaterThan(0)
  })

  it('places every table spot', () => {
    expect(Object.keys(LAB_SPOT_AT).sort()).toEqual([...LAB_SPOTS].sort())
  })
})
