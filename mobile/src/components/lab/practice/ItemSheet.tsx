import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { itemTipOf, labRules, menuLabel, targetLabel, unitsIn, type LabFact, type LabText } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
import { type ItemSheetApi, type Sheet } from './useItemSheet'

type ItemSheetProps = {
  sheet: Sheet
  model: labRules.LabModel
  bench: LabFact[]
  tx: LabText
  /** "Look closer" needs the 3D scene. */
  canLook: boolean
  api: Pick<ItemSheetApi, 'choose' | 'more' | 'close'>
}

/** The sheet under the bench for one item: what it is and its actions, then a place or container, then the amount. */
export function ItemSheet({ sheet, model, bench, tx, canLook, api }: ItemSheetProps) {
  const { t } = useI18n()
  const { ref, mode } = sheet
  const name = tx.refName(ref)
  return (
    <View style={styles.sheet} testID="item-sheet" accessibilityViewIsModal={false}>
      {mode.kind === 'menu' ? <Menu {...{ sheet, model, bench, tx, canLook, api }} /> : null}
      {mode.kind === 'pick' ? (
        <>
          <Text role="heading" style={styles.title}>
            {name}
          </Text>
          <Text style={styles.strong}>{t(mode.action === 'add' ? 'labMenu.pickContainer' : 'labMenu.pickPlace')}</Text>
          <PickList {...{ sheet, model, bench, tx, api }} action={mode.action} />
          <Button label={t('labMenu.cancel')} variant="ghost" onPress={api.close} />
        </>
      ) : null}
      {mode.kind === 'stepper' ? (
        <>
          <Text role="heading" style={styles.title}>
            {t('labStepper.label', { name, container: tx.inline(mode.container.item) })}
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.strong}>
            {tx.amountOf(ref.item, unitsIn(bench, mode.container, ref.item))}
          </Text>
          <View style={styles.row}>
            <Button label={t('labStepper.more')} onPress={api.more} />
            <Button label={t('labStepper.done')} variant="ghost" onPress={api.close} />
          </View>
        </>
      ) : null}
    </View>
  )
}

function Menu({ sheet, model, bench, tx, canLook, api }: ItemSheetProps) {
  const { t } = useI18n()
  const { ref } = sheet
  const tip = itemTipOf(model, bench, labRules.refKey(ref), tx, t)
  const substance = labRules.hasRole(model, ref.item, 'substance')
  return (
    <>
      <Text role="heading" style={styles.title}>
        {t('labMenu.label', { name: tx.refName(ref) })}
      </Text>
      {tip ? (
        <View style={styles.tip}>
          <Text style={styles.text}>{tip.item.description}</Text>
          {tip.measure ? <Text style={styles.text}>{t('labTip.measuredWith', { name: tip.measure })}</Text> : null}
          {tip.contents?.map((line) => (
            <Text key={line.text} style={[styles.text, line.wrong ? styles.wrong : null]}>
              • {line.text}
              {line.wrong ? ` (${t('labSteps.wrong')})` : ''}
            </Text>
          ))}
          {/* The web's tip says to drag; on a phone a substance is tapped. */}
          <Text style={styles.muted}>{substance ? t('mobile.lab.always') : tip.place}</Text>
        </View>
      ) : null}
      {labRules.menuOptions(model, bench, ref, canLook).map((o) => (
        <Button key={o.id} label={menuLabel(t, model, ref, o.id)} variant="ghost" onPress={() => api.choose(o.id)} />
      ))}
      <Button label={t('labPractice.close')} variant="ghost" onPress={api.close} />
    </>
  )
}

function PickList({ sheet, model, bench, tx, api, action }: Omit<ItemSheetProps, 'canLook'> & { action: 'place' | 'add' }) {
  const { t } = useI18n()
  const targets = labRules.pickTargets(model, bench, sheet.ref, action)
  if (targets.length === 0) return <Text style={styles.text}>{t(action === 'add' ? 'labMenu.noContainer' : 'labMenu.none')}</Text>
  return (
    <>
      <Text style={styles.muted}>{t('mobile.lab.pickOnBench')}</Text>
      {targets.map((x) => (
        <Button key={x.key} label={targetLabel(t, tx, x.key)} variant="ghost" onPress={() => api.choose(x.key)} />
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  sheet: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderTopLeftRadius: tokens.radius.lg,
    borderTopRightRadius: tokens.radius.lg,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.sheet,
  },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  muted: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  wrong: { color: tokens.color.danger },
  tip: { gap: tokens.space[1] },
  row: { flexDirection: 'row', gap: tokens.space[2] },
})
