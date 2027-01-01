import { type PracticeItem, type PracticeTab } from '../../shared'

export type StartedLab = Extract<PracticeItem, { type: 'experiment' }>

/** My labs holds the Chemistry Lab's simulations only: an AI lesson's progress is in the AI tab. */
export const startedLabs = (items: readonly PracticeItem[]): StartedLab[] => items.filter((item) => item.type === 'experiment')

/** How many labs each filter shows. The API's own counts cover every kind of item. */
export const labCounts = (labs: readonly StartedLab[]): Record<PracticeTab, number> => ({
  all: labs.length,
  in_progress: labs.filter((lab) => lab.status === 'in_progress').length,
  finished: labs.filter((lab) => lab.status === 'finished').length,
})
