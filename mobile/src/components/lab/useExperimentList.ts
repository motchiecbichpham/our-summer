import { fetchExperiments, fetchMaterials } from '../../api/experiments'
import { type ExperimentSummary, type MaterialOption } from '../../shared'
import { useFilteredList, type FilteredListApi, type FilteredListSource } from '../lists/useFilteredList'
import { LIST_PAGE_SIZE } from '../lists/usePagedList'

export type ExperimentListApi = FilteredListApi<ExperimentSummary, MaterialOption>

/** The lab's list: search, Age group, Difficulty and Material (docs/specs/chemistry-lab-list.md). */
const source: FilteredListSource<ExperimentSummary, MaterialOption> = {
  fetchPage: (page, f, lang, signal) =>
    fetchExperiments({
      page,
      pageSize: LIST_PAGE_SIZE,
      filters: { q: f.q || null, ages: f.ages, difficulties: f.difficulties, materials: f.options, lang },
      signal,
    }),
  fetchOptions: fetchMaterials,
}

/** The experiments in `lang`, 12 a page, for the chosen search and filters; any change starts again from page 1. */
export const useExperimentList = (lang: Parameters<typeof fetchMaterials>[0]): ExperimentListApi => useFilteredList(lang, source)
