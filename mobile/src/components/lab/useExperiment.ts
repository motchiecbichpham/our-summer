import { fetchExperiment } from '../../api/experiments'
import { type ContentLang, type ExperimentDetail } from '../../shared'
import { useFocusedLoad, type Load } from '../data/useLoad'

export type ExperimentState =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'ready'; experiment: ExperimentDetail }

const stateOf = (load: Load<ExperimentDetail>): ExperimentState =>
  load.kind === 'ready' ? { kind: 'ready', experiment: load.data } : load

/**
 * One experiment in `lang`; refetches when the slug or language changes, and `reload` asks again. It stays mounted
 * under the lab in the Learn stack, so it also refreshes in the background each time it is shown again (back from the
 * lab): the button and the unlocks follow the new status.
 */
export function useExperiment(slug: string, lang: ContentLang): { state: ExperimentState; reload: () => void } {
  const { load, reload } = useFocusedLoad(`${slug}:${lang}`, (signal) => fetchExperiment(slug, lang, signal))
  return { state: stateOf(load), reload }
}
