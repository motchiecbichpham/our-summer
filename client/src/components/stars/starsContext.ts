import { createContext, useContext } from 'react'
import { type StarSummary } from '../../api/types'

export type StarsContextValue = {
  /** The signed-in student's stars; null while loading, signed out, or when loading failed. */
  summary: StarSummary | null
  reload: () => void
}

export const StarsContext = createContext<StarsContextValue>({ summary: null, reload: () => undefined })

export const useStars = (): StarsContextValue => useContext(StarsContext)
