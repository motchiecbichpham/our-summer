import { EXERCISE_AGE_RANGES } from '../../lib/exerciseText'
import { createListQueryCodec, type ListQueryCodec } from '../../lib/listQuery'

// The shared list query keeps a list of slugs under a name of our choice: here the age ranges, as `?age=6-8`.
const codec = createListQueryCodec('age')

/** The exercise list's URL: the age ranges and the page. Search and the other filters are dropped. */
export const exerciseQueryCodec: ListQueryCodec = {
  parse(params) {
    const { slugs, page } = codec.parse(params)
    return { q: '', ages: [], difficulties: [], slugs: EXERCISE_AGE_RANGES.filter((range) => slugs.includes(range)), page }
  },
  toSearch: codec.toSearch,
}
