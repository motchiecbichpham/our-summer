import { getHome } from '../../api/home'
import { type ContentLang, type HomeResponse } from '../../shared'
import { useFocusedLoad, type Load } from '../data/useLoad'

export type HomeState = { kind: 'loading' } | { kind: 'error'; offline: boolean } | { kind: 'ready'; home: HomeResponse }

// A 401 already moved the session to signed-out, and RequireSession leaves for sign-in.
const stateOf = (load: Load<HomeResponse>): HomeState => {
  switch (load.kind) {
    case 'ready':
      return { kind: 'ready', home: load.data }
    case 'notFound':
      return { kind: 'error', offline: false }
    default:
      return load
  }
}

/**
 * Loads `GET /api/home` in `lang`; `reload` asks again (retry, or after the age range changes). Home stays mounted
 * under the lessons in the Learn stack, so it also refreshes in the background each time it is shown again.
 */
export function useHome(lang: ContentLang): { state: HomeState; reload: () => void } {
  const { load, reload } = useFocusedLoad(`home:${lang}`, (signal) => getHome(lang, signal))
  return { state: stateOf(load), reload }
}
