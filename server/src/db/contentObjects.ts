import { pool } from '../db.js'
import {
  type CaseStudyObject,
  type DeviceObject,
  type ExperimentObject,
  type MaterialObject,
} from '../content/shapes.js'

export type ContentObjects = {
  caseStudies: CaseStudyObject[]
  experiments: ExperimentObject[]
  devices: DeviceObject[]
  materials: MaterialObject[]
}

type ExperimentRow = Omit<ExperimentObject, 'imageKeys'> & { image_keys: string[] }

export async function loadContentObjects(): Promise<ContentObjects> {
  const [caseStudies, experiments, devices, materials] = await Promise.all([
    pool.query<CaseStudyObject>(
      `select slug, translations, characters, devices, practice from case_study order by slug`,
    ),
    pool.query<ExperimentRow>(
      `select e.slug, e.translations, e.materials, e.steps, e.safety, e.practice,
              array(select i.key from experiment_image i where i.experiment_id = e.id order by i.key) as image_keys
         from experiment e
        order by e.slug`,
    ),
    pool.query<DeviceObject>(`select slug, translations from device order by slug`),
    pool.query<MaterialObject>(`select slug, translations, lab from material order by slug`),
  ])
  return {
    caseStudies: caseStudies.rows,
    experiments: experiments.rows.map(({ image_keys, ...e }) => ({ ...e, imageKeys: image_keys })),
    devices: devices.rows,
    materials: materials.rows,
  }
}
