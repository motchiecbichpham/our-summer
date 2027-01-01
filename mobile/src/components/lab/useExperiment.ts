import { fetchExperiment } from '../../api/experiments'
import { type ContentLang, type ExperimentDetail } from '../../shared'
import { useFocusedLoad, type LoadApi } from '../data/useLoad'

/**
 * One experiment in `lang`. It stays mounted under the lab in the tab's stack, so it also refreshes in the background
 * each time it is shown again (back from the lab): the button and the unlocks follow the new status.
 */
export const useExperiment = (slug: string, lang: ContentLang): LoadApi<ExperimentDetail> =>
  useFocusedLoad(`${slug}:${lang}`, (signal) => fetchExperiment(slug, lang, signal))
