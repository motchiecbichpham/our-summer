import { useLocalSearchParams } from 'expo-router'

import { ExperimentDetailView } from '../../../../../components/lab/ExperimentDetailView'
import { StartLabButton } from '../../../../../components/lab/StartLabButton'
import { useExperiment } from '../../../../../components/lab/useExperiment'
import { CoverHero, DetailPage, StartBar } from '../../../../../components/layout'
import { useI18n } from '../../../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../../../../navigation/paths'

// An experiment (docs/specs/experiment-detail.md). Back is the previous screen. The practice button leads to
// /chemistry-lab/:slug/practice, the virtual lab (a later screen).

const HERO_HEIGHT = 283
const TEXTS = { loading: 'experiment.loading', notFound: 'experiment.notFound', error: 'experiment.errorBody' } as const

export default function ExperimentScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useExperiment(slug, lang)
  return (
    <DetailPage
      load={load}
      reload={reload}
      texts={TEXTS}
      scene="meadow"
      heroHeight={HERO_HEIGHT}
      backFallback={CHEMISTRY_LAB_PATH}
      hero={(experiment) => <CoverHero url={experiment.coverImage.url} alt={experiment.coverImage.alt} />}
      footer={(experiment) =>
        experiment.hasLab ? (
          <StartBar hint={t('mobile.lab.startHint')}>
            <StartLabButton experiment={experiment} />
          </StartBar>
        ) : null
      }
    >
      {(experiment) => <ExperimentDetailView experiment={experiment} />}
    </DetailPage>
  )
}
