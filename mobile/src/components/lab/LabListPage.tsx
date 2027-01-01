import { type ReactNode } from 'react'

import { ScenePage, TitleHero } from '../layout'

/** The scene's height below the status bar. */
const HERO_HEIGHT = 205

type LabListPageProps = {
  title: string
  subtitle: string
  /** Shows the back button; a tab's own page has none. */
  backFallback?: string
  children: ReactNode
}

/** The page shape of every list of experiments: the Chemistry Lab and My labs. */
export function LabListPage({ title, subtitle, backFallback, children }: LabListPageProps) {
  return (
    <ScenePage scene="lab" heroHeight={HERO_HEIGHT} backFallback={backFallback} hero={<TitleHero title={title} subtitle={subtitle} />}>
      {children}
    </ScenePage>
  )
}
