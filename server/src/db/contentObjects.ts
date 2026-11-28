import { pool } from './pool.js'
import {
  type CaseStudyObject,
  type ExperimentObject,
  type MaterialObject,
} from '../content/shapes.js'

export type ContentObjects = {
  caseStudies: CaseStudyObject[]
  experiments: ExperimentObject[]
  materials: MaterialObject[]
}

export async function loadContentObjects(): Promise<ContentObjects> {
  const [caseStudies, experiments, materials] = await Promise.all([
    pool.query<CaseStudyObject>(
      `select slug, translations, characters, devices, practice from case_study order by slug`,
    ),
    pool.query<ExperimentObject>(
      `select slug, translations, materials, steps, safety, practice from experiment order by slug`,
    ),
    pool.query<MaterialObject>(`select slug, kind, translations, lab from material order by slug`),
  ])
  return {
    caseStudies: caseStudies.rows,
    experiments: experiments.rows,
    materials: materials.rows,
  }
}
