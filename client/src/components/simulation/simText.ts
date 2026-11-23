import { type PracticeAction, type SessionDevice } from '../../api/types'
import { en } from '../../i18n/messages'
import { type MessageKey } from '../../i18n'
import { type TranslateParams } from '../../i18n/languages'
import { type AnchorKind } from '../../three/kitSlugs'
import { type Feedback, type FeedbackValue, type SimModel, type StateLine } from './simulation'

type Translate = (key: MessageKey, params?: TranslateParams) => string

const isKey = (key: string): key is MessageKey => key in en

export type SimText = ReturnType<typeof simText>

export function simText(t: Translate, model: SimModel) {
  const deviceName = (slug: string): string => {
    const device: SessionDevice | undefined = model.devices.find((d) => d.slug === slug)
    if (device) return device.name
    const scenery = `scenery.${slug}`
    return isKey(scenery) ? t(scenery) : slug
  }

  const kindOf = (device: string, anchor: string): AnchorKind | undefined =>
    model.anchorsOf(device).find((a) => a.id === anchor)?.kind

  const anchorLabel = (device: string, anchor: string): string => {
    const hole = /^c(\d+)-([a-j])$/.exec(anchor)
    if (hole) return t('anchor.hole', { n: `${hole[1]}${hole[2]?.toUpperCase()}` })
    const rail = /^rail-(top|bot)-(plus|minus)-(\d+)$/.exec(anchor)
    if (rail) return t(`anchor.rail.${rail[1]}.${rail[2]}` as MessageKey, { n: rail[3] ?? '' })
    const kind = kindOf(device, anchor)
    const kindLabel = kind ? t(`anchor.${kind}` as MessageKey) : anchor
    const rest = kind && anchor.startsWith(`${kind}-`) ? anchor.slice(kind.length + 1) : anchor === kind ? '' : anchor
    if (!rest) return kindLabel
    if (/^\d+$/.test(rest) || /^[a-z]$/.test(rest)) return `${kindLabel} ${rest.toUpperCase()}`
    const wordKey = `anchorWord.${rest}`
    const word = isKey(wordKey) ? t(wordKey) : rest.toUpperCase()
    return t('anchor.withWord', { kind: kindLabel, word })
  }

  const actionLabel = (action: PracticeAction) => t(`action.${action}` as MessageKey)

  const params = (values: Feedback['params']): TranslateParams => {
    const device = values.device
    const deviceSlug = typeof device === 'object' && 'device' in device ? device.device : ''
    const out: TranslateParams = {}
    for (const [name, value] of Object.entries(values) as [string, FeedbackValue][]) {
      if (typeof value === 'string') out[name] = value
      else if ('device' in value) out[name] = deviceName(value.device)
      else if ('action' in value) out[name] = actionLabel(value.action)
      else out[name] = value.on || deviceSlug ? anchorLabel(value.on ?? deviceSlug, value.anchor) : value.anchor
    }
    return out
  }

  const message = (key: string, values: Feedback['params']) => (isKey(key) ? t(key, params(values)) : key)

  return {
    deviceName,
    anchorLabel,
    actionLabel,
    feedback: (f: Feedback) => message(f.key, f.params),
    line: (line: StateLine, ownDevice: string) => {
      const values = line.params.device ? line.params : { ...line.params, device: { device: ownDevice } }
      const text = isKey(line.key) ? t(line.key, params(values)) : line.key
      return line.wrong ? t('sim.state.wrong', { line: text }) : text
    },
    message,
  }
}
