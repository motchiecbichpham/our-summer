import { useState } from 'react'

import { getStars, getWeekly } from '../../../api/stars'
import { useFocusedLoad } from '../../../components/data/useLoad'
import { BadgeRow } from '../../../components/stars/BadgeRow'
import { ProgressBanner } from '../../../components/stars/ProgressBanner'
import { StudyChart } from '../../../components/stars/StudyChart'
import { WeeklyOverview } from '../../../components/stars/WeeklyOverview'
import { type Week } from '../../../components/stars/weekDisplay'
import { ErrorState, Screen, ScreenHeader, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { type ContentLang } from '../../../shared'

// The week's progress (docs/specs/mobile-achievements.md): the overview, study time per day, the badges and the next
// toy. Both weeks load together, so the period menu answers at once and the banner always knows this week. Any failed
// request is the page's error (E-1). Shown again (after a mission), it refreshes.

async function loadProgress(lang: ContentLang, signal: AbortSignal) {
  const [stars, thisWeek, lastWeek] = await Promise.all([getStars(lang, signal), getWeekly('this', signal), getWeekly('last', signal)])
  return { stars, weeks: { this: thisWeek, last: lastWeek } }
}

export default function AchievementsScreen() {
  const { t, lang } = useI18n()
  const [week, setWeek] = useState<Week>('this')
  const { load, reload } = useFocusedLoad(`progress:${lang}`, (signal) => loadProgress(lang, signal))

  return (
    <Screen header={<ScreenHeader title={t('achievements.title')} />}>
      {load.kind === 'loading' ? <Spinner label={t('progress.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'progress.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? (
        <>
          <WeeklyOverview data={load.data.weeks[week]} week={week} onSelect={setWeek} />
          {/* Keyed by week, so choosing a period forgets the day tapped in the other one. */}
          <StudyChart key={load.data.weeks[week].weekStart} data={load.data.weeks[week]} week={week} />
          <BadgeRow summary={load.data.stars} />
          <ProgressBanner stars={load.data.stars} thisWeek={load.data.weeks.this} lastWeek={load.data.weeks.last} />
        </>
      ) : null}
    </Screen>
  )
}
