import { type ReactNode } from 'react'
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { type SceneName } from '../brand/sceneArt'
import { type Load } from '../data/useLoad'
import { ErrorState, Spinner } from '../ui'
import { ScenePage } from './ScenePage'

type DetailPageProps<T> = {
  load: Load<T>
  reload: () => void
  texts: { loading: MessageKey; notFound: MessageKey; error: MessageKey }
  scene: SceneName
  heroHeight: number
  backFallback: string
  hero: (data: T) => ReactNode
  footer?: (data: T) => ReactNode
  children: (data: T) => ReactNode
}

/** One item's page: the scene is there at once, then the item, or why it isn't (not found, offline, an error). */
export function DetailPage<T>({ load, reload, texts, scene, heroHeight, backFallback, hero, footer, children }: DetailPageProps<T>) {
  const { t } = useI18n()
  const data = load.kind === 'ready' ? load.data : null
  return (
    <ScenePage scene={scene} heroHeight={heroHeight} backFallback={backFallback} hero={data ? hero(data) : null} footer={data ? footer?.(data) : null}>
      {load.kind === 'loading' ? <Spinner label={t(texts.loading)} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t(texts.notFound)}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : texts.error)} onRetry={reload} /> : null}
      {data ? children(data) : null}
    </ScenePage>
  )
}

const styles = StyleSheet.create({ message: { ...text.body, textAlign: 'center' } })
