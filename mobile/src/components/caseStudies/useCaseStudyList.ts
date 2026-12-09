import { fetchCaseStudies, fetchDevices } from '../../api/caseStudies'
import { type CaseStudySummary, type ContentLang, type DeviceOption } from '../../shared'
import { useFilteredList, type FilteredListApi, type FilteredListSource } from '../lists/useFilteredList'
import { LIST_PAGE_SIZE } from '../lists/usePagedList'

export type CaseStudyListApi = FilteredListApi<CaseStudySummary, DeviceOption>

/** The case list: search, Age group, Difficulty and Device (docs/specs/case-study-search-filters.md). */
const source: FilteredListSource<CaseStudySummary, DeviceOption> = {
  fetchPage: (page, f, lang, signal) =>
    fetchCaseStudies({
      page,
      pageSize: LIST_PAGE_SIZE,
      filters: { q: f.q || null, ages: f.ages, difficulties: f.difficulties, devices: f.options, lang },
      signal,
    }),
  fetchOptions: fetchDevices,
}

/** The published cases in `lang`, 12 a page, for the chosen search and filters; any change starts again from page 1. */
export const useCaseStudyList = (lang: ContentLang): CaseStudyListApi => useFilteredList(lang, source)
