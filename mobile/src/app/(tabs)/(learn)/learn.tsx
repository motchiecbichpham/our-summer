import { useIsFocused, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text } from 'react-native'

import { markTourDone, updateProfile } from '../../../api/profile'
import { useAuth, useSession } from '../../../auth/useSession'
import { AgeQuestion } from '../../../components/home/AgeQuestion'
import { ExploreSection } from '../../../components/home/ExploreSection'
import { HomeHero } from '../../../components/home/HomeHero'
import { SuggestionCard } from '../../../components/home/SuggestionCard'
import { useHome, type HomeState } from '../../../components/home/useHome'
import { ScenePage } from '../../../components/layout'
import { CoachMarks } from '../../../components/tour/CoachMarks'
import { homeCoachSteps } from '../../../components/tour/coachSteps'
import { Card, ErrorState, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { suggestionPath, type AgeGroup, type PublicUser } from '../../../shared'
import { text } from '../../../theme/text'

// Home, the first tab (docs/specs/mobile-splash-login-home.md): Pin's hello with the level and the stars, the
// suggested mission picked by age range (docs/specs/home-onboarding.md), then the app's sections, with the coach marks
// the first time (docs/specs/product-tour.md).

/** The scene's height below the status bar. */
const HERO_HEIGHT = 283

export default function HomeScreen() {
  const session = useSession()
  // The tabs' RequireSession renders this only for a signed-in student.
  return session.status === 'signed-in' ? <Home user={session.user} /> : null
}

function Home({ user }: { user: PublicUser }) {
  const { lang } = useI18n()
  const { refresh } = useAuth()
  const { state, reload } = useHome(lang)
  const tour = useHomeTour(user, state)

  const saveAge = async (ageGroup: AgeGroup) => {
    try {
      await updateProfile({ ageGroup })
    } catch {
      return false
    }
    await refresh()
    reload()
    return true
  }

  return (
    <ScenePage scene="meadow" heroHeight={HERO_HEIGHT} body="open" hero={<HomeHero nickname={user.nickname} />}>
      <HomeBody state={state} onRetry={reload} onPickAge={saveAge} highlight={tour.target} />
      {state.kind === 'loading' ? null : <ExploreSection ageGroup={user.ageGroup} highlighted={tour.target === 'explore'} mission={state.kind === 'ready' ? state.home.suggestion?.slug : undefined} />}
      {tour.steps ? <CoachMarks steps={tour.steps} index={tour.index} onIndexChange={tour.setIndex} onEnd={tour.end} /> : null}
    </ScenePage>
  )
}

type HomeBodyProps = {
  state: HomeState
  onRetry: () => void
  onPickAge: (ageGroup: AgeGroup) => Promise<boolean>
  highlight: ReturnType<typeof useHomeTour>['target']
}

function HomeBody({ state, onRetry, onPickAge, highlight }: HomeBodyProps) {
  const { t } = useI18n()
  const router = useRouter()
  if (state.kind === 'loading') return <Card><Spinner label={t('start.loading')} /></Card>
  if (state.kind === 'error') return <ErrorState message={t(state.offline ? 'mobile.offline' : 'start.error')} onRetry={onRetry} />
  const { ageGroup, suggestion } = state.home
  if (!ageGroup) return <AgeQuestion onPick={onPickAge} />
  if (!suggestion) return (
      <Card>
        <Text style={text.body}>{t('start.empty')}</Text>
      </Card>
    )
  return (
    <SuggestionCard suggestion={suggestion} highlight={highlight} onStart={() => router.push(suggestionPath(suggestion) as Href)} />
  )
}

/**
 * Runs the coach marks once Home is ready, while the account has never finished or skipped them, or on demand with
 * `?tour=1` (Profile's Take the tour, docs/specs/product-tour.md, "On demand"), even when they were done before.
 */
function useHomeTour(user: PublicUser, state: HomeState) {
  const { refresh } = useAuth()
  const router = useRouter()
  const { tour } = useLocalSearchParams<{ tour?: string }>()
  const onDemand = tour === '1'
  const [index, setIndex] = useState(0)
  const [ended, setEnded] = useState(false)
  const ready = state.kind === 'ready' && state.home.ageGroup !== null
  // The marks are a modal over the whole app: they wait while a screen opened by a link covers Home.
  const focused = useIsFocused()
  const steps = ready && focused && !ended && (onDemand || user.tourDoneAt === null) ? homeCoachSteps(state.home.suggestion) : null

  // Home stays mounted in the Learn tab: a new request starts the tour again from its first step.
  useEffect(() => {
    if (!onDemand) return
    setEnded(false)
    setIndex(0)
  }, [onDemand])

  const end = () => {
    setEnded(true)
    if (onDemand) router.setParams({ tour: undefined })
    // Refresh so the session carries tourDoneAt. If saving fails the coach marks show again on the next
    // visit, which the spec accepts (product-tour.md, "Remembering it's done").
    markTourDone()
      .then(() => refresh())
      .catch(() => undefined)
  }

  return { steps, index, setIndex, end, target: steps ? (steps[index]?.target ?? null) : null }
}
