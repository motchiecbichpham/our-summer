import { createListQueryCodec } from '../../lib/listQuery'

export {
  AGE_GROUPS,
  DIFFICULTIES,
  MAX_QUERY_LENGTH,
  emptyQuery,
  filterCount,
  hasSearchOrFilters,
  toggleFilter,
  withChanges,
  type ListFilterKey,
  type ListQuery,
} from '../../lib/listQuery'

export const caseStudyQueryCodec = createListQueryCodec('device')
export const parseListQuery = caseStudyQueryCodec.parse
export const toSearch = caseStudyQueryCodec.toSearch
