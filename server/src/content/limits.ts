export type Limit = readonly [min: number, max: number]

export const LIMITS = {
  'case_study.name': [1, 80],
  'case_study.short_description': [1, 240],
  'case_study.story_setting': [1, 1000],
  'case_study.story_problem': [1, 1000],
  'case_study.story_stakes': [1, 500],
  'case_study.real_world_note': [1, 500],
  'case_study.mission': [1, 300],
  'case_study.location_name': [1, Infinity],
  'case_study.cover_image_alt': [1, Infinity],
  'case_study.output_image_alt': [1, 200],
  'character.name': [1, 60],
  'character.role': [1, 80],
  'character.description': [1, 300],
  'device_link.purpose': [1, 160],
  'experiment.name': [1, 80],
  'experiment.short_description': [1, 240],
  'experiment.phenomenon': [1, 500],
  'experiment.cover_image_alt': [1, Infinity],
  'material.name': [1, 60],
  'material_link.amount': [1, 60],
  'material_lab.description': [1, 200],
  'step.text': [1, 300],
  'safety.text': [1, 200],
  'learning.question': [1, 160],
  'learning.text': [1, 80],
  'learning.label': [1, 80],
  'learning.why': [1, 300],
} as const satisfies Record<string, Limit>

export type LimitKey = keyof typeof LIMITS
