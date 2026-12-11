// The lab's words: item names, amounts with their units, places, and the message for every warning, error and
// reaction. Built from item names and interface strings only (goal rows and reactions hold no text).
import { type LabFact, type LabPlaceTarget, type LabRef, type LabUnit } from '../../../api/types'
import { type MessageKey } from '../../../i18n/messages'
import { type TranslateParams } from '../../../i18n/languages'
import { itemOf, placeOf, type LabError, type LabModel, type LabWarning, type ReactionState } from './labBench'

type Translate = (key: MessageKey, params?: TranslateParams) => string

export type LabText = ReturnType<typeof labText>

export function labText(t: Translate, lang: string, model: LabModel) {
  const plural = new Intl.PluralRules(lang)
  const name = (slug: string) => itemOf(model, slug)?.name ?? slug
  /** A name in the middle of a sentence ("the baking soda"). */
  const inline = (slug: string) => {
    const n = name(slug)
    // Keep acronyms and names that are all capitals (e.g. "PVA") as they are.
    return n === n.toLocaleUpperCase(lang) ? n : n.charAt(0).toLocaleLowerCase(lang) + n.slice(1)
  }
  const refName = (ref: LabRef) => {
    const item = itemOf(model, ref.item)
    return item && item.quantity > 1 ? `${item.name} ${ref.instance}` : name(ref.item)
  }

  /** "2 tablespoons", "a few drops"; squirts and splashes as "a little", "some", "a lot". */
  const amount = (unit: LabUnit | null, units: number): string => {
    if (unit === 'squirt') return t(units <= 2 ? 'labUnit.little' : 'labUnit.lot')
    if (unit === 'splash') return t(units <= 2 ? 'labUnit.little' : units <= 5 ? 'labUnit.some' : 'labUnit.lot')
    const u = unit ?? 'piece'
    const form = plural.select(units) === 'one' ? 'one' : 'other'
    return t(`labUnit.${u}_${form}` as MessageKey, { count: units })
  }
  const amountOf = (slug: string, units: number) => amount(itemOf(model, slug)?.unit ?? null, units)

  const placeText = (target: LabPlaceTarget | null): string => {
    if (!target) return t('labTip.onShelf')
    if ('spot' in target) return t('labTip.onSpot', { spot: t(`labSpot.${target.spot}` as MessageKey) })
    return t('labTip.onItem', { name: inline(target.item) })
  }
  const placeOfRef = (bench: LabFact[], ref: LabRef) => placeText(placeOf(bench, ref))

  const warning = (w: LabWarning): string => {
    switch (w.code) {
      case 'need_measure':
        return t('labWarn.need_measure', { measure: inline(w.measure), substance: inline(w.substance) })
      case 'need_surface':
        return t('labWarn.need_surface', { container: inline(w.container), surface: inline(w.surface) })
      case 'full':
        return t('labWarn.full', { container: inline(w.container) })
      case 'not_empty':
        return t('labWarn.not_empty', { container: inline(w.container) })
      case 'has_item_on':
        return t('labWarn.has_item_on', { item: inline(w.item), surface: inline(w.surface) })
      case 'taken':
        return t('labWarn.taken')
      case 'only_containers':
        return t('labWarn.only_containers', { surface: inline(w.surface) })
      case 'surface_on_table':
        return t('labWarn.surface_on_table', { surface: inline(w.surface) })
      case 'need_stirrer':
        return t('labWarn.need_stirrer')
      case 'container_on_shelf':
        return t('labWarn.container_on_shelf', { container: inline(w.container) })
    }
  }

  const error = (e: LabError): string =>
    t(`labErr.${e.kind}` as MessageKey, {
      item: inline(e.fact.subject.item),
      container: inline(e.fact.target.item),
      missing: e.missing ? inline(e.missing) : '',
    })

  const effect = (state: ReactionState) => t(`labEffect.${state.reaction.effect}_${state.strength}` as MessageKey)

  return { name, inline, refName, amount, amountOf, placeText, placeOfRef, warning, error, effect }
}
